import { useCallback, useEffect, useState } from "react";

// One row of GET /api (paged, newest first).
export interface PostSummary {
  id: number;
  title: string;
  createdAt: string;
  viewCount: number;
  authorId: number;
  excerpt: string; // first ~600 chars of the markdown
  readMinutes?: number; // from the full post; older API builds leave it out
  _count: { loves: number; comments: number };
}

interface PostsPage {
  posts: PostSummary[];
  nextCursor: string | null;
}

export interface StatsPost {
  id: number;
  title: string;
  createdAt: string;
  viewCount: number;
  _count: { loves: number };
}

// GET /api/stats
export interface SiteStats {
  totals: { posts: number; reads: number; loves: number; comments: number };
  mostRead: StatsPost[];
  mostLoved: StatsPost[];
  latest: StatsPost[];
}

const PAGE_SIZE = 10;

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
  return res.json() as Promise<T>;
}

// stats are used by several components, so fetch them once and share the result.
// refetched after a minute, or right away after invalidateStats()
const STATS_MAX_AGE = 60_000;
let statsPromise: Promise<SiteStats> | null = null;
let statsFetchedAt = 0;

function fetchStats(): Promise<SiteStats> {
  if (!statsPromise || Date.now() - statsFetchedAt > STATS_MAX_AGE) {
    statsFetchedAt = Date.now();
    statsPromise = getJson<SiteStats>("/api/stats").catch((err) => {
      statsPromise = null; // let the next mount retry
      throw err;
    });
  }
  return statsPromise;
}

// call after something that changes the totals (a love, a comment)
export function invalidateStats() {
  statsPromise = null;
}

export function useSiteStats() {
  const [stats, setStats] = useState<SiteStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchStats()
      .then((s) => alive && setStats(s))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  return { stats, error };
}

// The post list, loaded a page at a time.
export function usePostPages() {
  const [posts, setPosts] = useState<PostSummary[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let alive = true;
    getJson<PostsPage>(`/api?limit=${PAGE_SIZE}`)
      .then((page) => {
        if (!alive) return;
        setPosts(page.posts);
        setNextCursor(page.nextCursor);
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  const loadMore = useCallback(async () => {
    if (nextCursor === null || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await getJson<PostsPage>(
        `/api?limit=${PAGE_SIZE}&cursor=${encodeURIComponent(nextCursor)}`,
      );
      setPosts((prev) => [...(prev ?? []), ...page.posts]);
      setNextCursor(page.nextCursor);
    } catch {
      // keep the loaded posts, the button stays so they can try again
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore]);

  return {
    posts,
    error,
    loading: posts === null && error === null,
    hasMore: nextCursor !== null,
    loadMore,
    loadingMore,
  };
}
