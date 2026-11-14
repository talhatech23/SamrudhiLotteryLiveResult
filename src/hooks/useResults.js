import { useCallback, useEffect, useRef, useState } from "react";
import { fetchResults } from "../services/lotteryApi";

// Generic hook around fetchResults with loading/error state and optional
// "load more" pagination, used by any screen that lists API results.
// Pass enabled: false to skip fetching (e.g. an inactive search box).
// Pass pollMs to silently re-fetch in the background on an interval, so a
// screen (e.g. Home) stays in sync with the live API without flashing a
// loading spinner every time.
export default function useResults(params = {}, { enabled = true, pollMs } = {}) {
  const [results, setResults] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(enabled);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const paramsKey = JSON.stringify(params);
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const load = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      setResults([]);
      setMeta(null);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { results: data, meta: nextMeta } = await fetchResults(paramsRef.current);
      setResults(data);
      setMeta(nextMeta);
    } catch (err) {
      setError(err.code || "generic");
      setResults([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, enabled]);

  // Same fetch, but never touches loading/error state — used for the
  // periodic poll so it can't interrupt whatever's already on screen.
  const refreshSilently = useCallback(async () => {
    if (!enabled) return;
    try {
      const { results: data, meta: nextMeta } = await fetchResults(paramsRef.current, {
        fresh: true,
      });
      setResults(data);
      setMeta(nextMeta);
    } catch {
      // keep showing the last good data if a background refresh fails
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey, enabled]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!pollMs || !enabled) return undefined;
    const id = setInterval(refreshSilently, pollMs);
    return () => clearInterval(id);
  }, [pollMs, enabled, refreshSilently]);

  const loadMore = useCallback(async () => {
    if (!meta?.has_next || loadingMore) return;
    setLoadingMore(true);
    try {
      const { results: data, meta: nextMeta } = await fetchResults({
        ...paramsRef.current,
        page: meta.next_page,
      });
      setResults((prev) => [...prev, ...data]);
      setMeta(nextMeta);
    } catch {
      // keep existing results on load-more failure
    } finally {
      setLoadingMore(false);
    }
  }, [meta, loadingMore]);

  // refresh: re-fetch without the loading state (pull-to-refresh, polling).
  return {
    results,
    meta,
    loading,
    loadingMore,
    error,
    refetch: load,
    refresh: refreshSilently,
    loadMore,
  };
}
