"use client";

import { useEffect, type PropsWithChildren } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useWorkflowAuth } from "@/components/workflow/auth-provider";
import { Spinner } from "@/components/ui/spinner";

export function RequireWorkflowAuth({ children }: PropsWithChildren) {
  const { user, isLoading } = useWorkflowAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      const next = encodeURIComponent(pathname ?? "/workflow");
      router.replace(`/workflow/login?next=${next}`);
    }
  }, [isLoading, pathname, router, user]);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!user) return null;

  return children;
}
