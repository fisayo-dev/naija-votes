import { NextResponse, type NextRequest } from "next/server";
import { listCandidates } from "@/services/elections";

export async function GET(req: NextRequest, ctx: RouteContext<"/api/elections/[id]/candidates">) {
  const { id } = await ctx.params;
  const sp = req.nextUrl.searchParams;
  const page = listCandidates(id, Number(sp.get("cursor") ?? 0) || 0, sp.get("q") ?? undefined);
  if (!page) return NextResponse.json({ error: { message: "Election not found" } }, { status: 404 });
  return NextResponse.json(page, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=86400" },
  });
}
