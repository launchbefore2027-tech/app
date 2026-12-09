import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStoreActions, useStoreState } from 'easy-peasy';
import { getAllTournamentsService } from '@/services/tournamentService';

export interface Tournament {
  _id: string;
  name?: string;
  description?: string;
  logo?: string;
  total_gold_grams?: number;
  total_silver_grams?: number;
  ticket_price?: number;
  tickets_sold?: number;
  tickets_remaining?: number;
  status?: string;
  created_at?: string;
  createdAt?: string;
}

/** Cached list is shown instantly and only revalidated in the background after this. */
const FRESH_FOR_MS = 30_000;

let inflight: Promise<void> | null = null;
let fetchedAt = 0;

const toMap = (data: Tournament[] = []) =>
  data.reduce<Record<string, Tournament>>((acc, item) => {
    if (item?._id) acc[item._id] = item;
    return acc;
  }, {});

const STATUS_ORDER: Record<string, number> = { ACTIVE: 0, UPCOMING: 1 };

/**
 * Tournament list with stale-while-revalidate caching in the store: revisiting the
 * page renders the cached list immediately and refetches at most every 30s.
 */
export function useTournaments() {
  const setTournaments = useStoreActions((actions: any) => actions.setTournaments);
  const tournaments = useStoreState((state: any) => state.tournaments) as Record<string, Tournament>;
  const [loading, setLoading] = useState(false);
  // undefined = no error; string ('' when the server sent no message) = failed
  const [error, setError] = useState<string | undefined>(undefined);

  const load = useCallback(
    ({ force = false }: { force?: boolean } = {}) => {
      if (!force && Date.now() - fetchedAt < FRESH_FOR_MS) return Promise.resolve();
      if (inflight) return inflight;
      setLoading(true);
      setError(undefined);
      inflight = getAllTournamentsService()
        .then((res) => {
          setTournaments(toMap(Array.isArray(res?.data) ? res.data : []));
          fetchedAt = Date.now();
        })
        .catch((err: any) => {
          console.error('Error fetching tournaments:', err);
          setError(err?.response?.data?.message || '');
        })
        .finally(() => {
          inflight = null;
          setLoading(false);
        });
      return inflight;
    },
    [setTournaments]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Live tournaments first, ended ones last; newest first within each group
  const list = useMemo(
    () =>
      Object.values(tournaments || {}).sort(
        (a, b) =>
          (STATUS_ORDER[a.status || ''] ?? 2) - (STATUS_ORDER[b.status || ''] ?? 2) ||
          String(b.createdAt || b.created_at || '').localeCompare(String(a.createdAt || a.created_at || ''))
      ),
    [tournaments]
  );

  return {
    list,
    // First load only — a background revalidation keeps showing the cached list
    isLoading: loading && list.length === 0 && fetchedAt === 0,
    error,
    retry: () => load({ force: true }),
  };
}
