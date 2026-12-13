import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";

/** The signed-in voter's own ballot (election id -> candidate id). Empty when signed out. */
export async function GET() {
  const user = await getCurrentUser().catch(() => null);
  return NextResponse.json({ votes: user?.votes ?? {} }, { headers: { "Cache-Control": "private, no-store" } });
}
