import store from '@/store/store';
import { getUserDetailsService } from '@/services/authService';

// Single source of truth for GET /user/:id. The route guard, the header wallet and
// pages that need fresh balances all go through here, so concurrent callers share
// one request and navigation doesn't refetch data that's already in the store.

/** How long a loaded profile is reused before a non-forced call refetches it. */
const FRESH_FOR_MS = 60_000;

let inflight: { id: string; promise: Promise<any> } | null = null;
let fetchedAt = 0;
let fetchedFor: string | null = null;

const currentUserInfo = () => (store.getState() as any).userInfo;

/** True when the store already holds this user's profile (by Mongo _id). */
export const hasUserDetails = (id: string) => {
  const info = currentUserInfo();
  return Boolean(info) && (info._id === id || info.id === id);
};

/**
 * Loads the user's profile into the store.
 * - Reuses an in-flight request for the same user.
 * - Skips the network when the stored profile is younger than FRESH_FOR_MS.
 * - `force` always refetches (use after wallet-changing mutations).
 */
export function loadUserDetails(id: string, { force = false }: { force?: boolean } = {}): Promise<any> {
  if (inflight && inflight.id === id) return inflight.promise;

  const fresh = fetchedFor === id && Date.now() - fetchedAt < FRESH_FOR_MS && hasUserDetails(id);
  if (!force && fresh) return Promise.resolve(currentUserInfo());

  const promise = getUserDetailsService(id)
    .then((response) => {
      if (!response?.success || !response?.data) {
        throw new Error(response?.message || 'Failed to fetch user details');
      }
      (store.getActions() as any).setUserInfo({ ...response.data });
      fetchedAt = Date.now();
      fetchedFor = id;
      return response.data;
    })
    .finally(() => {
      if (inflight?.promise === promise) inflight = null;
    });

  inflight = { id, promise };
  return promise;
}
