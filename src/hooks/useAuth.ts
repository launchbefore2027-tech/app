import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStoreActions, useStoreState } from 'easy-peasy';
import { AUTH_EXPIRED_EVENT, AUTH_STORAGE_KEY, hasStoredToken } from '@/lib/auth';

export const TOURNAMENTS_PATH = '/tournaments';
export const STORE_PATH = '/home';

/**
 * Reactive auth status. The store flag flips on login (VerifyOtp) and logout;
 * the token check guards against a session cleared elsewhere (401/403, other tab).
 */
export function useIsAuthenticated(): boolean {
  const isAuthenticated = useStoreState((state: any) => state.isAuthenticated);
  return Boolean(isAuthenticated) && hasStoredToken();
}

/**
 * Navigates to a protected destination when logged in, otherwise to login with
 * the destination preserved so the user lands there right after authenticating.
 * Every tournament / shop CTA goes through this so behaviour is identical everywhere.
 */
export function useAuthAwareNavigate() {
  const navigate = useNavigate();
  const isAuthenticated = useIsAuthenticated();

  return useCallback(
    (destination: string, options?: { guestPath?: '/login' | '/register' }) => {
      if (isAuthenticated) {
        navigate(destination);
        return;
      }
      navigate(options?.guestPath ?? '/login', { state: { from: destination } });
    },
    [isAuthenticated, navigate]
  );
}

export function useTournamentNavigation() {
  const go = useAuthAwareNavigate();
  return useCallback(
    (options?: { guestPath?: '/login' | '/register' }) => go(TOURNAMENTS_PATH, options),
    [go]
  );
}

/**
 * Keeps in-memory auth state in sync when the persisted session is cleared
 * (expired token, logout in another tab). Mounted once at the app root.
 */
export function useAuthSessionSync() {
  const clearAuthDetails = useStoreActions((actions: any) => actions.clearAuthDetails);
  const setAuthDetails = useStoreActions((actions: any) => actions.setAuthDetails);

  useEffect(() => {
    const handleExpired = () => clearAuthDetails();
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== AUTH_STORAGE_KEY) return;
      if (hasStoredToken()) {
        try {
          const data = JSON.parse(event.newValue || '{}');
          setAuthDetails({ user: data?.id || null, isAuthenticated: true });
        } catch {
          clearAuthDetails();
        }
      } else {
        clearAuthDetails();
      }
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
      window.removeEventListener('storage', handleStorage);
    };
  }, [clearAuthDetails, setAuthDetails]);
}
