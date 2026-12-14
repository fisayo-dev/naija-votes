"use client";

import { useState } from "react";
import { Check, Crown, Loader } from "@/components/ui/icons";
import { CandidateDialog } from "@/components/elections/candidate-dialog";
import { CandidateAvatar } from "@/components/elections/avatar";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import { useLiveTally } from "@/hooks/use-live-tally";
import { useMyVote } from "@/hooks/use-my-vote";
import { cn, formatCount, formatExact } from "@/lib/utils";
import type { Candidate, Page, Party } from "@/types/election";

type Ranked = { c: Candidate; votes: number; pct: number; rank: number };

/** DOM order stays 1-2-3 for screen readers; visually 2-1-3. Greens deepen with rank (globals.css `.podium-*`). */
const PODIUM = [
  { order: "order-2", fill: "podium-1 text-white/85", ring: "#16934f", step: "h-36 sm:h-48", avatar: [64, 80] },
  { order: "order-1", fill: "podium-2 text-white/80", ring: "#3fb673", step: "h-28 sm:h-36", avatar: [52, 64] },
  { order: "order-3", fill: "podium-3 text-black/55", ring: "#8ad4a8", step: "h-20 sm:h-28", avatar: [52, 64] },
] as const;

function YourVote({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground", className)}>
      <Check className="size-3" strokeWidth={3} aria-hidden />
      Your vote
    </span>
  );
}

