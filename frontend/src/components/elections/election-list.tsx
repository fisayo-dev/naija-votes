"use client";

import { Loader } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { ElectionCard } from "@/components/elections/election-card";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ElectionSummary, Page } from "@/types/election";

export function ElectionList({ initial, type, q }: { initial: Page<ElectionSummary>; type?: string; q?: string }) {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (q) params.set("q", q);
  const { items, loading, error, hasMore, loadMore, sentinelRef } = useInfiniteList(initial, `/api/elections?${params}`);

  if (items.length === 0) {
    return <p className="py-16 text-center text-muted-foreground">No races match that search.</p>;
  }

  return (
    <>
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((e) => (
          <li key={e.id}>
            <ElectionCard election={e} />
          </li>
        ))}
      </ul>
      <div ref={sentinelRef} className="flex justify-center py-10">
        {loading && <Loader className="size-5 animate-spin text-muted-foreground" />}
        {error && <Button variant="outline" onClick={loadMore}>Couldn&apos;t load more. Retry</Button>}
        {!hasMore && !loading && items.length > 20 && <span className="text-sm text-muted-foreground">That&apos;s every race.</span>}
      </div>
    </>
  );
}
