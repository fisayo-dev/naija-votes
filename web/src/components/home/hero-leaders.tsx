import { Avatar } from "@/components/elections/avatar";
import { getElection } from "@/services/elections";
import { cn } from "@/lib/utils";

/**
 * Well-known faces on the 2027 presidential tickets, scattered around the hero.
 * `who` is a ticket id plus which half of it. Placement alternates parties so
 * nothing reads as a ranking or an endorsement.
 */
const SPOTS: { ticket: string; who: "candidate" | "runningMate"; size: number; className: string; delay: string }[] = [
  { ticket: "presidential-2027-apc", who: "candidate", size: 76, className: "left-[2%] top-[6%] size-14 sm:left-[7%] sm:top-[20%] sm:size-[76px]", delay: "0s" },
  { ticket: "presidential-2027-ndc", who: "candidate", size: 76, className: "right-[2%] top-[6%] size-14 sm:right-[7%] sm:top-[22%] sm:size-[76px]", delay: "-1.5s" },
  { ticket: "presidential-2027-adc", who: "candidate", size: 64, className: "bottom-[4%] left-[4%] size-12 sm:bottom-auto sm:left-[13%] sm:top-[60%] sm:size-16", delay: "-3s" },
  { ticket: "presidential-2027-ndc", who: "runningMate", size: 64, className: "bottom-[4%] right-[4%] size-12 sm:bottom-auto sm:right-[13%] sm:top-[62%] sm:size-16", delay: "-4.5s" },
  { ticket: "presidential-2027-aac", who: "candidate", size: 52, className: "hidden sm:block left-[25%] top-[5%] size-[52px]", delay: "-2s" },
  { ticket: "presidential-2027-apm", who: "candidate", size: 52, className: "hidden sm:block right-[25%] top-[4%] size-[52px]", delay: "-5s" },
  { ticket: "presidential-2027-apc", who: "runningMate", size: 48, className: "hidden lg:block left-[27%] bottom-[5%] size-12", delay: "-2.5s" },
  { ticket: "presidential-2027-adc", who: "runningMate", size: 48, className: "hidden lg:block right-[27%] bottom-[4%] size-12", delay: "-3.5s" },
];

export function HeroLeaders() {
  const election = getElection("presidential-2027");
  if (!election) return null;
  return (
    <ul aria-label="Some of the 2027 presidential tickets" className="pointer-events-none absolute inset-0">
      {SPOTS.map((s, i) => {
        const ticket = election.candidates.find((c) => c.id === s.ticket);
        const person = s.who === "candidate" ? ticket?.candidate : ticket?.runningMate;
        if (!person?.photo) return null;
        return (
          <li
            key={`${s.ticket}-${s.who}`}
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
