import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { FingerprintButton } from "@/components/vote/fingerprint-button";
import { HeroHeadline } from "@/components/home/hero-headline";
import { HeroBackdrop } from "@/components/home/hero-backdrop";
import { HeroDoodles } from "@/components/home/hero-doodles";
import { HeroLeaders } from "@/components/home/hero-leaders";
import { NigeriaFlag } from "@/components/home/nigeria-flag";
import { CandidateResults } from "@/components/elections/candidate-results";
import { getParties, listCandidates } from "@/services/elections";

const PRESIDENTIAL = "presidential-2027";

export function Hero() {
  const firstPage = listCandidates(PRESIDENTIAL);

  return (
    <section>
      <div className="relative isolate">
        <HeroBackdrop />
        <div className="container-page relative">
          <HeroDoodles />
          <HeroLeaders />
          <div className="relative flex min-h-[38rem] flex-col items-center justify-center pb-28 pt-28 text-center sm:min-h-[46rem] sm:pb-24 sm:pt-24">
            <NigeriaFlag className="mb-10 h-16 w-24 animate-in fade-in slide-in-from-bottom-3 duration-700 ease-out sm:h-[4.5rem] sm:w-28" />
            <HeroHeadline lines={["Vote in 2027", "before 2027."]} accent="2027." />
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
              Scan your voter&apos;s card, pick your president and governor, and watch the count move live.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <FingerprintButton href="/vote">Cast your vote</FingerprintButton>
              <Button asChild size="lg" variant="outline" className="h-14 bg-background px-7 text-base">
                <Link href="/elections">See the ballots</Link>
              </Button>
            </div>
          </div>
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
