import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight, Check } from "@/components/ui/icons";
import { Step } from "@/components/vote/step";
import { VerifyButton } from "@/components/vote/verify-button";
import { requireUser } from "@/lib/session";
import { getElection, getElectionSummary, governorshipForState } from "@/services/elections";

export const metadata: Metadata = { title: "Vote", robots: { index: false } };

async function VoteSteps() {
  const { user } = await requireUser("/vote");
  const races = [getElectionSummary("presidential-2027")];
  const gov = user.state ? governorshipForState(user.state) : null;
  if (gov) races.push(getElectionSummary(gov.id));

  return (
    <ol className="mt-12">
      <Step n={1} title="Create your account" done />
      <Step n={2} title="Scan your voter's card" done={user.verified} active={!user.verified}>
        {user.verified ? (
          <p className="text-muted-foreground">Verified{user.state ? ` · ${user.state} State` : ""}</p>
        ) : (
          <div className="space-y-5">
            <p className="max-w-md leading-relaxed text-muted-foreground">
              You&apos;ll take a photo of your voter&apos;s card or NIN slip, then a quick selfie. It takes about a minute.
            </p>
            <VerifyButton />
          </div>
        )}
      </Step>
      <Step n={3} title="Cast your votes" active={user.verified}>
        {user.verified && (
          <div className="space-y-3">
            {user.state && !gov && (
              <p className="max-w-md text-sm text-muted-foreground">
                {user.state} doesn&apos;t elect a governor in the 2027 general election, so you&apos;ll only see the presidential ballot.
              </p>
            )}
            <ul className="grid gap-2 sm:max-w-md">
              {races.filter(Boolean).map((r) => {
                const voted = user.votedIn.includes(r!.id);
                const pick = getElection(r!.id)?.candidates.find((c) => c.id === user.votes?.[r!.id]);
                return (
                  <li key={r!.id}>
                    <Link
                      href={voted ? `/elections/${r!.id}` : `/vote/${r!.id}`}
                      className="group flex items-center justify-between rounded-full border px-6 py-4 transition-colors hover:border-primary/50 hover:bg-accent/50"
                    >
                      <span className="min-w-0">
                        <span className="block font-medium">{r!.title}</span>
                        {pick && <span className="block truncate text-sm text-muted-foreground">You voted for {pick.candidate.name}</span>}
                      </span>
                      {voted ? (
                        <span className="flex items-center gap-1.5 text-sm text-primary">
                          <Check className="size-4" strokeWidth={3} /> Voted
                        </span>
                      ) : (
                        <ArrowUpRight className="size-5 text-muted-foreground transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      )}
                    </Link>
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
