"use client";

/**
 * hero-component.tsx: the NaijaVotes landing hero in one file.
 *
 * Needs only React and Tailwind CSS v4. No other packages and no design tokens: the theme is set
 * through CSS variables on the section, the keyframes ship inside the component, and the map of
 * Nigeria (36 states + FCT) is embedded at the bottom of the file.
 *
 * Layers, back to front:
 *  1. A map of Nigeria: every state in faint dots with its border, a stronger country outline, and
 *     8 edge states lighting up green with their name, one every 3s. It fades back behind the copy.
 *  2. Dashed orbit rings, sparkles, a ballot tick and a curly arrow.
 *  3. Eight round portraits drifting around the edges: drawn SVG avatars, or photos when given.
 *  4. A waving flag, a headline that rises line by line with a scribble under the accent word,
 *     a subtitle and two pill buttons.
 * All motion stops for people who ask for reduced motion.
 */
import { useState, type CSSProperties, type ReactNode } from "react";

/** How a drawn SVG avatar looks. Anything left out is picked from the person's name. */
export type AvatarLook = {
  bg?: string;
  skin?: string;
  hair?: string;
  outfit?: string;
  /** "suit" draws a jacket, shirt and tie; "kaftan" a plain neckline. */
  style?: "suit" | "kaftan";
  hat?: { kind: "fila" | "kufi"; color: string; band?: string } | null;
  glasses?: boolean;
  beard?: string | null;
};

export type HeroPerson = { name: string; photo?: string | null; avatar?: AvatarLook };

export type HeroComponentProps = {
  /** Headline, one entry per line. */
  lines?: string[];
  /** A word from `lines` to colour green and underline with a scribble. */
  accent?: string;
  subtitle?: ReactNode;
  primaryCta?: { label: string; href: string } | null;
  secondaryCta?: { label: string; href: string } | null;
  /** Up to 8 faces placed around the edges. Without a photo (or if it fails to load), a drawn SVG avatar. */
  people?: HeroPerson[];
  /** States that take turns lighting up on the map (names as in NIGERIA_STATE_PATHS). */
  spotlight?: NigeriaMapState[];
  /** Flag bands, left to right. Empty hides the flag. */
  flag?: string[];
  /** Theme overrides. */
  theme?: Partial<typeof THEME>;
  className?: string;
};

const THEME = {
  background: "oklch(0.993 0.003 150)",
  foreground: "oklch(0.2 0.02 155)",
  muted: "oklch(0.5 0.018 155)",
  primary: "oklch(0.52 0.14 152)",
  primaryForeground: "oklch(0.99 0.01 150)",
  primarySoft: "oklch(0.95 0.04 152)",
  border: "oklch(0.91 0.01 150)",
  hover: "oklch(0.95 0.015 150)",
};

/** Drawn avatars, so the hero needs no image files. Pass `photo` to use real pictures instead. */
const DEFAULT_PEOPLE: HeroPerson[] = [
  { name: "Bola Ahmed Tinubu", avatar: { bg: "#e4efe7", skin: "#8a5a3c", outfit: "#dbe7f2", hat: { kind: "fila", color: "#7a2a3a" }, glasses: true } },
  { name: "Peter Gregory Obi", avatar: { bg: "#1f2622", skin: "#6b4430", hair: "#1c1a19", outfit: "#f5f5f2", glasses: true } },
  { name: "Atiku Abubakar", avatar: { bg: "#e6edf6", skin: "#7a4e35", hair: "#b9b4ad", outfit: "#2a3b5e", style: "suit" } },
  { name: "Rabiu Musa Kwankwaso", avatar: { bg: "#f3ebe2", skin: "#7d5236", outfit: "#f6f6f3", hat: { kind: "kufi", color: "#c8302e", band: "#f4f4f2" } } },
  { name: "Omoyele Sowore", avatar: { bg: "#e5eee8", skin: "#5e3b28", hair: "#1c1a19", outfit: "#e6e0d4", beard: "#2a2422" } },
  { name: "Oluseyi Abiodun Makinde", avatar: { bg: "#e4ebf5", skin: "#6e4630", outfit: "#f2f2ef", hat: { kind: "fila", color: "#2a5aa8" } } },
  { name: "Kashim Shettima", avatar: { bg: "#e8eee6", skin: "#7a4f34", outfit: "#e9e9e4", hat: { kind: "kufi", color: "#3d4b40", band: "#c9a54a" }, glasses: true, beard: "#9a948c" } },
  { name: "Chibuike Rotimi Amaechi", avatar: { bg: "#efe6dc", skin: "#6a432e", hair: "#1c1a19", outfit: "#2b2f36", style: "suit" } },
];

/** Kept to the edges of the map so the highlight and its label stay clear of the headline. */
const DEFAULT_SPOTLIGHT: NigeriaMapState[] = ["Lagos", "Borno", "Rivers", "Sokoto", "Cross River", "Adamawa", "Oyo", "Kebbi"];
const STEP = 3;
/** Map units to drop a label by, where the state's centre sits under a portrait. */
const LABEL_NUDGE: Partial<Record<NigeriaMapState, number>> = { Sokoto: 42 };

/** Where each face sits: size in px, position per breakpoint, drift phase. */
const SPOTS = [
  { className: "left-[2%] top-[6%] size-14 sm:left-[7%] sm:top-[20%] sm:size-[76px]", delay: "0s" },
  { className: "right-[2%] top-[6%] size-14 sm:right-[7%] sm:top-[22%] sm:size-[76px]", delay: "-1.5s" },
  { className: "bottom-[4%] left-[4%] size-12 sm:bottom-auto sm:left-[13%] sm:top-[60%] sm:size-16", delay: "-3s" },
  { className: "bottom-[4%] right-[4%] size-12 sm:bottom-auto sm:right-[13%] sm:top-[62%] sm:size-16", delay: "-4.5s" },
  { className: "hidden sm:block left-[25%] top-[5%] size-[52px]", delay: "-2s" },
  { className: "hidden sm:block right-[25%] top-[4%] size-[52px]", delay: "-5s" },
  { className: "hidden lg:block left-[27%] bottom-[5%] size-12", delay: "-2.5s" },
  { className: "hidden lg:block right-[27%] bottom-[4%] size-12", delay: "-3.5s" },
];

