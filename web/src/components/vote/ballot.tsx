"use client";

import { useActionState, useEffect, useState } from "react";
import { Loader, Search } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, PartyLogo } from "@/components/elections/avatar";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import { castVote } from "@/actions/vote";
import { cn } from "@/lib/utils";
import type { Candidate, Page, Party } from "@/types/election";
import type { ActionState } from "@/types/user";

type Parties = Record<string, Party>;

export function Ballot({ electionId, initial, parties }: { electionId: string; initial: Page<Candidate>; parties: Parties }) {
  // Keep the whole candidate, not just the id, so a search that hides them doesn't drop the choice.
  const [choice, setChoice] = useState<Candidate | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(castVote, null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ q: string; page: Page<Candidate> }>({ q: "", page: initial });
  const [searching, setSearching] = useState(false);
  const endpoint = `/api/elections/${electionId}/candidates`;

  // Debounced server-side search: the list is paginated, so filtering only loaded rows would miss people.
  useEffect(() => {
    const q = query.trim();
    if (!q || q === results.q) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`${endpoint}?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        if (res.ok) setResults({ q, page: await res.json() });
      } catch {
        // Aborted by the next keystroke, or offline: keep showing the last results.
      } finally {
        if (!ctrl.signal.aborted) setSearching(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query, results.q, endpoint]);

  const onQueryChange = (value: string) => {
    setQuery(value);
    // Clearing the box restores the full list instantly, no request needed.
    if (!value.trim()) {
      setResults({ q: "", page: initial });
      setSearching(false);
    }
  };

  const listUrl = results.q ? `${endpoint}?q=${encodeURIComponent(results.q)}` : endpoint;

  return (
    <>
      <div className="sticky top-[73px] z-20 -mx-2 bg-background/85 px-2 py-3 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div role="search" className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by candidate or party"
            aria-label="Search candidates"
            className="h-11 w-full rounded-full border bg-background pl-11 pr-11 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
          />
          {searching && <Loader className="absolute right-4 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />}
        </div>
      </div>

      <div className="mt-3">
        <CandidateOptions
          key={results.q}
          initial={results.page}
          url={listUrl}
          parties={parties}
          selectedId={choice?.id ?? null}
          onSelect={setChoice}
        />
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
            <input type="hidden" name="candidateId" value={choice?.id ?? ""} />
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

/** One search result set; remounted (via `key`) whenever the query changes so pagination restarts. */
function CandidateOptions({
  initial,
  url,
  parties,
  selectedId,
  onSelect,
}: {
  initial: Page<Candidate>;
  url: string;
  parties: Parties;
  selectedId: string | null;
  onSelect: (c: Candidate) => void;
}) {
  const { items, loading, sentinelRef } = useInfiniteList(initial, url);

  if (items.length === 0) {
    return <p className="py-16 text-center text-muted-foreground">No candidates match that search.</p>;
  }

  return (
    <>
      <fieldset>
        <legend className="sr-only">Choose one candidate</legend>
        <div className="grid gap-2.5">
          {items.map((c) => {
            const party = parties[c.party];
            const checked = selectedId === c.id;
            return (
              <label
                key={c.id}
                className={cn(
                  "flex cursor-pointer items-center gap-4 rounded-full border p-2 pr-4 transition-colors duration-150 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/40",
                  checked ? "border-primary bg-primary-soft" : "hover:bg-accent/50",
                )}
              >
                <input type="radio" name="candidate" value={c.id} checked={checked} onChange={() => onSelect(c)} className="sr-only" />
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
    </>
  );
}
