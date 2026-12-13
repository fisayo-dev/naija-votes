import { ImageResponse } from "next/og";
import { PodiumCard } from "@/components/og/podium-card";
import { OG_SIZE, ogFonts } from "@/lib/og";
import { getElection } from "@/services/elections";
import { ogPodium } from "@/services/og";

export const alt = "NaijaVotes: vote in Nigeria's 2027 election before 2027";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const [fonts, podium] = await Promise.all([ogFonts(), ogPodium("presidential-2027")]);
  const count = getElection("presidential-2027")?.candidates.length ?? 0;
  return new ImageResponse(
    <PodiumCard
      lines={["Vote in 2027", "before 2027."]}
      accent="2027."
      chip="naijavotes"
      footnote={`${count} candidates · live results`}
      podium={podium}
    />,
    { ...size, fonts },
  );
}
