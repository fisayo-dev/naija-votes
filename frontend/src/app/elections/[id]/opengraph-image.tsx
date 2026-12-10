import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { allElectionIds, getElection, getParty } from "@/services/elections";

export const alt = "NaijaVotes 2027 mock poll";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return allElectionIds().map((id) => ({ id }));
}

const PUBLIC = path.join(process.cwd(), "public");
const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".gif": "image/gif" };
/** Parties shown first on the presidential card; the rest follow ballot order. */
const PROMINENT = ["APC", "ADC", "NDC", "APM", "PDP", "LP"];

async function dataUri(publicPath: string | null) {
  if (!publicPath) return null;
  const ext = path.extname(publicPath).toLowerCase();
  if (!MIME[ext] || ext === ".webp") return null;
  try {
    const buf = await readFile(path.join(PUBLIC, publicPath));
    return `data:${MIME[ext]};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const election = getElection(id);
  const [medium, semibold] = await Promise.all([
    readFile(path.join(PUBLIC, "fonts/Aspekta-500.otf")),
    readFile(path.join(PUBLIC, "fonts/Aspekta-650.otf")),
  ]);

  const isPres = election?.type === "presidential";
  const heading = !election ? "2027 mock poll" : isPres ? "Who should be president?" : `Who should govern ${election.state}?`;
  const ranked = [...(election?.candidates ?? [])].sort(
    (a, b) =>
      (PROMINENT.indexOf(a.party) + 1 || 99) - (PROMINENT.indexOf(b.party) + 1 || 99) ||
      Number(!!b.candidate.photo) - Number(!!a.candidate.photo),
  );
  const faces = await Promise.all(
    ranked.slice(0, 4).map(async (c) => ({
      name: c.candidate.name,
      party: c.party,
      photo: await dataUri(c.candidate.photo),
      logo: await dataUri(getParty(c.party).logo),
    })),
  );
  const more = (election?.candidates.length ?? 0) - faces.length;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#0d3b23",
          color: "#f2fbf5",
          fontFamily: "Aspekta",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg width="48" height="48" viewBox="0 0 32 32">
              <circle cx="16" cy="16" r="16" fill="#3ccf7c" />
              <path d="M9.5 22V10.5L19 21l4.5-11" fill="none" stroke="#0d3b23" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.5 }}>NaijaVotes</span>
          </div>
          <span style={{ fontSize: 24, color: "#9fd9b6", border: "2px solid #2b6b47", borderRadius: 999, padding: "10px 24px" }}>
            {isPres ? "Presidential · 2027" : `Governorship · ${election?.state ?? ""} · 2027`}
          </span>
        </div>

        <div style={{ display: "flex", fontSize: 84, fontWeight: 600, letterSpacing: -3.5, lineHeight: 1, maxWidth: 1000 }}>
          {heading}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {faces.map((f) => (
              <div key={f.name} style={{ display: "flex", alignItems: "center", gap: 12, background: "#134d2f", borderRadius: 999, padding: "8px 22px 8px 8px" }}>
                {f.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.photo} width={64} height={64} style={{ borderRadius: 999, objectFit: "cover", objectPosition: "top" }} alt="" />
                ) : (
                  <div style={{ width: 64, height: 64, borderRadius: 999, background: "#1f6b43", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                    {f.name.split(" ").slice(0, 2).map((p) => p[0]).join("")}
                  </div>
                )}
                <span style={{ fontSize: 26, fontWeight: 600 }}>{f.party}</span>
              </div>
            ))}
            {more > 0 && <span style={{ fontSize: 26, color: "#9fd9b6", marginLeft: 8 }}>+{more} more</span>}
          </div>
          <span style={{ fontSize: 26, color: "#9fd9b6" }}>Cast your vote →</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Aspekta", data: medium, weight: 500, style: "normal" },
        { name: "Aspekta", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
