import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "NaijaVotes — Nigeria's 2027 election, simulated";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await readFile(path.join(process.cwd(), "public/fonts/Aspekta-650.otf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0d3b23",
          color: "#f2fbf5",
          fontFamily: "Aspekta",
        }}
      >
        <svg width="72" height="72" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="16" fill="#3ccf7c" />
          <path d="M9.5 22V10.5L19 21l4.5-11" fill="none" stroke="#0d3b23" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, letterSpacing: -4.5, lineHeight: 0.96 }}>
          <span>Vote in 2027</span>
          <span style={{ color: "#3ccf7c" }}>before 2027.</span>
        </div>
        <span style={{ fontSize: 30, color: "#9fd9b6" }}>NaijaVotes · Presidential and governorship mock polls</span>
      </div>
    ),
    { ...size, fonts: [{ name: "Aspekta", data: font, weight: 600, style: "normal" }] },
  );
}
