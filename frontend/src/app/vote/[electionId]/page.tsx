import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Ballot } from "@/components/vote/ballot";
import { requireUser } from "@/lib/session";
import { electionTitle, getElection, getParties, listCandidates } from "@/services/elections";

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
  if (!user.verified) redirect("/vote");
  if (user.votedIn.includes(electionId)) redirect(`/elections/${electionId}`);
  if (election.type === "governorship" && election.state !== user.state) redirect("/vote");

  return (
    <>
      <h1 className="text-5xl font-extralight leading-[0.98] tracking-[-0.04em] sm:text-6xl">{electionTitle(election)}</h1>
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
