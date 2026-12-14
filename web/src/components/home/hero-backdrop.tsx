import { STATE_SHAPES, type StateShapeName } from "@/configs/state-shapes";
import { cn } from "@/lib/utils";

/** Where each state outline sits. Smaller screens keep only the ones marked `sm`/`lg`. */
const PLACES: { name: StateShapeName; className: string }[] = [
  { name: "Oyo", className: "-left-8 top-[18%] w-40 sm:w-56" },
  { name: "Kano", className: "left-[14%] -top-4 hidden w-44 sm:block lg:w-52" },
  { name: "Borno", className: "-right-10 top-[2%] w-44 sm:w-64" },
  { name: "Lagos", className: "left-[6%] top-[66%] hidden w-36 sm:block lg:w-44" },
  { name: "FCT", className: "right-[22%] top-[38%] hidden w-28 lg:block" },
  { name: "Rivers", className: "left-[28%] bottom-[-3rem] w-36 sm:w-48" },
  { name: "Enugu", className: "-right-4 bottom-[8%] w-32 sm:w-44" },
  { name: "Sokoto", className: "left-[44%] -top-16 hidden w-48 lg:block" },
];

/** Faint, dot-filled outlines of a few states behind the hero; fades out around the copy. */
export function HeroBackdrop({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden text-foreground/[0.11] dark:text-foreground/[0.08]",
        "[mask-image:radial-gradient(ellipse_62%_58%_at_50%_45%,transparent_30%,#000_85%)]",
        className,
      )}
    >
      {PLACES.map(({ name, className: place }) => {
        const s = STATE_SHAPES[name];
        const id = `state-dots-${name.replace(/\s/g, "")}`;
        return (
          <svg key={name} viewBox={`-2 -2 ${s.w + 4} ${s.h + 4}`} className={cn("absolute h-auto", place)}>
            <defs>
              <pattern id={id} width="3" height="3" patternUnits="userSpaceOnUse">
                <circle cx="1.5" cy="1.5" r="0.45" fill="currentColor" />
              </pattern>
            </defs>
            <path d={s.d} fill={`url(#${id})`} stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        );
      })}
    </div>
  );
}