const KEYFRAMES = `
@keyframes hc-fade { from { opacity: 0; } }
@keyframes hc-rise-in { from { opacity: 0; transform: translateY(0.75rem); } }
@keyframes hc-pop { from { opacity: 0; transform: scale(0.5); } }
@keyframes hc-line { from { transform: translateY(105%); } }
@keyframes hc-draw { from { stroke-dashoffset: 1; } }
@keyframes hc-drift { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -8px, 0); } }
@keyframes hc-orbit { to { stroke-dashoffset: -400; } }
@keyframes hc-wave { 0%, 100% { transform: translateY(calc(var(--amp, 4%) * -1)); } 50% { transform: translateY(var(--amp, 4%)); } }
@keyframes hc-shade { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
@keyframes hc-spotlight { 0% { opacity: 0; } 3%, 11% { opacity: 1; } 15%, 100% { opacity: 0; } }
.hc-spot { opacity: 0; animation: hc-spotlight var(--cycle) ease-in-out infinite both; }
@media (prefers-reduced-motion: reduce) {
  .hc-root *, .hc-root *::before, .hc-root *::after { animation: none !important; }
  .hc-spot { opacity: 1; }
}
`;

/** Tailwind's `ease-out` and GSAP's expo.out / power2.inOut, as CSS curves. */
const EASE_OUT = "cubic-bezier(0, 0, 0.2, 1)";
const EXPO_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const POWER2_IN_OUT = "cubic-bezier(0.45, 0, 0.55, 1)";

/** `color` at `pct`% opacity. */
const alpha = (color: string, pct: number) => `color-mix(in oklab, ${color} ${pct}%, transparent)`;

const SKINS = ["#5e3b28", "#6b4430", "#7a4e35", "#8a5a3c", "#9b6a48"];
const OUTFITS = ["#f4f4f1", "#dbe7f2", "#2a3b5e", "#2b2f36", "#e6e0d4", "#0f6b45"];
const BGS = ["#e4efe7", "#e6edf6", "#f3ebe2", "#efe6dc", "#e8eee6"];

/** A stable look picked from the name, for people passed without `avatar`. */
function lookFor(name: string, look: AvatarLook = {}): Required<Omit<AvatarLook, "hat" | "beard">> & Pick<AvatarLook, "hat" | "beard"> {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const outfit = look.outfit ?? OUTFITS[h % OUTFITS.length]!;
  return {
    bg: look.bg ?? BGS[(h >> 3) % BGS.length]!,
    skin: look.skin ?? SKINS[(h >> 6) % SKINS.length]!,
    hair: look.hair ?? "#1c1a19",
    outfit,
    style: look.style ?? (outfit === "#2a3b5e" || outfit === "#2b2f36" ? "suit" : "kaftan"),
    hat: look.hat ?? null,
    glasses: look.glasses ?? false,
    beard: look.beard ?? null,
  };
}

