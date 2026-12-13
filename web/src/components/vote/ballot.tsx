"use client";

import { useActionState, useState } from "react";
import { Loader } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, PartyLogo } from "@/components/elections/avatar";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import { castVote } from "@/actions/vote";
import { cn } from "@/lib/utils";
import type { Candidate, Page, Party } from "@/types/election";
import type { ActionState } from "@/types/user";

export function Ballot({ electionId, initial, parties }: { electionId: string; initial: Page<Candidate>; parties: Record<string, Party> }) {
  const { items, loading, sentinelRef } = useInfiniteList(initial, `/api/elections/${electionId}/candidates`);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(castVote, null);
  const choice = items.find((c) => c.id === selected);

  return (
    <>
      <fieldset>
        <legend className="sr-only">Choose one candidate</legend>
        <div className="grid gap-2.5">
          {items.map((c) => {
            const party = parties[c.party];
            const checked = selected === c.id;
            return (
              <label
                key={c.id}
                className={cn(
                  "flex cursor-pointer items-center gap-4 rounded-full border p-2 pr-4 transition-colors duration-150 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
                  checked ? "border-primary bg-primary-soft" : "hover:bg-accent/50",
                )}
              >
                <input type="radio" name="candidate" value={c.id} checked={checked} onChange={() => setSelected(c.id)} className="sr-only" />
                <Avatar name={c.candidate.name} src={c.candidate.photo} size={56} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[17px] font-medium tracking-tight">{c.candidate.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {party?.name ?? c.party}
                    {c.runningMate && ` · with ${c.runningMate.name}`}
                  </span>
                </span>
                <PartyLogo code={c.party} src={party?.logo ?? null} size={36} className="hidden sm:inline-flex" />
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150",
                    checked && "border-primary",
                  )}
                >
                  <span className={cn("size-3.5 rounded-full bg-primary transition-transform duration-200 ease-[var(--ease-out)]", checked ? "scale-100" : "scale-0")} />
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div ref={sentinelRef} className="flex justify-center py-4">
        {loading && <Loader className="size-5 animate-spin text-muted-foreground" />}
      </div>

      <div className="sticky bottom-4 z-10 mt-4 flex items-center justify-between gap-4 rounded-full border bg-background/90 p-2 pl-6 backdrop-blur-md">
        <p className="truncate text-sm text-muted-foreground">
          {choice ? <>Selected <span className="font-medium text-foreground">{choice.candidate.name}</span></> : "Pick one candidate"}
        </p>
        <Button size="lg" disabled={!choice} onClick={() => setConfirming(true)}>
          Review vote
        </Button>
      </div>

      <Dialog open={confirming} onOpenChange={(o) => !pending && setConfirming(o)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl tracking-tight">Submit your vote?</DialogTitle>
            <DialogDescription>You can&apos;t change it after this.</DialogDescription>
          </DialogHeader>
          {choice && (
            <div className="flex items-center gap-4 rounded-full border p-2 pr-5">
              <Avatar name={choice.candidate.name} src={choice.candidate.photo} size={52} />
              <div className="min-w-0">
                <p className="truncate font-medium">{choice.candidate.name}</p>
                <p className="truncate text-sm text-muted-foreground">{parties[choice.party]?.name ?? choice.party}</p>
              </div>
            </div>
          )}
          {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
          <form action={action}>
            <input type="hidden" name="electionId" value={electionId} />
            <input type="hidden" name="candidateId" value={selected ?? ""} />
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" size="lg" onClick={() => setConfirming(false)} disabled={pending}>
                Go back
              </Button>
              <Button type="submit" size="lg" disabled={pending}>
                {pending && <Loader className="animate-spin" />}
                Submit vote
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
