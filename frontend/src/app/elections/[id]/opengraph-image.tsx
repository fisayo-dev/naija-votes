import { ImageResponse } from "next/og";
import { PodiumCard } from "@/components/og/podium-card";
import { OG_SIZE, ogFonts } from "@/lib/og";
import { allElectionIds, getElection } from "@/services/elections";
import { ogPodium } from "@/services/og";

export const alt = "NaijaVotes 2027 mock poll";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return allElectionIds().map((id) => ({ id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const election = getElection(id);
  const [fonts, podium] = await Promise.all([ogFonts(), ogPodium(id)]);

  const isPres = election?.type === "presidential";
  const lines = !election ? ["2027", "mock poll."] : isPres ? ["Who should be", "president?"] : ["Who should", `govern ${election.state}?`];
  const accent = !election ? "mock poll." : isPres ? "president?" : `${election.state}?`;
  const count = election?.candidates.length ?? 0;

  return new ImageResponse(
    <PodiumCard
      lines={lines}
      accent={accent}
      chip={isPres ? "Presidential · 2027" : `Governorship · ${election?.state ?? ""}`}
      footnote={`${count} candidates · live results`}
      podium={podium}
    />,
    { ...size, fonts },
  );
}
