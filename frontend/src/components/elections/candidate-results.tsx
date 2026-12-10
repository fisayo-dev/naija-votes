"use client";

import { Loader } from "@/components/ui/icons";
import { CandidateAvatar } from "@/components/elections/avatar";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import { useLiveTally } from "@/hooks/use-live-tally";
import { cn } from "@/lib/utils";
import type { Candidate, Page, Party } from "@/types/election";

const fmt = new Intl.NumberFormat("en-NG");

type Ranked = { c: Candidate; votes: number; pct: number; rank: number };

/** DOM order stays 1-2-3 for screen readers; from `sm` up it is shown 2-1-3. */
const podium = ["sm:order-2", "sm:order-1 sm:mt-14", "sm:order-3 sm:mt-24"] as const;

export function CandidateResults({
  electionId,
  initial,
  parties,
  title,
}: {
  electionId: string;
  initial: Page<Candidate>;
  parties: Record<string, Party>;
  title?: string;
}) {
  const { items, loading, sentinelRef } = useInfiniteList(initial, `/api/elections/${electionId}/candidates`);
  const { tally, status } = useLiveTally(electionId);
  const votes = new Map(tally?.results.map((r) => [r.candidateId, r.votes]));
  const total = tally?.totalVotes ?? 0;

  // Stable sort: ties keep INEC's ballot order.
  const ranked: Ranked[] = items
    .map((c, i) => ({ c, i, votes: votes.get(c.id) ?? 0 }))
    .sort((a, b) => b.votes - a.votes || a.i - b.i)
    .map(({ c, votes: v }, i) => ({ c, votes: v, pct: total ? (v / total) * 100 : 0, rank: i + 1 }));

  const top = ranked.slice(0, 3);
  const rest = ranked.slice(3);
  const logo = (code: string) => parties[code]?.logo ?? null;
  // Before the first vote nobody leads, so no rank is claimed.
  const rankLabel = (n: number) => (total ? `#${n}` : "–");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          {title && <h2 className="text-xl font-semibold tracking-tight">{title}</h2>}
          <p className="text-sm text-muted-foreground">
            <span className={cn("font-semibold tabular-nums text-foreground", !title && "text-2xl tracking-tight")}>
              {fmt.format(total)}
            </span>{" "}
            votes cast · {ranked.length} candidates
          </p>
        </div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          <span
            className={cn(
              "size-2 rounded-full",
              status === "live" ? "bg-primary motion-safe:animate-pulse" : status === "offline" ? "bg-destructive" : "bg-muted-foreground",
            )}
          />
          {status === "live" ? "Live" : status === "offline" ? "Reconnecting" : "Connecting"}
        </p>
      </div>

      <ol className="mt-8 grid items-start gap-3 sm:grid-cols-3 sm:gap-4" aria-label="Top three">
        {top.map((r, i) => {
          const lead = i === 0 && total > 0;
          return (
            <li
              key={r.c.id}
              className={cn(
                "flex min-w-0 flex-col rounded-[2rem] border bg-background p-5 sm:p-6",
                lead && "border-primary/60 bg-primary-soft/40",
                podium[i],
              )}
            >
              <span
                className={cn(
                  "self-start rounded-full px-3 py-1 text-sm font-semibold tabular-nums",
                  lead ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {rankLabel(r.rank)}
              </span>
              <div className="mt-5 flex min-w-0 items-center gap-4">
                <CandidateAvatar
                  name={r.c.candidate.name}
                  photo={r.c.candidate.photo}
                  party={r.c.party}
                  partyLogo={logo(r.c.party)}
                  size={i === 0 ? 72 : 60}
                  priority
                />
                <div className="min-w-0">
                  <p className="line-clamp-2 font-medium leading-snug tracking-tight">{r.c.candidate.name}</p>
                  <p className="truncate text-sm text-muted-foreground">{parties[r.c.party]?.name ?? r.c.party}</p>
                </div>
              </div>
              <p className="mt-6 text-4xl font-semibold tabular-nums tracking-[-0.04em] sm:text-5xl">
                {r.pct.toFixed(1)}
                <span className="text-2xl text-muted-foreground sm:text-3xl">%</span>
              </p>
              <p className="mt-1 text-sm tabular-nums text-muted-foreground">{fmt.format(r.votes)} votes</p>
              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full origin-left rounded-full transition-transform duration-700 ease-[var(--ease-out)]",
                    lead ? "bg-primary" : "bg-foreground/30",
                  )}
                  style={{ transform: `scaleX(${r.pct / 100})` }}
                />
              </div>
            </li>
          );
        })}
      </ol>

      {rest.length > 0 && (
        <ol start={4} className="mt-6">
          {rest.map((r) => (
            <li key={r.c.id} className="flex items-center gap-4 border-b py-4 last:border-b-0">
              <span className="w-8 shrink-0 text-right text-sm font-medium tabular-nums text-muted-foreground">
                {rankLabel(r.rank)}
              </span>
              <CandidateAvatar
                name={r.c.candidate.name}
                photo={r.c.candidate.photo}
                party={r.c.party}
                partyLogo={logo(r.c.party)}
                size={52}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate font-medium tracking-tight">{r.c.candidate.name}</p>
                  <p className="shrink-0 text-sm tabular-nums">
                    <span className="font-medium">{r.pct.toFixed(1)}%</span>
                    <span className="ml-2 hidden text-muted-foreground sm:inline">{fmt.format(r.votes)}</span>
                  </p>
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {parties[r.c.party]?.name ?? r.c.party}
                  {r.c.runningMate && ` · with ${r.c.runningMate.name}`}
                </p>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full origin-left rounded-full bg-foreground/25 transition-transform duration-700 ease-[var(--ease-out)]"
                    style={{ transform: `scaleX(${r.pct / 100})` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div ref={sentinelRef} className="flex justify-center py-4">
        {loading && <Loader className="size-5 animate-spin text-muted-foreground" />}
      </div>
    </div>
  );
}
