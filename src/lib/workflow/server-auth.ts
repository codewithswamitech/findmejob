import { NextResponse, type NextRequest } from "next/server";
import {
  getSessionByAccessToken,
  getUserById,
  rotateAccessToken,
} from "@/lib/workflow/store";

export const WF_ACCESS_COOKIE = "wf_access";
export const WF_REFRESH_COOKIE = "wf_refresh";
export const WF_CSRF_COOKIE = "wf_csrf";

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(WF_ACCESS_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(WF_REFRESH_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  response.cookies.set(WF_CSRF_COOKIE, "", {
    httpOnly: false,
    path: "/",
    maxAge: 0,
  });
}

export function setAuthCookies(params: {
  response: NextResponse;
  accessToken: string;
  refreshToken?: string;
  csrfToken: string;
}) {
  params.response.cookies.set(WF_ACCESS_COOKIE, params.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });

  if (params.refreshToken) {
    params.response.cookies.set(WF_REFRESH_COOKIE, params.refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }

  params.response.cookies.set(WF_CSRF_COOKIE, params.csrfToken, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
  });
}

export function getCurrentUser(request: NextRequest) {
  const access = request.cookies.get(WF_ACCESS_COOKIE)?.value;
  if (!access) return null;

  const session = getSessionByAccessToken(access);
  if (!session) return null;

  const user = getUserById(session.userId);
  if (!user) return null;

  return { user, csrfToken: session.csrfToken };
}

export function requireUser(request: NextRequest) {
  const result = getCurrentUser(request);
  if (!result) {
    return {
      user: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return { user: result.user, csrfToken: result.csrfToken, response: null };
}

export function requireCsrf(request: NextRequest) {
  const header = request.headers.get("x-csrf-token") ?? "";
  const cookie = request.cookies.get(WF_CSRF_COOKIE)?.value ?? "";
  if (!header || !cookie || header !== cookie) {
    return NextResponse.json({ error: "Invalid CSRF token" }, { status: 403 });
  }

  return null;
}

export function refreshSession(request: NextRequest) {
  const refreshToken = request.cookies.get(WF_REFRESH_COOKIE)?.value;
  if (!refreshToken) return null;

  return rotateAccessToken(refreshToken);
}
