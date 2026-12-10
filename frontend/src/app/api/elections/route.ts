import { NextResponse, type NextRequest } from "next/server";
import { listElections } from "@/services/elections";

export function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const cursor = Number(p.get("cursor") ?? 0) || 0;
  const type = p.get("type") ?? undefined;
  const q = p.get("q")?.slice(0, 60) ?? undefined;
  return NextResponse.json(listElections({ cursor, type, q }), {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" },
  });
}
