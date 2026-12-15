import { ImageResponse } from "next/og";
import { HeroCard } from "@/components/og/hero-card";
import { OG_SIZE, ogFonts } from "@/lib/og";
import { ogFaces } from "@/services/og";

export const alt = "NaijaVotes: vote in Nigeria's 2027 election before 2027";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  const [fonts, faces] = await Promise.all([ogFonts(), ogFaces("presidential-2027")]);
  return new ImageResponse(
    <HeroCard
      lines={["Vote in 2027", "before 2027."]}
      accent="2027."
      sub="Do a test verification, pick your president and governor."
      faces={faces}
    />,
    { ...size, fonts },
  );
}