/** A friendly head-and-shoulders portrait drawn in SVG, on a 64×64 canvas, framed close like a headshot. */
function Avatar({ name, look }: { name: string; look?: AvatarLook }) {
  const a = lookFor(name, look);
  const ink = "#1f1a17";
  return (
    <svg viewBox="8 7 48 48" role="img" aria-label={name} className="absolute inset-0 size-full">
      <rect width="64" height="64" fill={a.bg} />
      {/* Shoulders */}
      <path d="M6 64c0-13.5 11.5-21.5 26-21.5S58 50.5 58 64Z" fill={a.outfit} />
      {a.style === "suit" ? (
        <>
          <path d="M26 43.5L32 56l6-12.5Z" fill="#f5f5f2" />
          <path d="M31 46h2l1.4 8L32 57.5 29.6 54Z" fill="#9b2c2c" />
          <path d="M26 43.5L32 56l-8-4Zm12 0L32 56l8-4Z" fill="#000" fillOpacity="0.18" />
        </>
      ) : (
        <path d="M26.5 43.5q5.5 6 11 0" fill="none" stroke="#000" strokeOpacity="0.15" strokeWidth="1.4" strokeLinecap="round" />
      )}
      {/* Neck, ears, head */}
      <path d="M27.5 35h9v9.5q-4.5 3-9 0Z" fill={a.skin} />
      <path d="M27.5 39q4.5 3 9 0v-3h-9Z" fill="#000" fillOpacity="0.15" />
      <circle cx="20.8" cy="28.5" r="2.4" fill={a.skin} />
      <circle cx="43.2" cy="28.5" r="2.4" fill={a.skin} />
      <ellipse cx="32" cy="27.5" rx="11" ry="12.5" fill={a.skin} />
      {/* Hair, under any hat */}
      {!a.hat && <path d="M21 26c-.6-9 4.6-14 11-14s11.6 5 11 14c-1.6-4.6-5.6-7.2-11-7.2S22.6 21.4 21 26Z" fill={a.hair} />}
      {a.beard && <path d="M21.4 29c.6 8.4 4.8 12.6 10.6 12.6S42 37.4 42.6 29c-1.6 4.6-5 6.6-10.6 6.6S23 33.6 21.4 29Z" fill={a.beard} />}
      {/* Face */}
      <circle cx="27.6" cy="28.4" r="1.15" fill={ink} />
      <circle cx="36.4" cy="28.4" r="1.15" fill={ink} />
      <path d="M28.8 34.3q3.2 2.2 6.4 0" fill="none" stroke={ink} strokeWidth="1.1" strokeLinecap="round" />
      {a.glasses && (
        <g fill="#fff" fillOpacity="0.18" stroke={ink} strokeWidth="0.9">
          <circle cx="27.6" cy="28.4" r="3.3" />
          <circle cx="36.4" cy="28.4" r="3.3" />
          <path d="M30.9 28.2h2.2" fill="none" />
        </g>
      )}
      {/* Headwear */}
      {a.hat?.kind === "fila" && (
        <>
          <path d="M19.8 23.5C18.6 14.6 24.6 8.6 33 8.6c7.4 0 12.6 4.2 13.6 9.6l.8 4.4C40 19.6 28.6 19.6 19.8 23.5Z" fill={a.hat.color} />
          <path d="M40.6 10c4.6.8 8.2 3.6 9.4 7.8l-4.2 1.6c-.6-3.8-2.6-7-5.2-9.4Z" fill={a.hat.color} />
          <path d="M40.6 10c4.6.8 8.2 3.6 9.4 7.8l-4.2 1.6c-.6-3.8-2.6-7-5.2-9.4ZM19.8 23.5c8.8-3.9 20.2-3.9 27.6-.9" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="0.9" />
        </>
      )}
      {a.hat?.kind === "kufi" && (
        <>
          <path d="M20.6 22.6c0-7.6 5-12.2 11.4-12.2s11.4 4.6 11.4 12.2Z" fill={a.hat.color} />
          <rect x="20.6" y="19.8" width="22.8" height="3.2" rx="1.6" fill={a.hat.band ?? a.hat.color} />
          <path d="M26 14.5l2 2.6 2-2.6 2 2.6 2-2.6 2 2.6 2-2.6" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.8" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

function Sparkle({ className, color }: { className: string; color: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`absolute ${className}`} style={{ color }}>
      <path d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0Z" fill="currentColor" />
    </svg>
  );
}

/** The map of Nigeria behind the hero, as big as fits, fading back around the copy. */
function MapBackdrop({ spotlight, t }: { spotlight: NigeriaMapState[]; t: typeof THEME }) {
  const { w, h, outline } = NIGERIA_MAP;
  const states = Object.entries(NIGERIA_STATE_PATHS) as [NigeriaMapState, { x: number; y: number; d: string }][];
  const cycle = `${spotlight.length * STEP}s`;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden [container-type:size]">
      <div
        className="relative shrink-0"
        style={{
          aspectRatio: `${w + 8} / ${h + 8}`,
          width: `min(96cqw, ${((94 * (w + 8)) / (h + 8)).toFixed(2)}cqh)`,
          animation: `hc-fade 1000ms ${EASE_OUT} both`,
        }}
      >
        <svg
          viewBox={`-4 -4 ${w + 8} ${h + 8}`}
          className="absolute inset-0 size-full overflow-visible [mask-image:radial-gradient(ellipse_46%_40%_at_50%_50%,rgba(0,0,0,0.2)_45%,#000_100%)]"
        >
          <defs>
            <pattern id="hc-map-dots" width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="3.5" cy="3.5" r="0.85" fill="currentColor" fillOpacity="0.3" />
            </pattern>
          </defs>
          <g style={{ color: alpha(t.foreground, 16) }}>
            {states.map(([name, s]) => (
              <path key={name} d={s.d} fill="url(#hc-map-dots)" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <path d={outline} fill="none" stroke={alpha(t.foreground, 25)} strokeWidth="1.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          <g style={{ color: t.primary }}>
            {spotlight.map((name, i) => (
              <path
                key={name}
                d={NIGERIA_STATE_PATHS[name].d}
                fill="currentColor"
                fillOpacity="0.1"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className="hc-spot"
                style={{ "--cycle": cycle, animationDelay: `${i * STEP}s` } as CSSProperties}
              />
            ))}
          </g>
        </svg>

        {spotlight.map((name, i) => {
          const { x } = NIGERIA_STATE_PATHS[name];
          const y = NIGERIA_STATE_PATHS[name].y + (LABEL_NUDGE[name] ?? 0);
          return (
            <span
              key={name}
              className="hc-spot absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium"
              style={
                {
                  left: `${((x + 4) / (w + 8)) * 100}%`,
                  top: `${((y + 4) / (h + 8)) * 100}%`,
                  background: t.primarySoft,
                  color: t.primary,
                  "--cycle": cycle,
                  animationDelay: `${i * STEP}s`,
                } as CSSProperties
              }
            >
              {name}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Orbit rings the portraits sit on, sparkles, a ballot tick and an arrow nudging towards the vote button. */
function Doodles({ t }: { t: typeof THEME }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 1000 600" preserveAspectRatio="none" className="absolute inset-x-[4%] top-[8%] hidden h-[84%] w-[92%] sm:block" style={{ color: alpha(t.foreground, 12) }}>
        <ellipse cx="500" cy="300" rx="470" ry="270" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 10" vectorEffect="non-scaling-stroke" style={{ animation: "hc-orbit 40s linear infinite" }} />
        <ellipse cx="500" cy="300" rx="350" ry="200" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="1 7" vectorEffect="non-scaling-stroke" style={{ animation: "hc-orbit 60s linear infinite reverse" }} />
      </svg>

      <Sparkle className="left-[30%] top-[30%] hidden size-5 lg:block" color={t.primary} />
      <Sparkle className="right-[29%] top-[36%] hidden size-3 lg:block" color={alpha(t.foreground, 40)} />
      <Sparkle className="bottom-[16%] left-[37%] size-3 sm:size-4" color={alpha(t.primary, 70)} />
      <Sparkle className="right-[10%] top-[44%] size-3.5 sm:hidden" color={t.primary} />

      <svg viewBox="0 0 48 48" className="absolute right-[33%] top-[22%] hidden size-10 -rotate-6 lg:block" style={{ color: t.primary }}>
        <rect x="6" y="10" width="30" height="30" rx="9" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" />
        <path d="M13 25l7 7L43 6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <svg viewBox="0 0 120 80" className="absolute bottom-[19%] left-[22%] hidden w-28 lg:block" style={{ color: alpha(t.muted, 70) }}>
        <path d="M6 14c14-8 34-6 38 8 4 13-14 18-16 7-2-12 22-16 40-4 13 9 22 24 26 40" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M86 52l8 14 10-12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Portrait({ person, t }: { person: HeroPerson; t: typeof THEME }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="relative block size-full overflow-hidden rounded-full" style={{ background: t.primarySoft }}>
      {person.photo && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element -- framework-free on purpose
        <img src={person.photo} alt={person.name} onError={() => setFailed(true)} className="absolute inset-0 size-full object-cover object-top" />
      ) : (
        <Avatar name={person.name} look={person.avatar} />
      )}
    </span>
  );
}

/** The Nigerian flag on a pole, waving: vertical slices bob out of phase, rippling more towards the free edge. */
function WavingFlag({ bands, t }: { bands: string[]; t: typeof THEME }) {
  const slices = 28;
  const stops = bands.map((c, i) => `${c} ${(i / bands.length) * 100}% ${((i + 1) / bands.length) * 100}%`).join(", ");
  return (
    <div
      role="img"
      aria-label="Flag of Nigeria"
      className="relative mb-10 flex h-16 w-24 items-start sm:h-[4.5rem] sm:w-28"
      style={{ animation: `hc-rise-in 700ms ${EASE_OUT} both` }}
    >
      <div aria-hidden className="relative mr-px flex h-[170%] w-1.5 shrink-0 flex-col items-center">
        <span className="-mt-2 size-3 shrink-0 rounded-full" style={{ background: alpha(t.foreground, 70) }} />
        <span className="w-full flex-1 rounded-full" style={{ background: `linear-gradient(to bottom, ${alpha(t.foreground, 60)}, ${alpha(t.foreground, 0)})` }} />
      </div>
      <div aria-hidden className="flex h-full flex-1">
        {Array.from({ length: slices }, (_, i) => {
          const k = i / (slices - 1);
          return (
            <span
              key={i}
              className="relative h-full flex-1 border-y border-black/10 last:border-r"
              style={
                {
                  "--amp": `${1 + k * 7}%`,
                  backgroundImage: `linear-gradient(90deg, ${stops})`,
                  backgroundSize: `${slices * 100}% 100%`,
                  backgroundPosition: `${k * 100}% 0`,
                  animation: "hc-wave 2.4s ease-in-out infinite",
                  animationDelay: `${-i * 0.09}s`,
                } as CSSProperties
              }
            >
              <span
                className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/5 to-black/25 opacity-0"
                style={{ animation: "hc-shade 2.4s ease-in-out infinite", animationDelay: `${-i * 0.09 - 0.6}s` }}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Headline({ lines, accent, color }: { lines: string[]; accent?: string; color: string }) {
  return (
    <h1 className="text-[clamp(2.5rem,7vw,5.25rem)] font-extralight leading-[0.95] tracking-[-0.045em]">
      {lines.map((line, i) => {
        const at = accent ? line.indexOf(accent) : -1;
        return (
          <span key={line} className="block overflow-hidden pb-[0.14em]">
            <span className="block" style={{ animation: `hc-line 1.1s ${EXPO_OUT} ${i * 0.08}s both` }}>
              {!accent || at < 0 ? (
                line
              ) : (
                <>
                  {line.slice(0, at)}
                  <span className="relative inline-block" style={{ color }}>
                    {accent}
                    <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-[0.02em] left-[-4%] h-[0.16em] w-[104%] overflow-visible">
                      <path
                        pathLength={1}
                        d="M4 16C70 6 150 3 220 8c30 2 55 5 76 2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray="1"
                        vectorEffect="non-scaling-stroke"
                        style={{ animation: `hc-draw 0.9s ${POWER2_IN_OUT} 0.7s both` }}
                      />
                    </svg>
                  </span>
                  {line.slice(at + accent.length)}
                </>
              )}
            </span>
          </span>
        );
      })}
    </h1>
  );
}

export function HeroComponent({
  lines = ["Vote in 2027", "before 2027."],
  accent = "2027.",
  subtitle = "Pick your president and governor, and watch the count move live.",
  primaryCta = { label: "Cast your vote", href: "/vote" },
  secondaryCta = { label: "See the ballots", href: "/elections" },
  people = DEFAULT_PEOPLE,
  spotlight = DEFAULT_SPOTLIGHT,
  flag = ["#008751", "#ffffff", "#008751"],
  theme,
  className = "",
}: HeroComponentProps) {
  const t = { ...THEME, ...theme };
  return (
    <section className={`hc-root relative isolate w-full min-w-0 self-stretch overflow-hidden ${className}`} style={{ background: t.background, color: t.foreground }}>
      <style>{KEYFRAMES}</style>
      <MapBackdrop spotlight={spotlight} t={t} />

      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Doodles t={t} />

        <ul aria-label="Featured people" className="pointer-events-none absolute inset-0">
          {people.slice(0, SPOTS.length).map((person, i) => {
            const spot = SPOTS[i]!;
            return (
              <li key={person.name} className={`absolute ${spot.className}`} style={{ animation: `hc-pop 700ms ${EASE_OUT} ${0.5 + i * 0.08}s backwards` }}>
                <div className="size-full" style={{ animation: "hc-drift 6s ease-in-out infinite", animationDelay: spot.delay }}>
                  <div className="size-full rounded-full border p-[3px]" style={{ borderColor: alpha(t.primary, 40), background: t.background }}>
                    <Portrait person={person} t={t} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="relative flex min-h-[38rem] flex-col items-center justify-center pb-28 pt-28 text-center sm:min-h-[46rem] sm:pb-24 sm:pt-24">
          {flag.length > 0 && <WavingFlag bands={flag} t={t} />}
          <Headline lines={lines} accent={accent} color={t.primary} />
          {subtitle && (
            <p className="mt-6 max-w-md text-lg leading-relaxed" style={{ color: t.muted }}>
              {subtitle}
            </p>
          )}
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {primaryCta && (
              <a
                href={primaryCta.href}
                className="group inline-flex h-14 shrink-0 items-center justify-center gap-3 whitespace-nowrap rounded-full pl-2 pr-7 text-base font-medium transition-[filter,transform] duration-150 ease-out hover:brightness-110 active:scale-[0.97]"
                style={{ background: t.primary, color: t.primaryForeground }}
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-white/15 transition-colors duration-200 group-hover:bg-white/25">
                  {/* Fingerprint (Hugeicons "finger-print", stroke 1.6). */}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="size-6 transition-transform duration-200 ease-out group-hover:scale-110">
                    <path d="M7.42857 3.36201C11.3996 0.664089 17.136 2.12432 19.2301 6.41803M10.8571 21.9236C15.5839 22.5822 20 18.8952 20 14.2103V10.3333M7.42857 20.6058C5.35602 19.1977 4 16.8583 4 14.2103V9.75757C4 8.57285 4.27144 7.44988 4.75704 6.44444" />
                    <path d="M16 13.8C16 16.1196 14.2091 18 12 18C9.79086 18 8 16.1196 8 13.8V10.2C8 9.55584 8.13811 8.94555 8.38493 8.4M12 6C14.2091 6 16 7.8804 16 10.2" />
                    <path d="M12 10.5L12 13.5" />
                  </svg>
                </span>
                {primaryCta.label}
              </a>
            )}
            {secondaryCta && (
              <a
                href={secondaryCta.href}
                className="inline-flex h-14 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-7 text-base font-medium transition-[background-color,transform] duration-150 ease-out hover:[background:var(--hc-hover)!important] active:scale-[0.97]"
                style={{ background: t.background, borderColor: t.border, "--hc-hover": t.hover } as CSSProperties}
              >
                {secondaryCta.label}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroComponent;

/* ───────────────────────── Map data ─────────────────────────
 * Nigeria and its 36 states + FCT on one 1000×808.7 canvas (geoBoundaries ADM1, Mercator,
 * topology-preserving simplification). `x`/`y` is a point inside each state, for labels.
 */

const NIGERIA_MAP = {
  w: 1000,
  h: 808.7,
  outline: "M565 631.2L575.9 622.9L585.2 621.1L599 599.9L623.3 579.4L632 591.6L652.3 591.3L661.2 576.7L679.8 584.6L694.6 599.7L702.7 627.6L727.4 624.2L736.2 613.9L746.2 585.8L766.7 570.1L756.8 557.4L764.2 548.5L779.9 533.2L780.1 519.3L793.8 500.2L797.7 463.3L833.3 458.3L849.8 434.6L847 416.1L855.1 408.3L852.1 385L864.1 371L878.2 368L880.3 326.9L897.7 316.5L907.8 273.3L922.6 252.4L943.7 221.2L959.2 224.5L994.4 203L992.6 186.6L1000 146.4L982.5 130.1L962.5 129.8L950.4 68.4L912.8 15.2L887.9 14.9L876.5 30.5L849.7 34.2L825.7 53.6L812.3 69.3L786.2 65.8L761.4 52.3L730.7 43.4L663.3 43.6L623.9 52.6L606.3 62.3L581.3 89.7L579 92.4L529.4 88.6L497.9 80.4L452.7 49.7L427.5 45.5L390.7 67.1L377.3 64.9L363.3 75.9L341.7 64.3L335 49L316.9 27.1L300.3 17.7L288.5 20.6L236.3 0L209.1 12.8L167.7 10.9L141.5 19.8L119.1 35.7L119.1 54.3L117.3 75.9L104.6 96.9L81.2 113.7L80.5 181.3L67.7 188.5L65.6 218.7L86.1 237.8L89.3 252L95.9 272L91.3 295.4L78.3 294.8L73.6 306.3L82.2 316.3L68.9 342.7L36.9 376.6L33 406L7.9 408.9L4.7 449.3L0.8 469.1L4.5 480.2L1.1 509.9L4.2 573.3L0.3 582.1L6.7 606.6L0.4 626.3L0 633.3L99.9 628.4L138.6 633.9L148.9 637.4L190.1 674L205.2 703.2L229.5 736.8L237.3 770.4L250.5 788.1L282.9 808.7L321.4 804.1L377 799.5L399.7 793.8L403.7 772.9L414.7 789.9L467 785.7L465.4 760L482.7 773.9L510.1 735.3L514.3 706.5L519.5 698.4L515 677.5Z",
} as const;

const NIGERIA_STATE_PATHS = {
  "Abia": { x: 407.9, y: 695.8, d: "M433.3 690.9L423.3 680.2L403 677.6L403.3 664.1L387.3 661.1L380.8 669.7L392.1 673.1L395.1 697.2L381.1 730L372 757.6L400.4 762.2L406.8 720.9L421.5 705L432.5 717.4Z" },
  "Adamawa": { x: 806.4, y: 387.1, d: "M762.8 326.7L761.2 351.4L728.8 367.4L747.1 388L752 407.4L765.7 418.1L758.1 454.4L747.1 460.4L738.6 476.9L721.5 495.9L733.9 514.3L757.5 526.7L764.2 548.5L779.9 533.2L780.1 519.3L793.8 500.2L797.7 463.3L833.3 458.3L849.8 434.6L847 416.1L855.1 408.3L852.1 385L864.1 371L878.2 368L880.3 326.9L897.7 316.5L907.8 273.3L922.6 252.4L908.1 249.5L891.9 255.4L875.9 295L856.5 283.3L837.6 281.3L830.9 292.5L796.7 302.6L784.9 323.3Z" },
  "Akwa Ibom": { x: 429.5, y: 756, d: "M432.5 717.4L421.5 705L406.8 720.9L400.4 762.2L403.7 772.9L414.7 789.9L467 785.7L465.4 760L453 749.5L448 731.4Z" },
  "Anambra": { x: 354.8, y: 646.4, d: "M325.8 690.7L331.4 690.5L364 670.4L380.8 669.7L387.3 661.1L380.8 658L371 632.2L361.7 627.7L369.8 609.6L347.4 601.8L343 616.2L330.8 618.1L331.4 622.8L339.8 650.6Z" },
  "Bauchi": { x: 607.1, y: 297.4, d: "M654.6 373L674.1 376L690.4 361.9L688.4 339.6L669.4 325.3L681.5 306.9L679.2 295.9L664.7 288.1L650.8 271.5L663.9 255.2L671.1 236.6L691.4 230.1L685.5 217.2L687.9 198.3L685.1 175.2L677.7 170.2L678.2 151.2L672.1 120.1L659.4 116.2L647.8 123.1L631 121.5L621.8 140.3L622.4 158.5L585.1 173.2L594.5 188.4L599.7 214.8L609.4 222.8L639.4 227.6L608.3 248.7L598 244.6L594.9 221.5L542.3 217.6L533.4 218.6L510.4 237.4L504.8 257.2L513.9 269.9L507.9 279.2L510.8 297.5L520.6 300.2L524.1 330.6L543.9 328.1L544.1 356.1L561.5 373.6L573.5 373.9L607.9 361.2L615.2 352.2L631.2 355.9Z" },
  "Bayelsa": { x: 281.4, y: 767.9, d: "M229.5 736.8L237.3 770.4L250.5 788.1L282.9 808.7L321.4 804.1L322.3 786.1L308.8 759.2L321.7 732.1L316.1 716.4L280.7 739.4L244.9 746.4Z" },
  "Benue": { x: 504.4, y: 549.6, d: "M565 631.2L575.9 622.9L579.9 589.9L594.8 566.8L599.9 538.7L579.7 514.3L540.9 505.2L531.2 491.3L507.7 491.2L484.6 484.3L473.5 493.6L473.6 516.8L431.4 498.7L415.5 496.3L425.8 547.6L424.1 563.7L403.3 578.5L414 592.2L433.2 593.4L427.3 611.4L450.7 605.6L467.1 608L494.3 599.5L501.3 589.8L523.9 598.8L531.9 611L551.3 604.7L565.3 620.8Z" },
  "Borno": { x: 876.3, y: 168, d: "M762.8 326.7L784.9 323.3L796.7 302.6L830.9 292.5L837.6 281.3L856.5 283.3L875.9 295L891.9 255.4L908.1 249.5L922.6 252.4L943.7 221.2L959.2 224.5L994.4 203L992.6 186.6L1000 146.4L982.5 130.1L962.5 129.8L950.4 68.4L912.8 15.2L887.9 14.9L876.5 30.5L849.7 34.2L825.7 53.6L812.3 69.3L809.4 82.7L818 104.1L800.4 124.5L796.3 152.9L796.9 176.7L805.2 204.7L785.9 223.2L787 242L759.7 250.4L757 270L741.7 279.5L748.3 287.7L738.3 300.7Z" },
  "Cross River": { x: 480, y: 696, d: "M465.4 760L482.7 773.9L510.1 735.3L514.3 706.5L519.5 698.4L515 677.5L565 631.2L565.3 620.8L551.3 604.7L531.9 611L523.9 598.8L501.3 589.8L494.3 599.5L467.1 608L480.6 628.9L477.4 642.9L460.4 663.6L441.5 674.2L433.3 690.9L432.5 717.4L448 731.4L453 749.5Z" },
  "Delta": { x: 268.1, y: 707.8, d: "M316.1 716.4L325.8 690.7L339.8 650.6L331.4 622.8L319.2 624L293.3 641.3L286.7 653.3L297 663.2L278.8 684.3L247.9 660.3L219.4 663.1L203.3 650.5L190.1 674L205.2 703.2L229.5 736.8L244.9 746.4L280.7 739.4Z" },
  "Ebonyi": { x: 443.7, y: 642.5, d: "M467.1 608L450.7 605.6L427.3 611.4L416.7 611.4L421.7 632.5L419.6 655L403.3 664.1L403 677.6L423.3 680.2L433.3 690.9L441.5 674.2L460.4 663.6L477.4 642.9L480.6 628.9Z" },
  "Edo": { x: 287.7, y: 603.3, d: "M203.3 650.5L219.4 663.1L247.9 660.3L278.8 684.3L297 663.2L286.7 653.3L293.3 641.3L319.2 624L331.4 622.8L330.8 618.1L326.5 596L335.3 569.8L328.8 556.6L275.9 536.9L260.1 575.2L255.3 599.2L240.2 605.9L236.9 590.8L214.8 590.5L203.8 603.6L204.8 623.1L193.3 640.2Z" },
  "Ekiti": { x: 218, y: 521, d: "M256.6 518.7L245.7 511.8L233.6 488.2L219.8 496.7L196.8 494.2L184.6 510.1L180.7 529.1L192.4 546.6L218.8 544.3L234.2 554.7L243.7 534Z" },
  "Enugu": { x: 395.2, y: 619.8, d: "M347.4 601.8L369.8 609.6L361.7 627.7L371 632.2L380.8 658L387.3 661.1L403.3 664.1L419.6 655L421.7 632.5L416.7 611.4L427.3 611.4L433.2 593.4L414 592.2L403.3 578.5L395.1 572.7L365.8 597.8Z" },
  "FCT": { x: 374, y: 429.3, d: "M357.4 460.3L389.5 456.6L408.4 427.5L408.2 402.8L419.5 386L413 379.3L390.6 385.4L377.4 404.1L360.3 391L341.3 390.9L340.6 448.9L344.6 459.2Z" },
  "Gombe": { x: 705.1, y: 279.1, d: "M741.7 279.5L737.3 250.7L721.5 231.3L700.6 226.1L691.4 230.1L671.1 236.6L663.9 255.2L650.8 271.5L664.7 288.1L679.2 295.9L681.5 306.9L669.4 325.3L688.4 339.6L690.4 361.9L702.5 369.5L728.8 367.4L761.2 351.4L762.8 326.7L738.3 300.7L748.3 287.7Z" },
  "Imo": { x: 364.4, y: 700.5, d: "M381.1 730L395.1 697.2L392.1 673.1L380.8 669.7L364 670.4L331.4 690.5L338.6 721L351 729.7Z" },
  "Jigawa": { x: 574.5, y: 136.8, d: "M463.1 110.1L502.5 112.4L505.8 135.6L518.5 135L520.9 150.9L545 159.3L540.5 185.7L556.1 197.7L542.3 217.6L594.9 221.5L598 244.6L608.3 248.7L639.4 227.6L609.4 222.8L599.7 214.8L594.5 188.4L585.1 173.2L622.4 158.5L621.8 140.3L631 121.5L647.8 123.1L659.4 116.2L659.5 100.6L634.9 87.4L628.2 74.3L608.5 79.3L597.6 90.9L581.3 89.7L579 92.4L529.4 88.6L514.7 103.7L502.9 103.6L488.6 89.9L457.4 91.6Z" },
  "Kaduna": { x: 424.1, y: 292.5, d: "M419.5 386L474.8 398.9L487 413.3L497.4 396.2L488.8 364.8L499.3 329.1L498.6 317.2L510.8 297.5L507.9 279.2L490.2 266.4L493.2 239.2L469.7 226L452 210.6L451 200.9L421.7 213.8L409.7 222.2L398.5 213.4L378 221.6L371.7 234.3L356.3 224.4L349.8 212.7L334.2 225L332.5 239.7L297.8 248L285.8 258.3L283.8 270.4L290 297.4L309.1 281.1L320.6 283.6L342.6 275.3L363.3 302.8L349.4 316.8L355 325.5L382.2 328.2L384.5 360.9L375.8 375L390.6 385.4L413 379.3Z" },
  "Kano": { x: 486.8, y: 181.4, d: "M421.7 213.8L451 200.9L452 210.6L469.7 226L493.2 239.2L490.2 266.4L507.9 279.2L513.9 269.9L504.8 257.2L510.4 237.4L533.4 218.6L542.3 217.6L556.1 197.7L540.5 185.7L545 159.3L520.9 150.9L518.5 135L505.8 135.6L502.5 112.4L463.1 110.1L455.6 123.1L433.5 132.5L428.3 163.2L434.3 189.9L417.9 195.1Z" },
  "Katsina": { x: 400.4, y: 117.5, d: "M349.8 212.7L356.3 224.4L371.7 234.3L378 221.6L398.5 213.4L409.7 222.2L421.7 213.8L417.9 195.1L434.3 189.9L428.3 163.2L433.5 132.5L455.6 123.1L463.1 110.1L457.4 91.6L488.6 89.9L502.9 103.6L514.7 103.7L529.4 88.6L497.9 80.4L452.7 49.7L427.5 45.5L390.7 67.1L377.3 64.9L363.3 75.9L362.7 104.6L366.8 136.5L371.6 140.9L370.9 173.3L350.3 178.5Z" },
  "Kebbi": { x: 117, y: 151.1, d: "M119.1 54.3L117.3 75.9L104.6 96.9L81.2 113.7L80.5 181.3L67.7 188.5L65.6 218.7L86.1 237.8L89.3 252L108 243.8L127.4 243.5L140.4 255.3L168.5 254.9L166.2 273.6L151.1 284.4L149.5 303.1L162.5 312.3L187.6 305.5L186.4 292.5L175 276.5L200.5 265.3L195.4 240.8L170.8 232.7L168 220.1L188.6 213.9L193.4 223.9L211.5 226.7L224.5 242L238.5 249.6L258.9 238.2L276.9 233.5L286.9 220.2L276.3 206L261.1 207.6L257.2 187.3L233.6 189.7L211.9 181.2L187.1 183.3L143.6 193.2L154.4 177.9L157.7 157.2L154.6 136.4L161.1 123.8L175.6 119.3L169.7 103.4L175.9 90.9L160.6 69.6L133.6 53.4Z" },
  "Kogi": { x: 308.2, y: 505.9, d: "M344.6 459.2L332.6 479.7L313.3 459.9L308.8 444.7L292.9 436.1L278.9 464.6L245.7 458.7L235.8 452.5L218.9 468.9L233.6 488.2L245.7 511.8L256.6 518.7L268.8 518.4L275.9 536.9L328.8 556.6L335.3 569.8L326.5 596L330.8 618.1L343 616.2L347.4 601.8L365.8 597.8L395.1 572.7L403.3 578.5L424.1 563.7L425.8 547.6L415.5 496.3L380.2 496.2L355.1 504.4L359.2 483.5L357.4 460.3Z" },
  "Kwara": { x: 170, y: 441.4, d: "M156.1 492.9L184.8 490.3L196.8 494.2L219.8 496.7L233.6 488.2L218.9 468.9L235.8 452.5L245.7 458.7L278.9 464.6L292.9 436.1L258.5 435.3L237.1 419.5L209.5 410.7L191.8 396.2L176.6 402.6L137.8 364.2L121.3 341.2L110.4 341.6L97.2 325.3L82.2 316.3L68.9 342.7L36.9 376.6L33 406L7.9 408.9L4.7 449.3L18.4 446.2L38.7 429.7L44.9 431.9L82.8 413.9L94 398.3L109.6 410.7L135.4 418.5L124.8 429.1L126 440.4L141.3 472Z" },
  "Lagos": { x: 75.3, y: 619.6, d: "M0.4 626.3L0 633.3L99.9 628.4L138.6 633.9L113.1 613.3L116.2 607.9L47.8 606.3L39.7 621.7Z" },
  "Nasarawa": { x: 457.2, y: 452.8, d: "M357.4 460.3L359.2 483.5L355.1 504.4L380.2 496.2L415.5 496.3L431.4 498.7L473.6 516.8L473.5 493.6L484.6 484.3L507.7 491.2L531.2 491.3L540.9 505.2L560.7 492.3L556.3 469L577.5 466.3L555.7 457L534.5 457.8L517 436.1L532 418.2L509.1 411L497.4 396.2L487 413.3L474.8 398.9L419.5 386L408.2 402.8L408.4 427.5L389.5 456.6Z" },
  "Niger": { x: 241.1, y: 336.3, d: "M390.6 385.4L375.8 375L384.5 360.9L382.2 328.2L355 325.5L349.4 316.8L363.3 302.8L342.6 275.3L320.6 283.6L309.1 281.1L290 297.4L283.8 270.4L285.8 258.3L297.8 248L276.9 233.5L258.9 238.2L238.5 249.6L224.5 242L211.5 226.7L193.4 223.9L188.6 213.9L168 220.1L170.8 232.7L195.4 240.8L200.5 265.3L175 276.5L186.4 292.5L187.6 305.5L162.5 312.3L149.5 303.1L151.1 284.4L166.2 273.6L168.5 254.9L140.4 255.3L127.4 243.5L108 243.8L89.3 252L95.9 272L91.3 295.4L78.3 294.8L73.6 306.3L82.2 316.3L97.2 325.3L110.4 341.6L121.3 341.2L137.8 364.2L176.6 402.6L191.8 396.2L209.5 410.7L237.1 419.5L258.5 435.3L292.9 436.1L308.8 444.7L313.3 459.9L332.6 479.7L344.6 459.2L340.6 448.9L341.3 390.9L360.3 391L377.4 404.1Z" },
  "Ogun": { x: 40.9, y: 579.9, d: "M148.9 637.4L157.7 620.2L140.9 612.1L154.2 594.4L159.4 578.6L139.9 581.6L115.9 570L91.4 569.5L84.1 543.8L62.3 539.9L50.7 554.9L38 549.5L15.5 516.8L1.1 509.9L4.2 573.3L0.3 582.1L6.7 606.6L0.4 626.3L39.7 621.7L47.8 606.3L116.2 607.9L113.1 613.3L138.6 633.9Z" },
  "Ondo": { x: 192.2, y: 581.1, d: "M148.9 637.4L190.1 674L203.3 650.5L193.3 640.2L204.8 623.1L203.8 603.6L214.8 590.5L236.9 590.8L240.2 605.9L255.3 599.2L260.1 575.2L275.9 536.9L268.8 518.4L256.6 518.7L243.7 534L234.2 554.7L218.8 544.3L192.4 546.6L171.6 551L170.9 562.5L159.4 578.6L154.2 594.4L140.9 612.1L157.7 620.2Z" },
  "Osun": { x: 151.9, y: 534.1, d: "M159.4 578.6L170.9 562.5L171.6 551L192.4 546.6L180.7 529.1L184.6 510.1L196.8 494.2L184.8 490.3L156.1 492.9L138.6 507.3L114.9 512.2L121.4 533.6L115.9 570L139.9 581.6Z" },
  "Oyo": { x: 74.8, y: 483.2, d: "M115.9 570L121.4 533.6L114.9 512.2L138.6 507.3L156.1 492.9L141.3 472L126 440.4L124.8 429.1L135.4 418.5L109.6 410.7L94 398.3L82.8 413.9L44.9 431.9L38.7 429.7L18.4 446.2L4.7 449.3L0.8 469.1L4.5 480.2L1.1 509.9L15.5 516.8L38 549.5L50.7 554.9L62.3 539.9L84.1 543.8L91.4 569.5Z" },
  "Plateau": { x: 572.3, y: 414.3, d: "M577.5 466.3L589.2 466.7L613.8 447.9L645.1 418L659.3 415.6L662.6 403.6L654.6 373L631.2 355.9L615.2 352.2L607.9 361.2L573.5 373.9L561.5 373.6L544.1 356.1L543.9 328.1L524.1 330.6L520.6 300.2L510.8 297.5L498.6 317.2L499.3 329.1L488.8 364.8L497.4 396.2L509.1 411L532 418.2L517 436.1L534.5 457.8L555.7 457Z" },
  "Rivers": { x: 347.5, y: 758.3, d: "M400.4 762.2L372 757.6L381.1 730L351 729.7L338.6 721L331.4 690.5L325.8 690.7L316.1 716.4L321.7 732.1L308.8 759.2L322.3 786.1L321.4 804.1L377 799.5L399.7 793.8L403.7 772.9Z" },
  "Sokoto": { x: 210.2, y: 66.3, d: "M119.1 54.3L133.6 53.4L160.6 69.6L175.9 90.9L169.7 103.4L175.6 119.3L161.1 123.8L154.6 136.4L157.7 157.2L154.4 177.9L143.6 193.2L187.1 183.3L180.9 166.2L181.6 141L218.1 130.3L254.7 133L253.3 90.3L278.4 93.9L279.4 72.9L302.9 60.3L319 65.2L341.7 64.3L335 49L316.9 27.1L300.3 17.7L288.5 20.6L236.3 0L209.1 12.8L167.7 10.9L141.5 19.8L119.1 35.7Z" },
  "Taraba": { x: 661.6, y: 497.3, d: "M575.9 622.9L585.2 621.1L599 599.9L623.3 579.4L632 591.6L652.3 591.3L661.2 576.7L679.8 584.6L694.6 599.7L702.7 627.6L727.4 624.2L736.2 613.9L746.2 585.8L766.7 570.1L756.8 557.4L764.2 548.5L757.5 526.7L733.9 514.3L721.5 495.9L738.6 476.9L747.1 460.4L758.1 454.4L765.7 418.1L752 407.4L747.1 388L728.8 367.4L702.5 369.5L690.4 361.9L674.1 376L654.6 373L662.6 403.6L659.3 415.6L645.1 418L613.8 447.9L589.2 466.7L577.5 466.3L556.3 469L560.7 492.3L540.9 505.2L579.7 514.3L599.9 538.7L594.8 566.8L579.9 589.9Z" },
  "Yobe": { x: 733.8, y: 133.3, d: "M812.3 69.3L786.2 65.8L761.4 52.3L730.7 43.4L663.3 43.6L623.9 52.6L606.3 62.3L581.3 89.7L597.6 90.9L608.5 79.3L628.2 74.3L634.9 87.4L659.5 100.6L659.4 116.2L672.1 120.1L678.2 151.2L677.7 170.2L685.1 175.2L687.9 198.3L685.5 217.2L691.4 230.1L700.6 226.1L721.5 231.3L737.3 250.7L741.7 279.5L757 270L759.7 250.4L787 242L785.9 223.2L805.2 204.7L796.9 176.7L796.3 152.9L800.4 124.5L818 104.1L809.4 82.7Z" },
  "Zamfara": { x: 299.8, y: 153, d: "M187.1 183.3L211.9 181.2L233.6 189.7L257.2 187.3L261.1 207.6L276.3 206L286.9 220.2L276.9 233.5L297.8 248L332.5 239.7L334.2 225L349.8 212.7L350.3 178.5L370.9 173.3L371.6 140.9L366.8 136.5L362.7 104.6L363.3 75.9L341.7 64.3L319 65.2L302.9 60.3L279.4 72.9L278.4 93.9L253.3 90.3L254.7 133L218.1 130.3L181.6 141L180.9 166.2Z" },
} as const;

export type NigeriaMapState = keyof typeof NIGERIA_STATE_PATHS;
