import { NextResponse, type NextRequest } from "next/server";
import { getUserByEmail, issueSession } from "@/lib/workflow/store";
import { setAuthCookies } from "@/lib/workflow/server-auth";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as
    | { email?: string; password?: string }
    | null;

  const email = body?.email?.trim() ?? "";
  const password = body?.password ?? "";

  const user = getUserByEmail(email);

  if (!user || password !== "password") {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const { accessToken, refreshToken, csrfToken } = issueSession(user.id);

  const response = NextResponse.json({ user });
  setAuthCookies({ response, accessToken, refreshToken, csrfToken });

  return response;
}
