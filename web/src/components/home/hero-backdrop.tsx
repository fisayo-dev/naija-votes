import type { CSSProperties } from "react";
import { NIGERIA_MAP, NIGERIA_STATE_PATHS, type NigeriaMapState } from "@/configs/nigeria-map";
import { cn } from "@/lib/utils";

const STATES = Object.entries(NIGERIA_STATE_PATHS) as [NigeriaMapState, (typeof NIGERIA_STATE_PATHS)[NigeriaMapState]][];

/**
 * States that take turns lighting up, one every `STEP` seconds. Kept to the edges of the map so the
 * highlight and its label stay clear of the headline. The `state-spotlight` keyframes in globals.css
 * are timed for exactly this many states.
 */
const SPOTLIGHT: NigeriaMapState[] = ["Lagos", "Kano", "Borno", "Rivers", "Sokoto", "Cross River", "Oyo", "Adamawa"];
const STEP = 3;

/**
 * The map of Nigeria behind the hero: every state drawn in faint dots with its border, the country
 * outline a little stronger, and a few states taking turns to light up in green with their name, so
 * people can place states they only know by name. Fades back around the copy.
 */
export function HeroBackdrop({ className }: { className?: string }) {
  const { w, h, outline } = NIGERIA_MAP;
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden",
        "[mask-image:radial-gradient(ellipse_50%_46%_at_50%_47%,rgba(0,0,0,0.3)_35%,#000_95%)]",
        className,
      )}
    >
      <div
        className="relative w-[118%] shrink-0 animate-in fade-in duration-1000 sm:h-[94%] sm:w-auto"
        style={{ aspectRatio: `${w + 8} / ${h + 8}` }}
      >
        <svg viewBox={`-4 -4 ${w + 8} ${h + 8}`} className="absolute inset-0 size-full overflow-visible">
          <defs>
            <pattern id="ng-map-dots" width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="3.5" cy="3.5" r="1.05" fill="currentColor" />
            </pattern>
          </defs>

          <g className="text-foreground/[0.13] dark:text-foreground/[0.1]">
            {STATES.map(([name, s]) => (
              <path key={name} d={s.d} fill="url(#ng-map-dots)" stroke="currentColor" strokeOpacity="0.8" strokeWidth="1" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={outline} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>

          <g className="text-primary">
            {SPOTLIGHT.map((name, i) => (
              <path
                key={name}
                d={NIGERIA_STATE_PATHS[name].d}
                fill="currentColor"
                fillOpacity="0.16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                className="opacity-0 motion-safe:[animation:state-spotlight_var(--cycle)_ease-in-out_infinite_both] motion-reduce:opacity-100"
                style={{ "--cycle": `${SPOTLIGHT.length * STEP}s`, animationDelay: `${i * STEP}s` } as CSSProperties}
              />
            ))}
          </g>
        </svg>

        {SPOTLIGHT.map((name, i) => {
          const { x, y } = NIGERIA_STATE_PATHS[name];
          return (
            <span
              key={name}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary",
                "opacity-0 motion-safe:[animation:state-spotlight_var(--cycle)_ease-in-out_infinite_both] motion-reduce:opacity-100",
              )}
              style={{ left: `${((x + 4) / (w + 8)) * 100}%`, top: `${((y + 4) / (h + 8)) * 100}%`, "--cycle": `${SPOTLIGHT.length * STEP}s`, animationDelay: `${i * STEP}s` } as CSSProperties}
            >
              {name}
            </span>
          );
        })}
      </div>
    </div>
  );
}
