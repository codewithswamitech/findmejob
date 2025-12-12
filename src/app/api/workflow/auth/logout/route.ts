import { NextResponse } from "next/server";
import { clearAuthCookies } from "@/lib/workflow/server-auth";

export async function POST() {
  const response = NextResponse.json({ success: true });
  clearAuthCookies(response);
  return response;
}
