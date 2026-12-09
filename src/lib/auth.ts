// Single source of truth for reading/clearing the persisted auth session.

export const AUTH_STORAGE_KEY = 'authUserData';
export const AUTH_EXPIRED_EVENT = 'auth:session-expired';

// Routes reachable without logging in (must match the public routes in App.tsx)
export const PUBLIC_PATHS = ['/', '/login', '/register', '/verify-otp', '/terms', '/privacy'];

export const isPublicPath = (pathname: string) => PUBLIC_PATHS.includes(pathname);

export interface StoredAuth {
  id?: string;
  _id?: string;
  token?: string;
}

export const getStoredAuth = (): StoredAuth | null => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export const hasStoredToken = () => {
  const token = getStoredAuth()?.token;
  return typeof token === 'string' && token.length > 0;
};

// Clears the persisted session and notifies the app so in-memory auth state
// (easy-peasy store) is reset in the same tick.
export const clearStoredAuth = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
};

// Only allow in-app relative return paths (prevents open redirects via state).
export const sanitizeReturnPath = (from: unknown, fallback = '/home') => {
  if (typeof from !== 'string' || !from.startsWith('/') || from.startsWith('//')) return fallback;
  if (['/login', '/register', '/verify-otp'].includes(from)) return fallback;
  return from;
};
