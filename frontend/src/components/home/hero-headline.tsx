"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

/** Line-by-line reveal, once on load. `accent` colours that word green wherever it appears. */
export function HeroHeadline({ lines, accent }: { lines: string[]; accent?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-line]", { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: 0.08 });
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
                <span className="text-primary">{accent}</span>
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