/** Mobile: rank · candidate · share, with the meter on a second line. sm+: one line, meter in its own column. */
const ROW =
  "grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-3 sm:grid-cols-[4rem_minmax(0,1.25fr)_minmax(0,1fr)_6.5rem] sm:gap-x-6 sm:px-5";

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
  const [openId, setOpenId] = useState<string | null>(null);
  // Kept after close so the dialog keeps its content while animating out.
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const select = (id: string) => {
    setSelectedId(id);
    setOpenId(id);
  };
  const { items, loading, sentinelRef } = useInfiniteList(initial, `/api/elections/${electionId}/candidates`);
  const { tally } = useLiveTally(electionId);
  const myVote = useMyVote(electionId);
  const votes = new Map(tally?.results.map((r) => [r.candidateId, r.votes]));
  const total = tally?.totalVotes ?? 0;

  // Stable sort: ties keep INEC's ballot order.
  const ranked: Ranked[] = items
    .map((c, i) => ({ c, i, votes: votes.get(c.id) ?? 0 }))
    .sort((a, b) => b.votes - a.votes || a.i - b.i)
    .map(({ c, votes: v }, i) => ({ c, votes: v, pct: total ? (v / total) * 100 : 0, rank: i + 1 }));

  const top = ranked.slice(0, 3);
  const rest = ranked.slice(3);
  const partyName = (code: string) => parties[code]?.name ?? code;
  const logo = (code: string) => parties[code]?.logo ?? null;
  const selected = ranked.find((r) => r.c.id === selectedId);

  return (
    <div>
      <div className="flex text-center items-center justify-center gap-x-6 gap-y-2">
        <div>
          {title && <h2 className="text-2xl font-extralight tracking-[-0.03em]">{title}</h2>}
          <p className="text-xl text-muted-foreground">
            <span
              className={cn("font-semibold tabular-nums text-foreground tracking-tight")}
              title={formatExact(total)}
            >
              {formatCount(total)}
            </span>{" "}
            votes cast · {ranked.length} candidates
          </p>
        </div>
      </div>

      <ol className="mx-auto mt-10 grid max-w-3xl grid-cols-3 items-end gap-2 sm:gap-4" aria-label="Top three">
        {top.map((r, i) => {
          const p = PODIUM[i];
          return (
            <li key={r.c.id} className={cn("min-w-0", p.order)}>
              <button
                type="button"
                onClick={() => select(r.c.id)}
                className="group flex w-full min-w-0 flex-col items-center rounded-t-[1.75rem] text-center outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {i === 0 && total > 0 && <Crown className="mb-2 size-6 text-primary" />}
                {p.avatar.map((size, k) => (
                  <CandidateAvatar
                    key={size}
                    name={r.c.candidate.name}
                    photo={r.c.candidate.photo}
                    party={r.c.party}
                    partyLogo={logo(r.c.party)}
                    size={size}
                    ringColor={p.ring}
                    priority
                    className={k === 0 ? "sm:hidden" : "hidden sm:inline-flex"}
                  />
                ))}
                <p className="mt-4 line-clamp-2 w-full px-1 text-sm font-semibold leading-snug tracking-tight underline-offset-4 group-hover:underline">
                  {r.c.candidate.name}
                </p>
                {r.c.id === myVote && <YourVote className="mt-2" />}
                <p className="mt-1.5 text-xs tabular-nums text-muted-foreground" title={`${formatExact(r.votes)} votes`}>
                  {formatCount(r.votes)} votes
                </p>
                <p className="text-xs text-muted-foreground">{r.c.party}</p>
                <div
                  className={cn(
                    "podium-step mt-4 flex w-full items-start justify-center rounded-t-[1.75rem] border-t border-white/40 pt-4 text-3xl font-bold sm:pt-8 sm:text-4xl",
                    p.fill,
                    p.step,
                  )}
                >
                  {/*<span className="sr-only">Rank </span>*/}
                  {r.pct.toFixed(1)}%
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      {rest.length > 0 && (
        <ol start={4} className="mt-6 border-t border-dashed">
          {rest.map((r) => {
            const mine = r.c.id === myVote;
            return (
              <li key={r.c.id} className="border-b border-dashed py-1.5 last:border-b-0">
                <button
                  type="button"
                  onClick={() => select(r.c.id)}
                  className={cn(
                    ROW,
                    "group w-full rounded-full py-3 text-left outline-none transition-colors duration-200 hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring",
                    mine && "bg-primary-soft outline-1 outline-primary hover:bg-primary-soft",
                  )}
                >
                  <span className="font-extralight leading-none tracking-[-0.06em] tabular-nums text-muted-foreground transition-colors group-hover:text-foreground sm:text-[1.5rem]">
                    <span className="sr-only">Rank </span>
                    {String(r.rank).padStart(2, "0")}
                  </span>
                  <div className="flex min-w-0 items-center gap-3">
                    <CandidateAvatar
                      name={r.c.candidate.name}
                      photo={r.c.candidate.photo}
                      party={r.c.party}
                      partyLogo={logo(r.c.party)}
                      size={44}
                    />
                    <div className="min-w-0">
                      <div className="flex min-w-0 items-center gap-2">
                        <p className="truncate text-[15px] font-semibold tracking-tight">{r.c.candidate.name}</p>
                        {mine && <YourVote />}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {r.c.party}
                        {r.c.runningMate && <span className="hidden sm:inline"> · with {r.c.runningMate.name}</span>}
                      </p>
                    </div>
                  </div>
                  {/* Share meter: second line on mobile, own column from sm. */}
                  <div className="order-last col-span-2 col-start-2 min-w-0 sm:order-none sm:col-span-1 sm:col-start-auto">
                    <p className="mb-1.5 hidden truncate text-xs text-muted-foreground sm:block">{partyName(r.c.party)}</p>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                      <div
                        className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
                        style={{ width: `${r.pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="text-xl font-light leading-none tracking-tight">{r.pct.toFixed(1)}%</p>
                    <p className="mt-1 text-xs text-muted-foreground" title={`${formatExact(r.votes)} votes`}>
                      {formatCount(r.votes)} votes
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <CandidateDialog
        electionId={electionId}
        candidate={selected?.c ?? null}
        party={selected ? parties[selected.c.party] : undefined}
        rank={selected?.rank ?? 0}
        votes={selected?.votes ?? 0}
        pct={selected?.pct ?? 0}
        isMyVote={!!selected && selected.c.id === myVote}
        open={openId !== null && !!selected}
        onOpenChange={(o) => !o && setOpenId(null)}
      />

      <div ref={sentinelRef} className="flex justify-center py-4">
        {loading && <Loader className="size-5 animate-spin text-muted-foreground" />}
      </div>
    </div>
  );
}
