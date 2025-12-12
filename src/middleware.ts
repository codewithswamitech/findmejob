import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

const SECURITY_HEADERS: Record<string, string> = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

export async function middleware(request: NextRequest) {
  const { response, session } = await updateSession(request);

  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
      "frame-ancestors 'none'",
    ].join("; ")
  );

  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }

  const path = request.nextUrl.pathname;

  // Protected routes - require authentication
  if (path.startsWith("/app")) {
    if (!session) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }
  }

  // Workflow protected routes (JWT cookie based)
  if (path.startsWith("/workflow") && !path.startsWith("/workflow/login")) {
    const wfAccess = request.cookies.get("wf_access")?.value;
    if (!wfAccess) {
      const next = encodeURIComponent(path);
      return NextResponse.redirect(
        new URL(`/workflow/login?next=${next}`, request.url)
      );
    }
  }

  // Redirect authenticated users away from auth pages
  if (path.startsWith("/auth") && session) {
    return NextResponse.redirect(new URL("/app/jobs", request.url));
  }

  if (path.startsWith("/workflow/login")) {
    const wfAccess = request.cookies.get("wf_access")?.value;
    if (wfAccess) {
      return NextResponse.redirect(new URL("/workflow/products", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
