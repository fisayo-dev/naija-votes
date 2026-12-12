"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Share } from "@/components/ui/icons";
import { ShareVoteDialog } from "@/components/elections/share-vote-dialog";

export function ShareVoteButton(props: { electionId: string; candidateId: string; candidateName: string; race: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="icon" variant="ghost" aria-label={`Share your ${props.race.toLowerCase()} vote`} onClick={() => setOpen(true)}>
        <Share className="size-[18px]" />
      </Button>
      <ShareVoteDialog open={open} onOpenChange={setOpen} {...props} />
    </>
  );
}
