import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { HeroHeadline } from "@/components/home/hero-headline";
import { CandidateResults } from "@/components/elections/candidate-results";
import { getParties, listCandidates } from "@/services/elections";

const PRESIDENTIAL = "presidential-2027";

export function Hero() {
  const firstPage = listCandidates(PRESIDENTIAL);

  return (
    <section className="relative isolate overflow-hidden">
      {/* Dotted field with a green glow underneath, faded at the edges. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px] text-foreground/20 [background-image:radial-gradient(currentColor_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_55%_60%_at_50%_35%,#000_30%,transparent_75%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[360px] -z-10 h-[320px] w-[min(900px,100%)] -translate-x-1/2 rounded-full bg-primary/20 blur-[110px]"
      />

      <div className="container-page flex flex-col items-center pb-14 pt-16 text-center sm:pb-20 sm:pt-24">
        <HeroHeadline lines={["Vote in 2027", "before 2027."]} accent="2027." />
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
          Scan your voter&apos;s card, pick your president and governor, and watch the count move live.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="group">
            <Link href="/vote">
              Cast your vote
              <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/elections">See the ballots</Link>
          </Button>
        </div>
      </div>

      {firstPage && (
        <div className="container-page pb-20 sm:pb-28">
          <div className="rounded-[2rem] border bg-card p-4 sm:p-6">
            <CandidateResults electionId={PRESIDENTIAL} initial={firstPage} parties={getParties()} title="Presidential race" />
            <div className="flex justify-center">
              <Button asChild variant="ghost" className="group">
                <Link href={`/elections/${PRESIDENTIAL}`}>
                  Full results
                  <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
