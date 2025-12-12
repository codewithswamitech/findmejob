import { NextResponse, type NextRequest } from "next/server";
import { refreshSession, setAuthCookies } from "@/lib/workflow/server-auth";

export async function POST(request: NextRequest) {
  const rotated = refreshSession(request);
  if (!rotated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  setAuthCookies({
    response,
    accessToken: rotated.accessToken,
    csrfToken: rotated.csrfToken,
  });

  return response;
}
