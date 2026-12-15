import { ImageResponse } from "next/og";
import { HeroCard } from "@/components/og/hero-card";
import { isMapState } from "@/components/og/og-decor";
import { OG_SIZE, ogFonts } from "@/lib/og";
import { allElectionIds, getElection } from "@/services/elections";
import { ogFaces } from "@/services/og";

export const alt = "NaijaVotes 2027 mock poll";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return allElectionIds().map((id) => ({ id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const election = getElection(id);
  const [fonts, faces] = await Promise.all([ogFonts(), ogFaces(id)]);

  const isPres = election?.type === "presidential";
  const lines = !election ? ["2027", "mock poll."] : isPres ? ["Who should be", "president?"] : ["Who should", `govern ${election.state}?`];
  const accent = !election ? "mock poll." : isPres ? "president?" : `${election.state}?`;
  const count = election?.candidates.length ?? 0;

  return new ImageResponse(
    <HeroCard
      lines={lines}
      accent={accent}
      sub={`${count} candidates · live results · cast yours before 2027`}
      faces={faces}
      highlight={!isPres && isMapState(election?.state) ? [election.state] : undefined}
    />,
    { ...size, fonts },
  );
}
