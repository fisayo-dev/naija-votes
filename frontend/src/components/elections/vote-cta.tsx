"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Share } from "@/components/ui/icons";
import { ShareVoteDialog } from "@/components/elections/share-vote-dialog";
import { FingerprintButton } from "@/components/vote/fingerprint-button";
import { useMyVote } from "@/hooks/use-my-vote";

/**
 * "Vote in this race" until the voter has a ballot here, then "Share your vote".
 * Right after voting (?voted=1) the share dialog opens by itself.
 */
export function VoteCta({ electionId, race, names }: { electionId: string; race: string; names: Record<string, string> }) {
  const myVote = useMyVote(electionId);
  // Read once on the client; the dialog itself only renders after the vote check, so there's no hydration mismatch.
  const [open, setOpen] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("voted") === "1");

  if (myVote) {
    return (
      <>
        <Button size="lg" variant="outline" className="h-14 self-start px-7 text-base sm:self-auto" onClick={() => setOpen(true)}>
          <Share className="size-5" /> Share your vote
        </Button>
        <ShareVoteDialog
          open={open}
          onOpenChange={setOpen}
          electionId={electionId}
          candidateId={myVote}
          candidateName={names[myVote] ?? "my candidate"}
          race={race}
        />
      </>
    );
  }

  // undefined = still checking: keep the space so the header doesn't jump.
  return (
    <FingerprintButton href={`/vote/${electionId}`} className={`self-start sm:self-auto ${myVote === undefined ? "invisible" : ""}`}>
      Vote in this race
    </FingerprintButton>
  );
}
