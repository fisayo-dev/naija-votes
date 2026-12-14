"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

/**
 * Line-by-line reveal, once on load. `accent` colours that word green wherever it
 * appears, and a hand-drawn stroke is then scribbled under it.
 */
export function HeroHeadline({ lines, accent }: { lines: string[]; accent?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-line]", { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: 0.08 });
        gsap.from("[data-scribble]", { strokeDashoffset: 1, duration: 0.9, ease: "power2.inOut", delay: 0.7 });
      });
    },
    { scope: ref },
  );
  return (
    <h1 ref={ref} className="text-[clamp(2.5rem,7vw,5.25rem)] font-extralight leading-[0.95] tracking-[-0.045em]">
      {lines.map((line) => (
        <span key={line} className="block overflow-hidden pb-[0.08em]">
          <span data-line className="block">
            {accent && line.includes(accent) ? (
              <>
                {line.slice(0, line.indexOf(accent))}
                <span className="relative inline-block text-primary">
                  {accent}
                  <svg
                    aria-hidden
                    viewBox="0 0 300 24"
                    preserveAspectRatio="none"
                    className="absolute -bottom-[0.02em] left-[-4%] h-[0.16em] w-[104%] overflow-visible"
                  >
                    <path
                      data-scribble
                      pathLength={1}
                      d="M4 16C60 6 120 4 180 8s96 8 112 4M40 21c50-6 120-8 210-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </span>
                {line.slice(line.indexOf(accent) + accent.length)}
              </>
            ) : (
              line
            )}
          </span>
        </span>
      ))}
    </h1>
  );
}
