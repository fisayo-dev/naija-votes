import { cn } from "@/lib/utils";

/** One green per place, deepest for first (light edge, body, dark edge, strap, numeral). */
const MEDALS = {
  1: { light: "#5fd894", body: "#16934f", dark: "#0a5c30", strap: "#0c6a38", text: "#ffffff" },
  2: { light: "#9be6b9", body: "#3fb673", dark: "#1f7a48", strap: "#23854f", text: "#ffffff" },
  3: { light: "#e1f8ea", body: "#8ad4a8", dark: "#4f9a6f", strap: "#56a57a", text: "#0f3d24" },
} as const;

/** Ribboned medal for the top three places, with the rank on its face. */
export function RankMedal({ rank, className }: { rank: 1 | 2 | 3; className?: string }) {
  const m = MEDALS[rank];
  const id = `medal-${rank}`;
  return (
    <svg viewBox="0 0 40 50" className={cn("h-auto w-9 sm:w-10", className)} role="img" aria-label={`Rank ${rank}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={m.light} />
          <stop offset="0.55" stopColor={m.body} />
          <stop offset="1" stopColor={m.dark} />
        </linearGradient>
      </defs>
      {/* Straps, crossing into the disc. */}
      <path d="M7 0h10l7 21H14Z" fill={m.strap} />
      <path d="M33 0H23l-7 21h10Z" fill={m.body} />
      <path d="M17 0h6l-3 9Z" fill="#ffffff" fillOpacity="0.85" />
      {/* Disc with an inner rim. */}
      <circle cx="20" cy="33" r="15.5" fill={`url(#${id})`} />
      <circle cx="20" cy="33" r="11.5" fill="none" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.25" />
      <text
        x="20"
        y="33"
        textAnchor="middle"
        dominantBaseline="central"
        fill={m.text}
        fontSize="14"
        fontWeight="700"
        fontFamily="inherit"
      >
        {rank}
      </text>
    </svg>
  );
}
