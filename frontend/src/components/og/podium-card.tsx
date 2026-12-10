/* eslint-disable @next/next/no-img-element -- ImageResponse renders plain <img>. */

/** Site tokens (dark theme), as hex for Satori. */
const C = {
  bg: "#0a0a0b",
  fg: "#f4f4f5",
  muted: "#9a9aa1",
  chip: "#161618",
  border: "#232326",
  primary: "#16934f",
  primaryText: "#3ccf7c",
};

/** Same brushed metals as the site's podium (globals.css `.metal-*`). */
const METALS = {
  gold: { ring: "#d6ad45", fill: "linear-gradient(165deg, #f4e3a1 0%, #d6ad45 35%, #a97d1c 65%, #5c430c 100%)" },
  silver: { ring: "#c5cad2", fill: "linear-gradient(165deg, #f3f5f8 0%, #c5cad2 38%, #959ca7 68%, #5d636c 100%)" },
  bronze: { ring: "#d0895b", fill: "linear-gradient(165deg, #f4cdb0 0%, #d0895b 38%, #a25d35 68%, #5f321a 100%)" },
};

export type OgCandidate = { name: string; party: string; photo: string | null; partyLogo: string | null };

/** Left, centre, right on the podium. */
const SLOTS = [
  { metal: METALS.silver, step: 150, avatar: 84 },
  { metal: METALS.gold, step: 210, avatar: 104 },
  { metal: METALS.bronze, step: 112, avatar: 84 },
] as const;

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("");
}

function shortName(name: string) {
  const parts = name.split(" ").filter(Boolean);
  return parts.length > 2 ? `${parts[0]} ${parts[parts.length - 1]}` : name;
}

function Avatar({ c, size, ring }: { c: OgCandidate; size: number; ring: string }) {
  const badge = Math.round(size * 0.42);
  return (
    <div style={{ display: "flex", position: "relative", width: size + 12, height: size + 12, alignItems: "center", justifyContent: "center", borderRadius: 999, border: `3px solid ${ring}` }}>
      {c.photo ? (
        <img src={c.photo} width={size} height={size} alt="" style={{ borderRadius: 999, objectFit: "cover", objectPosition: "top" }} />
      ) : (
        <div style={{ display: "flex", width: size, height: size, borderRadius: 999, background: C.chip, alignItems: "center", justifyContent: "center", fontSize: size / 3, fontWeight: 600 }}>
          {initials(c.name)}
        </div>
      )}
      {c.partyLogo ? (
        <div
          style={{
            display: "flex",
            position: "absolute",
            right: -4,
            bottom: -4,
            width: badge,
            height: badge,
            borderRadius: 999,
            background: "#fff",
            border: `3px solid ${C.bg}`,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          <img src={c.partyLogo} width={badge - 8} height={badge - 8} alt="" style={{ objectFit: "contain" }} />
        </div>
      ) : null}
    </div>
  );
}

function Step({ c, slot }: { c: OgCandidate; slot: (typeof SLOTS)[number] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 168 }}>
      <Avatar c={c} size={slot.avatar} ring={slot.metal.ring} />
      <span style={{ marginTop: 14, fontSize: 21, fontWeight: 600, letterSpacing: -0.4, color: C.fg, textAlign: "center" }}>{shortName(c.name)}</span>
      <span style={{ marginTop: 4, fontSize: 18, fontWeight: 500, color: C.muted }}>{c.party}</span>
      <div
        style={{
          display: "flex",
          marginTop: 16,
          width: "100%",
          height: slot.step,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          borderTop: "1px solid rgba(255,255,255,0.5)",
          // Sheen, metal, then a fade into the background (the site uses a mask; Satori has none).
          backgroundImage: `linear-gradient(to bottom, rgba(10,10,11,0) 40%, ${C.bg} 100%), radial-gradient(120% 70% at 30% 0%, rgba(255,255,255,0.55), rgba(255,255,255,0) 60%), ${slot.metal.fill}`,
        }}
      />
    </div>
  );
}

/**
 * Share card in the site's style: near-black, light display type with a green
 * accent, and the brushed-metal podium. `podium` is [left, centre, right].
 */
export function PodiumCard({
  lines,
  accent,
  chip,
  footnote,
  podium,
}: {
  lines: string[];
  accent?: string;
  chip: string;
  footnote: string;
  podium: OgCandidate[];
}) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: C.bg, color: C.fg, fontFamily: "Aspekta", padding: "60px 0 0 72px" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560, paddingBottom: 64 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <svg width="44" height="44" viewBox="0 0 32 32">
            <circle cx="16" cy="16" r="16" fill={C.primary} />
            <path d="M9.5 22V10.5L19 21l4.5-11" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: -0.6 }}>NaijaVotes</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", fontSize: 88, fontWeight: 300, letterSpacing: -4, lineHeight: 0.98 }}>
          {lines.map((line) => {
            const at = accent ? line.indexOf(accent) : -1;
            return at < 0 ? (
              <span key={line}>{line}</span>
            ) : (
              <span key={line} style={{ display: "flex", whiteSpace: "pre" }}>
                {line.slice(0, at)}
                <span style={{ color: C.primaryText }}>{accent}</span>
                {line.slice(at + accent!.length)}
              </span>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ display: "flex", fontSize: 20, fontWeight: 500, background: C.chip, border: `1px solid ${C.border}`, borderRadius: 999, padding: "10px 22px" }}>
            {chip}
          </span>
          <span style={{ fontSize: 20, fontWeight: 500, color: C.muted }}>{footnote}</span>
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "center", gap: 12, paddingRight: 56 }}>
        {podium.slice(0, 3).map((c, i) => (
          <Step key={c.name} c={c} slot={SLOTS[i]!} />
        ))}
      </div>
    </div>
  );
}
