import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { CandidateAvatar } from "@/components/elections/avatar";
import { FingerprintButton } from "@/components/vote/fingerprint-button";
import { allCandidateParams, electionTitle, getCandidate, getElection, getParty, sharePath } from "@/services/elections";
import { siteConfig } from "@/configs/site";

export function generateStaticParams() {
  return allCandidateParams();
}

type Props = PageProps<"/share/[electionId]/[candidateId]">;

async function load(params: Props["params"]) {
  const { electionId, candidateId } = await params;
  const election = getElection(electionId);
  const candidate = getCandidate(electionId, candidateId);
  return election && candidate ? { election, candidate } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await load(params);
  if (!found) return {};
  const { election, candidate } = found;
  const path = sharePath(election.id, candidate.id);
  const title = `I voted for ${candidate.candidate.name}`;
  const description = `${electionTitle(election)} 2027 on ${siteConfig.name}. Verify with your voter's card and cast yours.`;
  const image = { url: `${path}/card`, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, url: path, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function SharePage({ params }: Props) {
  return (
    <section className="container-page flex max-w-3xl flex-col items-center py-16 text-center sm:py-24">
      <Suspense fallback={<div aria-hidden className="size-32 rounded-full bg-muted/50" />}>
        <ShareBody params={params} />
      </Suspense>
      <p className="mt-10 text-xs text-muted-foreground">A simulation. Not affiliated with INEC.</p>
    </section>
  );
}

/** Reads the route params, so it renders inside Suspense and the shell stays shared across links. */
async function ShareBody({ params }: { params: Props["params"] }) {
  const found = await load(params);
  if (!found) notFound();
  const { election, candidate } = found;
  const party = getParty(candidate.party);

  return (
    <>
      <CandidateAvatar name={candidate.candidate.name} photo={candidate.candidate.photo} party={party.code} partyLogo={party.logo} size={128} priority />
      <p className="mt-8 text-sm uppercase tracking-[0.18em] text-muted-foreground">{electionTitle(election)} · 2027</p>
      <h1 className="mt-4 text-5xl font-extralight leading-[1.02] tracking-[-0.04em] sm:text-6xl">
        <span className="block text-muted-foreground">I voted for</span>
        {candidate.candidate.name}
      </h1>
      <p className="mt-4 text-lg text-primary">{party.name}</p>
      <div className="mt-12 flex flex-wrap justify-center gap-3">
        <FingerprintButton href={`/vote/${election.id}`}>Cast your vote</FingerprintButton>
        <Button asChild size="lg" variant="outline" className="h-14 px-7 text-base">
          <Link href={`/elections/${election.id}`}>See live results</Link>
        </Button>
      </div>
    </>
  );
}
