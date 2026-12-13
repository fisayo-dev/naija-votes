import { NextResponse, type NextRequest } from "next/server";
import { listCandidates } from "@/services/elections";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/elections/[id]/candidates">) {
  const { id } = await ctx.params;
  const page = listCandidates(id, Number(req.nextUrl.searchParams.get("cursor") ?? 0) || 0);
  if (!page) return NextResponse.json({ error: { message: "Election not found" } }, { status: 404 });
  return NextResponse.json(page, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" },
  });
}
