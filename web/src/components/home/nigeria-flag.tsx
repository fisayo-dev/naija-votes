import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

const SLICES = 28;
const GREEN = "#008751";
const BANDS = `linear-gradient(90deg, ${GREEN} 0 33.34%, #fff 33.34% 66.66%, ${GREEN} 66.66%)`;

/**
 * The Nigerian flag on a pole, waving. The cloth is cut into vertical slices that
 * bob out of phase, with the ripple growing towards the free edge; a moving shade
 * on each slice reads as folds. Pure CSS (keyframes in globals.css).
 */
export function NigeriaFlag({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex items-start", className)} role="img" aria-label="Flag of Nigeria">
      {/* Pole with a round finial. */}
      <div aria-hidden className="relative mr-px flex h-[170%] w-1.5 shrink-0 flex-col items-center">
        <span className="-mt-2 size-3 shrink-0 rounded-full bg-foreground/70" />
        <span className="w-full flex-1 rounded-full bg-gradient-to-b from-foreground/60 to-foreground/0" />
      </div>
      <div aria-hidden className="flex h-full flex-1">
        {Array.from({ length: SLICES }, (_, i) => {
          const t = i / (SLICES - 1);
          return (
            <span
              key={i}
              className="relative h-full flex-1 border-y border-black/10 last:border-r motion-safe:[animation:flag-wave_2.4s_ease-in-out_infinite]"
              style={
                {
                  "--amp": `${1 + t * 7}%`,
                  backgroundImage: BANDS,
                  backgroundSize: `${SLICES * 100}% 100%`,
                  backgroundPosition: `${t * 100}% 0`,
                  animationDelay: `${-i * 0.09}s`,
                } as CSSProperties
              }
            >
              <span
                className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/5 to-black/25 opacity-0 motion-safe:[animation:flag-shade_2.4s_ease-in-out_infinite]"
                style={{ animationDelay: `${-i * 0.09 - 0.6}s` }}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}
