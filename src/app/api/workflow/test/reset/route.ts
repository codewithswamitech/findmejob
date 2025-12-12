import { NextResponse } from "next/server";
import { resetWorkflowStore } from "@/lib/workflow/store";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  resetWorkflowStore();
  return NextResponse.json({ success: true });
}
