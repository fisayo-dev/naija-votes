"use client";

import Link from "next/link";
import { Avatar, CandidateAvatar, PartyLogo } from "@/components/elections/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowUpRight, Check } from "@/components/ui/icons";
import { formatCount, formatExact } from "@/lib/utils";
import type { Candidate, Party, Person } from "@/types/election";

const GENDER = { M: "Male", F: "Female" } as const;

function facts(p: Person) {
  return [p.age && `${p.age} years`, p.gender && GENDER[p.gender]].filter(Boolean).join(" · ");
}

function Stat({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div className="rounded-[2rem] bg-muted/70 px-4 py-3 text-center">
      <p className="text-xl font-semibold tabular-nums tracking-tight" title={title}>
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

/** Live details for one candidate on the results board. */
export function CandidateDialog({
  electionId,
  candidate,
  party,
  rank,
  votes,
  pct,
  isMyVote,
  open,
  onOpenChange,
}: {
  electionId: string;
  candidate: Candidate | null;
  party: Party | undefined;
  rank: number;
  votes: number;
  pct: number;
  isMyVote: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!candidate) return null;
  const { candidate: person, runningMate } = candidate;
  const mateRole = electionId.startsWith("presidential") ? "Vice president" : "Deputy governor";
  const personFacts = facts(person);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6">
        <DialogHeader className="items-center text-center sm:items-center sm:text-center">
          <CandidateAvatar
            name={person.name}
            photo={person.photo}
            party={candidate.party}
            partyLogo={party?.logo ?? null}
            size={96}
          />
          <DialogTitle className="mt-3 text-2xl font-medium tracking-tight">{person.name}</DialogTitle>
          <DialogDescription>
            {party?.name ?? candidate.party}
            {personFacts && ` · ${personFacts}`}
          </DialogDescription>
          {person.photoSource && (
            <a
              href={person.photoSource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline"
            >
              Photo: {person.photoSource.credit}
            </a>
          )}
          {isMyVote && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
              <Check className="size-3" strokeWidth={3} aria-hidden />
              Your vote
            </span>
          )}
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2">
          <Stat label="Rank" value={`#${rank}`} />
          <Stat label="Votes" value={formatCount(votes)} title={`${formatExact(votes)} votes`} />
          <Stat label="Share" value={`${pct.toFixed(1)}%`} />
        </div>

        <div className="grid gap-2">
          <div className="flex items-center gap-3 rounded-full border bg-card p-2.5 pr-5">
            <PartyLogo code={candidate.party} src={party?.logo ?? null} size={40} />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{candidate.party}</p>
              <p className="truncate text-xs text-muted-foreground">{party?.name ?? "Political party"}</p>
            </div>
          </div>
          {runningMate && (
            <div className="flex items-center gap-3 rounded-full border bg-card p-2.5 pr-5">
              <Avatar name={runningMate.name} src={runningMate.photo} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{runningMate.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {mateRole}
                  {facts(runningMate) && ` · ${facts(runningMate)}`}
                </p>
              </div>
              {runningMate.wikipedia && (
                <a
                  href={runningMate.wikipedia}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label={`${runningMate.name} on Wikipedia`}
                >
                  <ArrowUpRight className="size-5" />
                </a>
              )}
            </div>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button asChild size="lg" className={person.wikipedia ? undefined : "sm:col-span-2"}>
            <Link href={`/vote/${electionId}`}>{isMyVote ? "View your ballot" : "Go to ballot"}</Link>
          </Button>
          {person.wikipedia && (
            <Button asChild size="lg" variant="outline">
              <a href={person.wikipedia} target="_blank" rel="noopener noreferrer">
                Wikipedia <ArrowUpRight className="size-5" />
              </a>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
