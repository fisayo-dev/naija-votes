import { ImageResponse } from "next/og";
import { VotedCard } from "@/components/og/voted-card";
import { OG_SIZE, ogFonts } from "@/lib/og";
import { electionTitle, getCandidate, getElection } from "@/services/elections";
import { toOg } from "@/services/og";

/** The "I voted for …" card: the share page's OG image, and the file behind "Download card". */
export async function GET(req: Request, ctx: RouteContext<"/share/[electionId]/[candidateId]/card">) {
  const { electionId, candidateId } = await ctx.params;
  const election = getElection(electionId);
  const candidate = getCandidate(electionId, candidateId);
  if (!election || !candidate) return new Response("Not found", { status: 404 });

  const [fonts, og] = await Promise.all([ogFonts(), toOg(candidate)]);
  const download = new URL(req.url).searchParams.has("download");
  return new ImageResponse(<VotedCard race={`${electionTitle(election)} · 2027`} candidate={og} />, {
    ...OG_SIZE,
    fonts,
    headers: {
      "Cache-Control": "public, max-age=86400, immutable",
      ...(download && { "Content-Disposition": `attachment; filename="naijavotes-${electionId}.png"` }),
    },
  });
}
