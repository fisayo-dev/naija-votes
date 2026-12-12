import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Ballot } from "@/components/vote/ballot";
import { VerifyButton } from "@/components/vote/verify-button";
import { requireUser } from "@/lib/session";
import { electionTitle, getElection, getParties, governorshipForState, listCandidates } from "@/services/elections";

export const metadata: Metadata = { title: "Ballot", robots: { index: false } };

export function generateStaticParams() {
  return [{ electionId: "presidential-2027" }];
}

async function BallotGate({ params }: { params: PageProps<"/vote/[electionId]">["params"] }) {
  const { electionId } = await params;
  const election = getElection(electionId);
  const firstPage = listCandidates(electionId);
  if (!election || !firstPage) notFound();

  const { user } = await requireUser(`/vote/${electionId}`);
  if (user.votedIn.includes(electionId)) redirect(`/elections/${electionId}`);

  const title = <h1 className="text-5xl font-extralight leading-[0.98] tracking-[-0.04em] sm:text-6xl">{electionTitle(election)}</h1>;

  // Stay on this race's page and say why the ballot is locked, rather than bouncing to /vote.
  if (!user.verified) {
    return (
      <>
        {title}
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
          Scan your voter&apos;s card first. It takes about a minute, then you can come back and vote in this race.
        </p>
        <div className="mt-10">
          <VerifyButton />
        </div>
      </>
    );
  }

  if (election.type === "governorship" && election.state !== user.state) {
    const home = user.state ? governorshipForState(user.state) : null;
    return (
      <>
        {title}
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
          Only voters registered in {election.state} can vote in this race.
          {user.state ? ` Your card is registered in ${user.state} State.` : ""}
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          {home && (
            <Button asChild size="lg">
              <Link href={`/vote/${home.id}`}>Vote for {user.state} governor</Link>
            </Button>
          )}
          <Button asChild size="lg" variant="outline">
            <Link href={`/elections/${electionId}`}>See live results</Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      {title}
      <p className="mt-4 text-muted-foreground">Mark one candidate.</p>
      <div className="mt-10">
        <Ballot electionId={electionId} initial={firstPage} parties={getParties()} />
      </div>
    </>
  );
}

export default function BallotPage(props: PageProps<"/vote/[electionId]">) {
  return (
    <section className="container-page max-w-3xl py-14 sm:py-20">
      <Suspense fallback={<div className="h-[60vh] rounded-[2rem] bg-muted/50" />}>
        <BallotGate params={props.params} />
      </Suspense>
    </section>
  );
}
