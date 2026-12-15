/* eslint-disable @next/next/no-img-element -- ImageResponse renders plain <img>. */
import { OgFlag, OgNigeria } from "@/components/og/og-decor";
import type { NigeriaMapState } from "@/configs/nigeria-map";
import type { OgFace } from "@/types/og";

/** Site tokens (dark theme), as hex for Satori. */
const C = { bg: "#0a0a0b", fg: "#f4f4f5", muted: "#9a9aa1", border: "#232326", primary: "#16934f", primaryText: "#3ccf7c" };

/** Portrait spots around the copy, mirroring the home hero (centre x, centre y, diameter). */
const SPOTS = [
  { x: 150, y: 215, d: 104 },
  { x: 1050, y: 225, d: 104 },
  { x: 200, y: 430, d: 84 },
  { x: 985, y: 455, d: 84 },
  { x: 316, y: 110, d: 66 },
  { x: 870, y: 90, d: 66 },
  { x: 360, y: 575, d: 58 },
  { x: 840, y: 578, d: 58 },
] as const;

/** States lit on the home card: spread around the edge of the map, clear of the headline. */
const HOME_HIGHLIGHT: NigeriaMapState[] = ["Lagos", "Sokoto", "Borno", "Rivers"];

const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("");

function Sparkle({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y }}>
      <path d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0Z" fill={color} />
    </svg>
  );
}

/**
 * Share card as a small version of the home hero: the map of Nigeria with a few states lit,
 * dashed orbits with portraits on them, the flag, the light headline with a scribbled green
 * accent, and the two calls to action.
 */
export function HeroCard({
  lines,
  accent,
  sub,
  faces,
  highlight = HOME_HIGHLIGHT,
}: {
  lines: string[];
  accent?: string;
  sub: string;
  faces: OgFace[];
  highlight?: NigeriaMapState[];
}) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", alignItems: "center", justifyContent: "center", background: C.bg, color: C.fg, fontFamily: "Aspekta" }}>
      <OgNigeria left={229} top={18} height={600} highlight={highlight} />
      {/* Darken the middle of the map so the headline reads, like the hero's fade. */}
      <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: "100%", height: "100%", backgroundImage: `radial-gradient(ellipse 34% 36% at 50% 52%, ${C.bg}d9 0%, ${C.bg}99 55%, ${C.bg}00 100%)` }} />

      <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
        <ellipse cx="600" cy="335" rx="500" ry="250" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" strokeDasharray="2 12" />
        <ellipse cx="600" cy="335" rx="370" ry="190" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" strokeDasharray="1 8" />
      </svg>

      {faces.slice(0, SPOTS.length).map((f, i) => {
        const s = SPOTS[i]!;
        return (
          <div
            key={f.name}
            style={{ display: "flex", position: "absolute", left: s.x - s.d / 2 - 5, top: s.y - s.d / 2 - 5, padding: 4, borderRadius: 999, border: "1.5px solid rgba(22,147,79,0.6)" }}
          >
            {f.photo ? (
              <img src={f.photo} width={s.d} height={s.d} alt="" style={{ borderRadius: 999, objectFit: "cover", objectPosition: "top" }} />
            ) : (
              <div style={{ display: "flex", width: s.d, height: s.d, borderRadius: 999, background: "#161618", alignItems: "center", justifyContent: "center", fontSize: s.d / 3, fontWeight: 600 }}>
                {initials(f.name)}
              </div>
            )}
          </div>
        );
      })}

      <Sparkle x={395} y={190} size={20} color={C.primaryText} />
      <Sparkle x={805} y={265} size={13} color="rgba(244,244,245,0.4)" />
      <Sparkle x={470} y={540} size={14} color="rgba(60,207,124,0.7)" />
      <svg width="40" height="40" viewBox="0 0 48 48" style={{ position: "absolute", left: 760, top: 118, transform: "rotate(-6deg)" }}>
        <rect x="6" y="10" width="30" height="30" rx="9" fill="none" stroke="rgba(22,147,79,0.55)" strokeWidth="2" />
        <path d="M13 25l7 7L43 6" fill="none" stroke={C.primaryText} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <div style={{ display: "flex", position: "absolute", left: 40, top: 34, alignItems: "center", gap: 10 }}>
        <svg width="34" height="34" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="16" fill={C.primary} />
          <path d="M9.5 22V10.5L19 21l4.5-11" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.5 }}>NaijaVotes</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 20 }}>
        <OgFlag width={78} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 26, fontSize: 84, fontWeight: 300, letterSpacing: -3.8, lineHeight: 0.98 }}>
          {lines.map((line) => {
            const at = accent ? line.indexOf(accent) : -1;
            if (at < 0) return <span key={line}>{line}</span>;
            return (
              <div key={line} style={{ display: "flex", whiteSpace: "pre" }}>
                {line.slice(0, at)}
                <div style={{ display: "flex", position: "relative", color: C.primaryText }}>
                  {accent}
                  <svg width="100%" height="16" viewBox="0 0 300 24" preserveAspectRatio="none" style={{ position: "absolute", left: 0, bottom: -6 }}>
                    <path d="M4 16C70 6 150 3 220 8c30 2 55 5 76 2" fill="none" stroke={C.primaryText} strokeWidth="5" strokeLinecap="round" />
                  </svg>
                </div>
                {line.slice(at + accent!.length)}
              </div>
            );
          })}
        </div>
        <span style={{ marginTop: 26, fontSize: 22, color: C.muted }}>{sub}</span>
        <div style={{ display: "flex", gap: 12, marginTop: 26 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, height: 52, padding: "0 24px 0 8px", borderRadius: 999, background: C.primary, fontSize: 19, fontWeight: 600 }}>
            <div style={{ display: "flex", width: 36, height: 36, borderRadius: 999, background: "rgba(255,255,255,0.18)", alignItems: "center", justifyContent: "center" }}>
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            Cast your vote
          </div>
          <div style={{ display: "flex", alignItems: "center", height: 52, padding: "0 26px", borderRadius: 999, border: `1.5px solid ${C.border}`, background: C.bg, fontSize: 19, fontWeight: 600 }}>
            See the ballots
          </div>
        </div>
      </div>
    </div>
  );
}
