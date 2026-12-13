"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Page } from "@/types/election";

/**
 * Cursor pagination + infinite scroll. Seed it with the server-rendered first
 * page; attach `sentinelRef` to an element after the list. `url` is the list
 * endpoint (may already carry query params); `cursor` is appended. To reset
 * the list for new filters, remount the caller with a new `key`.
 */
export function useInfiniteList<T>(initial: Page<T>, url: string) {
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const inflight = useRef(false);

  const loadMore = useCallback(async () => {
    if (cursor === null || inflight.current) return;
    inflight.current = true;
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}cursor=${cursor}`);
      if (!res.ok) throw new Error(String(res.status));
      const page: Page<T> = await res.json();
      setItems((prev) => [...prev, ...page.items]);
      setCursor(page.nextCursor);
    } catch {
      setError(true);
    } finally {
      inflight.current = false;
      setLoading(false);
    }
  }, [cursor, url]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || cursor === null || error) return;
    const io = new IntersectionObserver((entries) => entries[0]?.isIntersecting && loadMore(), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [cursor, error, loadMore]);

  return { items, loading, error, hasMore: cursor !== null, loadMore, sentinelRef };
}
