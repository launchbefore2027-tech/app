// Client-side mirror of the server's OTP resend cooldown, keyed by identifier.
// Lets the login and verify screens share one countdown (surviving back/forward
// navigation and refresh within the tab) and skip requests the server would reject.

/** Must match OTP_RESEND_COOLDOWN_SECONDS in the server's routes/user/auth.js. */
export const OTP_COOLDOWN_SECONDS = 90;

const STORAGE_KEY = 'otpSentAt';

const normalize = (identifier: string) => identifier.trim().toLowerCase();

const readAll = (): Record<string, number> => {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

/** Records that a code was just sent. `retryAfter` (seconds) syncs with a server 429. */
export function markOtpSent(identifier: string, retryAfter?: number) {
  const all = readAll();
  const offset = retryAfter ? (OTP_COOLDOWN_SECONDS - retryAfter) * 1000 : 0;
  all[normalize(identifier)] = Date.now() - Math.max(0, offset);
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable — the countdown still works for this page view */
  }
}

/** Seconds until another code may be requested (0 when allowed). */
export function getOtpCooldown(identifier: string): number {
  const sentAt = readAll()[normalize(identifier)];
  if (!sentAt) return 0;
  const remaining = OTP_COOLDOWN_SECONDS - Math.floor((Date.now() - sentAt) / 1000);
  return remaining > 0 ? remaining : 0;
}
