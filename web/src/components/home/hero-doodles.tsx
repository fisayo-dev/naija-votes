import { cn } from "@/lib/utils";

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("absolute", className)}>
      <path d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Hand-drawn bits around the copy: orbit rings the portraits sit on, sparkles,
 * a ballot tick and an arrow nudging towards the vote button. Decorative only.
 */
export function HeroDoodles() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* Orbits: slow-moving dashes, centred on the headline. */}
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        className="absolute inset-x-[4%] top-[8%] hidden h-[84%] w-[92%] text-foreground/12 sm:block"
      >
        <ellipse cx="500" cy="300" rx="470" ry="270" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 10" vectorEffect="non-scaling-stroke" className="motion-safe:[animation:orbit-dash_40s_linear_infinite]" />
        <ellipse cx="500" cy="300" rx="350" ry="200" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="1 7" vectorEffect="non-scaling-stroke" className="motion-safe:[animation:orbit-dash_60s_linear_infinite_reverse]" />
      </svg>

      <Sparkle className="left-[30%] top-[30%] hidden size-5 text-primary lg:block" />
      <Sparkle className="right-[29%] top-[36%] hidden size-3 text-foreground/40 lg:block" />
      <Sparkle className="left-[37%] bottom-[16%] size-3 text-primary/70 sm:size-4" />
      <Sparkle className="right-[10%] top-[44%] size-3.5 text-primary sm:hidden" />

      {/* Ballot tick: a box with a scribbled check, upper right of the headline. */}
      <svg viewBox="0 0 48 48" className="absolute right-[33%] top-[22%] hidden size-10 -rotate-6 text-primary lg:block">
        <rect x="6" y="10" width="30" height="30" rx="9" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="2" />
        <path d="M13 25l7 7L43 6" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      {/* Curly arrow pointing at the primary button. */}
      <svg viewBox="0 0 120 80" className="absolute bottom-[19%] left-[22%] hidden w-28 text-muted-foreground/70 lg:block">
        <path d="M6 14c14-8 34-6 38 8 4 13-14 18-16 7-2-12 22-16 40-4 13 9 22 24 26 40" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        <path d="M86 52l8 14 10-12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
