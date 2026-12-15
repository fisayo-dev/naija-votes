import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { VotedRaceRow } from "@/components/elections/voted-race-row";
import { ArrowRight } from "@/components/ui/icons";
import { Step } from "@/components/vote/step";
import { VerifyButton } from "@/components/vote/verify-button";
import { requireUser } from "@/lib/session";
import { electionTitle, getElection, governorshipForState, votedPick } from "@/services/elections";

export const metadata: Metadata = { title: "Vote", robots: { index: false } };

async function VoteSteps() {
  const { user } = await requireUser("/vote");
  const gov = user.state ? governorshipForState(user.state) : null;
  const races = [getElection("presidential-2027"), gov]
    .filter((e) => e !== null)
    .map((e) => ({ id: e.id, title: electionTitle(e) }));

  return (
    <ol className="mt-12">
      <Step n={1} title="Create your account" done />
      <Step n={2} title="Do a test verification" done={user.verified} active={!user.verified}>
        {!user.verified && (
          <div className="space-y-5">
            <p className="max-w-md leading-relaxed text-muted-foreground">
              This is a test run, not a real check of your voter&apos;s card. Didit runs it in sandbox mode and nothing is matched against INEC records. It takes about a minute.
            </p>
            <VerifyButton />
          </div>
        )}
      </Step>
      <Step n={3} title="Cast your votes" done={user.votedIn.length > 0} active={user.verified}>
        {user.verified && (
          <div className="space-y-3">
            {user.state && !gov && (
              <p className="max-w-md text-sm text-muted-foreground">
                {user.state} doesn&apos;t elect a governor in the 2027 general election, so you&apos;ll only see the presidential ballot.
              </p>
            )}
            <ul className="grid gap-3">
              {races.map((r) => {
                const vote = votedPick(r.id, user.votes?.[r.id]);
                return (
                  <li key={r.id}>
                    {vote ? (
                      <VotedRaceRow vote={vote} />
                    ) : (
                      <Link
                        href={`/vote/${r.id}`}
                        className="group flex min-h-20 items-center gap-4 rounded-full border bg-card py-2.5 pl-7 pr-3 transition-colors hover:border-primary/50 sm:pr-4"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">{r.title} · 2027</span>
                          <span className="mt-0.5 block text-[17px] font-medium tracking-tight">Cast your vote</span>
                        </span>
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
                          <ArrowRight className="size-[18px]" />
                        </span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Step>
    </ol>
  );
}

export default function VotePage() {
  return (
    <section className="container-page max-w-3xl py-14 sm:py-20">
      <h1 className="text-5xl font-extralight tracking-[-0.04em] sm:text-6xl">Your ballot</h1>
      <Suspense fallback={<div className="mt-12 h-80 rounded-[2rem] bg-muted/50" />}>
        <VoteSteps />
      </Suspense>
    </section>
  );
}
