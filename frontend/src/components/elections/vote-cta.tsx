"use client";

import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { useMyVote } from "@/hooks/use-my-vote";

/** "Vote in this race", hidden once the signed-in voter has a ballot in it. */
export function VoteCta({ electionId }: { electionId: string }) {
  const myVote = useMyVote(electionId);
  // undefined = still checking: keep the space so the header doesn't jump.
  if (myVote) return null;
  return (
    <Button asChild size="lg" className={`group self-start sm:self-auto ${myVote === undefined ? "invisible" : ""}`}>
      <Link href={`/vote/${electionId}`}>
        Vote in this race
        <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
      </Link>
    </Button>
  );
}
