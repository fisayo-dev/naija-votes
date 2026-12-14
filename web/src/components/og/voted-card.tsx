/* eslint-disable @next/next/no-img-element -- ImageResponse renders plain <img>. */
import type { OgCandidate } from "@/components/og/podium-card";
import { OgFlag, OgStates } from "@/components/og/og-decor";

const C = { bg: "#0a0a0b", fg: "#f4f4f5", muted: "#9a9aa1", chip: "#161618", border: "#232326", primary: "#16934f", primaryText: "#3ccf7c" };

const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("");

/** "I voted for …" share card: the voter's pick, big, on the site's near-black. */
export function VotedCard({ race, candidate }: { race: string; candidate: OgCandidate }) {
  const size = 300;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: C.bg, color: C.fg, fontFamily: "Aspekta", padding: "60px 72px" }}>
      <OgStates />
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <svg width="44" height="44" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="16" fill={C.primary} />
            <path d="M9.5 22V10.5L19 21l4.5-11" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.6 }}>NaijaVotes</span>
          <span style={{ marginLeft: 8, padding: "8px 18px", borderRadius: 999, background: C.chip, border: `1px solid ${C.border}`, fontSize: 20, color: C.muted }}>
            {race}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", marginBottom: 28 }}>
            <OgFlag width={72} />
          </div>
          <span style={{ fontSize: 40, fontWeight: 300, color: C.muted, letterSpacing: -1 }}>I voted for</span>
          <span style={{ marginTop: 8, fontSize: 76, fontWeight: 300, letterSpacing: -3.5, lineHeight: 1, maxWidth: 640 }}>{candidate.name}</span>
          <span style={{ marginTop: 18, fontSize: 30, fontWeight: 500, color: C.primaryText }}>{candidate.party}</span>
        </div>

        <span style={{ fontSize: 22, color: C.muted }}>Cast yours at naijavotes · a simulation of the 2027 election.</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: size + 60 }}>
        <div style={{ display: "flex", position: "relative", width: size + 24, height: size + 24, alignItems: "center", justifyContent: "center", borderRadius: 999, border: `4px solid ${C.primary}` }}>
          {candidate.photo ? (
            <img src={candidate.photo} width={size} height={size} alt="" style={{ borderRadius: 999, objectFit: "cover", objectPosition: "top" }} />
          ) : (
            <div style={{ display: "flex", width: size, height: size, borderRadius: 999, background: C.chip, alignItems: "center", justifyContent: "center", fontSize: size / 3, fontWeight: 600 }}>
              {initials(candidate.name)}
            </div>
          )}
          {candidate.partyLogo ? (
            <div style={{ display: "flex", position: "absolute", right: 6, bottom: 6, width: 96, height: 96, borderRadius: 999, background: "#fff", border: `5px solid ${C.bg}`, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              <img src={candidate.partyLogo} width={76} height={76} alt="" style={{ objectFit: "contain" }} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
