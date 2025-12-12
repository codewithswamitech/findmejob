import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser, setAuthCookies } from "@/lib/workflow/server-auth";

export async function GET(request: NextRequest) {
  const result = getCurrentUser(request);

  if (!result) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const response = NextResponse.json({ user: result.user });

  const accessToken = request.cookies.get("wf_access")?.value;
  if (accessToken) {
    setAuthCookies({
      response,
      accessToken,
      csrfToken: result.csrfToken,
    });
  }

  return response;
}
