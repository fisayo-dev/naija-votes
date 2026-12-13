import Link from "next/link";
import { CandidateAvatar } from "@/components/elections/avatar";
import { ShareVoteButton } from "@/components/elections/share-vote-button";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Check } from "@/components/ui/icons";
import type { VotedPick } from "@/services/elections";

/** One race the voter has voted in: who they picked, with share and live-results actions. */
export function VotedRaceRow({ vote }: { vote: VotedPick }) {
  return (
    <div className="flex items-center gap-4 rounded-full border bg-card p-2.5 pr-3 sm:pr-4">
      <CandidateAvatar name={vote.name} photo={vote.photo} party={vote.party.code} partyLogo={vote.party.logo} size={56} />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">{vote.title} · 2027</p>
        <p className="mt-0.5 truncate text-[17px] font-medium tracking-tight">{vote.name}</p>
        <p className="truncate text-sm text-muted-foreground">{vote.party.name}</p>
      </div>
      <span className="hidden items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary sm:inline-flex">
        <Check className="size-3.5" strokeWidth={3} /> Voted
      </span>
      <div className="flex items-center">
        <ShareVoteButton electionId={vote.electionId} candidateId={vote.candidateId} candidateName={vote.name} race={vote.title} />
        <Button asChild size="icon" variant="ghost" aria-label={`${vote.title} live results`}>
          <Link href={`/elections/${vote.electionId}`}>
            <ArrowUpRight className="size-[18px]" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
