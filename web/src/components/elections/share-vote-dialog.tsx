"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Check, Download, LinkIcon, XLogo } from "@/components/ui/icons";

/** Share an "I voted for …" link: post to X, copy the public link, or download the card. */
export function ShareVoteDialog({
  open,
  onOpenChange,
  electionId,
  candidateId,
  candidateName,
  race,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  electionId: string;
  candidateId: string;
  candidateName: string;
  race: string;
}) {
  const [copied, setCopied] = useState(false);
  const path = `/share/${electionId}/${candidateId}`;
  const url = typeof window === "undefined" ? path : `${window.location.origin}${path}`;
  const text = `I just voted for ${candidateName} in the ${race.toLowerCase()} on NaijaVotes. Verify with your voter's card and cast yours:`;
  const xHref = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Long-press the link to copy it.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6">
        <DialogHeader>
          <DialogTitle className="text-2xl font-medium tracking-tight">Share your vote</DialogTitle>
          <DialogDescription>Your name stays private. The link only shows who you picked.</DialogDescription>
        </DialogHeader>

        {/* eslint-disable-next-line @next/next/no-img-element -- generated PNG, already sized. */}
        <img src={`${path}/card`} alt={`I voted for ${candidateName}`} width={1200} height={630} className="aspect-[1200/630] w-full rounded-2xl border bg-muted" />

        <div className="flex items-center gap-2 rounded-full border bg-muted/40 py-1.5 pl-5 pr-1.5">
          <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{url.replace(/^https?:\/\//, "")}</span>
          <Button size="sm" variant="secondary" onClick={copy} className="min-w-[88px]">
            {copied ? <Check strokeWidth={3} /> : <LinkIcon />}
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button asChild size="lg">
            <a href={xHref} target="_blank" rel="noopener noreferrer">
              <XLogo className="size-5" /> Share on X
            </a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <a href={`${path}/card?download=1`} download={`naijavotes-${electionId}.png`}>
              <Download className="size-5" /> Download card
            </a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
