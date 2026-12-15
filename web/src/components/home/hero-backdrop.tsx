import type { CSSProperties } from "react";
import { NIGERIA_MAP, NIGERIA_STATE_PATHS, type NigeriaMapState } from "@/configs/nigeria-map";
import { cn } from "@/lib/utils";

const STATES = Object.entries(NIGERIA_STATE_PATHS) as [NigeriaMapState, (typeof NIGERIA_STATE_PATHS)[NigeriaMapState]][];

/**
 * States that take turns lighting up, one every `STEP` seconds. Kept to the edges of the map so the
 * highlight and its label stay clear of the headline. The `state-spotlight` keyframes in globals.css
 * are timed for exactly this many states.
 */
const SPOTLIGHT: NigeriaMapState[] = ["Lagos", "Borno", "Rivers", "Sokoto", "Cross River", "Adamawa", "Oyo", "Kebbi"];
const STEP = 3;
/** Map units to drop a label by, where the state's centre sits under a portrait. */
const LABEL_NUDGE: Partial<Record<NigeriaMapState, number>> = { Sokoto: 42 };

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
        "pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden [container-type:size]",
        className,
      )}
    >
      <div
        className="relative shrink-0 animate-in fade-in duration-1000"
        // As big as fits: nearly the full width on phones, nearly the full height on wide screens.
        style={{ aspectRatio: `${w + 8} / ${h + 8}`, width: `min(96cqw, ${((94 * (w + 8)) / (h + 8)).toFixed(2)}cqh)` }}
      >
        {/* The map fades back behind the copy; the labels below stay outside the fade so they read. */}
        <svg
          viewBox={`-4 -4 ${w + 8} ${h + 8}`}
          className="absolute inset-0 size-full overflow-visible [mask-image:radial-gradient(ellipse_46%_40%_at_50%_50%,rgba(0,0,0,0.35)_45%,#000_100%)]"
        >
          <defs>
            <pattern id="ng-map-dots" width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="3.5" cy="3.5" r="0.95" fill="currentColor" fillOpacity="0.55" />
            </pattern>
          </defs>

          <g className="text-foreground/[0.16] dark:text-foreground/[0.13]">
            {STATES.map(([name, s]) => (
              <path key={name} d={s.d} fill="url(#ng-map-dots)" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <path d={outline} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="text-foreground/25 dark:text-foreground/20" />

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
          const { x } = NIGERIA_STATE_PATHS[name];
          const y = NIGERIA_STATE_PATHS[name].y + (LABEL_NUDGE[name] ?? 0);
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
