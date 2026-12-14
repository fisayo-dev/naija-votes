import { Avatar } from "@/components/elections/avatar";
import { featuredFaces } from "@/services/elections";
import { cn } from "@/lib/utils";

/** Where each featured face sits (same order as `featuredFaces`): size in px, position per breakpoint, drift phase. */
const SPOTS: { size: number; className: string; delay: string }[] = [
  { size: 76, className: "left-[2%] top-[6%] size-14 sm:left-[7%] sm:top-[20%] sm:size-[76px]", delay: "0s" },
  { size: 76, className: "right-[2%] top-[6%] size-14 sm:right-[7%] sm:top-[22%] sm:size-[76px]", delay: "-1.5s" },
  { size: 64, className: "bottom-[4%] left-[4%] size-12 sm:bottom-auto sm:left-[13%] sm:top-[60%] sm:size-16", delay: "-3s" },
  { size: 64, className: "bottom-[4%] right-[4%] size-12 sm:bottom-auto sm:right-[13%] sm:top-[62%] sm:size-16", delay: "-4.5s" },
  { size: 52, className: "hidden sm:block left-[25%] top-[5%] size-[52px]", delay: "-2s" },
  { size: 52, className: "hidden sm:block right-[25%] top-[4%] size-[52px]", delay: "-5s" },
  { size: 48, className: "hidden lg:block left-[27%] bottom-[5%] size-12", delay: "-2.5s" },
  { size: 48, className: "hidden lg:block right-[27%] bottom-[4%] size-12", delay: "-3.5s" },
];

/** Well-known faces on the 2027 presidential tickets, scattered around the hero. */
export function HeroLeaders() {
  const faces = featuredFaces("presidential-2027");
  return (
    <ul aria-label="Some of the 2027 presidential tickets" className="pointer-events-none absolute inset-0">
      {faces.map((person, i) => {
        const s = SPOTS[i]!;
        return (
          <li
            key={person.name}
            className={cn("absolute animate-in fade-in zoom-in-50 [animation-fill-mode:backwards] duration-700 ease-out", s.className)}
            style={{ animationDelay: `${0.5 + i * 0.08}s` }}
          >
            <div className="animate-drift size-full" style={{ animationDelay: s.delay }}>
              <div className="size-full rounded-full border border-primary/40 p-[3px]">
                <Avatar name={person.name} src={person.photo} size={s.size} className="size-full!" />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
