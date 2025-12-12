"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type PropsWithChildren,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { WorkflowRole, WorkflowUser } from "@/lib/workflow/types";
import {
  workflowLogin,
  workflowLogout,
  workflowMe,
} from "@/lib/workflow/auth-client";
import { WorkflowApiError } from "@/lib/workflow/api-client";

type WorkflowAuthContextValue = {
  user: WorkflowUser | null;
  isLoading: boolean;
  error: string | null;
  hasRole: (role: WorkflowRole) => boolean;
  login: (email: string, password: string) => Promise<WorkflowUser>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const WorkflowAuthContext = createContext<WorkflowAuthContextValue | null>(null);

export function useWorkflowAuth() {
  const ctx = useContext(WorkflowAuthContext);
  if (!ctx) {
    throw new Error("useWorkflowAuth must be used within WorkflowAuthProvider");
  }
  return ctx;
}

export function WorkflowAuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();

  const meQuery = useQuery({
    queryKey: ["workflow", "me"],
    queryFn: async () => {
      const res = await workflowMe();
      return res.user;
    },
    retry: false,
  });

  const user: WorkflowUser | null = useMemo(() => {
    if (meQuery.isError) {
      const error = meQuery.error;
      if (error instanceof WorkflowApiError && error.status === 401) {
        return null;
      }
      return null;
    }

    return meQuery.data ?? null;
  }, [meQuery.data, meQuery.error, meQuery.isError]);

  const error = useMemo(() => {
    if (!meQuery.isError) return null;
    const err = meQuery.error;
    if (err instanceof WorkflowApiError && err.status === 401) return null;
    return err instanceof Error ? err.message : "Failed to load session";
  }, [meQuery.error, meQuery.isError]);

  const hasRole = useCallback(
    (role: WorkflowRole) => {
      return Boolean(user?.roles.includes(role));
    },
    [user?.roles]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await workflowLogin(email, password);
      queryClient.setQueryData(["workflow", "me"], res.user);
      return res.user;
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    await workflowLogout();
    queryClient.setQueryData(["workflow", "me"], null);
  }, [queryClient]);

  const refresh = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ["workflow", "me"] });
  }, [queryClient]);

  const value: WorkflowAuthContextValue = {
    user,
    isLoading: meQuery.isLoading,
    error,
    hasRole,
    login,
    logout,
    refresh,
  };

  return (
    <WorkflowAuthContext.Provider value={value}>
      {children}
    </WorkflowAuthContext.Provider>
  );
}
