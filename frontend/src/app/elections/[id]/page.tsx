import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CandidateResults } from "@/components/elections/candidate-results";
import { VotedToast } from "@/components/elections/voted-toast";
import { allElectionIds, getElection, getParties, listCandidates, electionTitle } from "@/services/elections";
import { siteConfig } from "@/configs/site";

export function generateStaticParams() {
  return allElectionIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/elections/[id]">): Promise<Metadata> {
  const { id } = await params;
  const election = getElection(id);
  if (!election) return {};
  const title = `${electionTitle(election)} 2027`;
  const names = election.candidates.slice(0, 4).map((c) => `${c.candidate.name} (${c.party})`);
  const description =
    election.type === "presidential"
      ? `Live mock poll for Nigeria's 2027 presidential election. ${election.candidates.length} tickets including ${names.join(", ")}. Verify with your voter's card and cast your vote.`
      : `Live mock poll for the 2027 ${election.state} State governorship election. ${election.candidates.length} candidates on INEC's final list. Verify and cast your vote.`;
  return {
    title,
    description,
    alternates: { canonical: `/elections/${id}` },
    openGraph: { title: `${title} · ${siteConfig.name}`, description, url: `/elections/${id}`, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ElectionPage({ params }: PageProps<"/elections/[id]">) {
  const { id } = await params;
  const election = getElection(id);
  const firstPage = listCandidates(id);
  if (!election || !firstPage) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${electionTitle(election)} 2027 (simulation)`,
    description: `Mock poll on NaijaVotes for the ${electionTitle(election).toLowerCase()}.`,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    startDate: siteConfig.electionDate,
    location: { "@type": "VirtualLocation", url: `${siteConfig.url}/elections/${id}` },
    organizer: { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
  };

  return (
    <section className="container-page py-14 sm:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Suspense>
        <VotedToast />
      </Suspense>
      <Link href="/elections" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
        ← All ballots
      </Link>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-5xl font-extralight leading-[0.98] tracking-[-0.04em] sm:text-6xl">
          {election.type === "presidential" ? "President" : election.state}
          <span className="block text-muted-foreground">
            {election.type === "presidential" ? "2027" : "Governor 2027"}
          </span>
        </h1>
        <Button asChild size="lg" className="group self-start sm:self-auto">
          <Link href={`/vote/${id}`}>
            Vote in this race
            <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </div>
      <div className="mt-12">
        <CandidateResults electionId={id} initial={firstPage} parties={getParties()} />
      </div>
      <p className="mt-6 text-xs text-center text-muted-foreground">Source: {election.source}. Simulation only.</p>
    </section>
  );
}
