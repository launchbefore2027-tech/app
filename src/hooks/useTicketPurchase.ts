import { useCallback, useEffect, useRef, useState } from "react";
import { AxiosError } from "axios";
import { buyTicketService } from "@/services/ticketsService";

/**
 * Purchase flow shown by TicketShuffleOverlay:
 *
 *   processing  purchase request in flight (as long as the API takes)
 *   shuffling   API succeeded; shuffle animation plays for SHUFFLE_MS
 *   sealing     SETTLE_MS confirmation beat; the latest tickets are fetched meanwhile
 *   closing     tickets are rendered under the overlay while it fades out
 *   error       purchase failed or could not be confirmed
 *
 * The animation is presentation only: ticket results are fixed by the server when
 * the tickets are issued, and nothing here can influence them.
 */
export type PurchasePhase = "idle" | "processing" | "shuffling" | "sealing" | "closing" | "error";

// One shuffle cycle, the per-card start offset and the number of cards are shared
// with the overlay's CSS so the shuffle ends exactly when the phase does.
export const SHUFFLE_CYCLE_MS = 1100;
export const SHUFFLE_STAGGER_MS = 110;
export const SHUFFLE_CARDS = 5;
const SHUFFLE_CYCLES = 2;
export const SHUFFLE_MS = SHUFFLE_CYCLE_MS * SHUFFLE_CYCLES + SHUFFLE_STAGGER_MS * (SHUFFLE_CARDS - 1);
/** Controlled pause after the shuffle before the purchased tickets are shown. */
export const SETTLE_MS = 3000;
export const CLOSE_MS = 320;

export interface PurchaseRequest {
  user_id: string;
  tournamentId: string;
  ticketCount: number;
  ticketPrice: number;
}

export interface PurchaseError {
  message: string;
  /** No response arrived (timeout / network): the purchase may or may not have gone through. */
  uncertain: boolean;
  code?: string;
}

interface Options<T extends { _id: string }> {
  /** Latest pending tickets from the server; called during the settle beat. */
  fetchLatestTickets: () => Promise<T[]>;
  /** Refreshes the wallet balance after the purchase. */
  refreshWallet: () => Promise<unknown>;
  /** Render the tickets. `purchased` are the tickets this purchase added. */
  onTicketsReady: (tickets: T[] | null, purchased: T[]) => void;
  onError?: (error: PurchaseError) => void;
}

class FlowAborted extends Error {}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new FlowAborted());
    const onAbort = () => {
      clearTimeout(timer);
      reject(new FlowAborted());
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });

const toPurchaseError = (error: unknown): PurchaseError => {
  const axiosError = error as AxiosError<{ message?: string; code?: string }>;
  if (axiosError?.isAxiosError && !axiosError.response) {
    return {
      uncertain: true,
      message: "We couldn't confirm your purchase because the connection was interrupted. Your tickets and balance have been refreshed — please check them before trying again.",
    };
  }
  const data = axiosError?.response?.data;
  return {
    uncertain: false,
    code: data?.code,
    message: data?.message || (error as Error)?.message || "Failed to purchase tickets. Please try again.",
  };
};

export function useTicketPurchase<T extends { _id: string }>(options: Options<T>) {
  const [phase, setPhase] = useState<PurchasePhase>("idle");
  const [purchasedCount, setPurchasedCount] = useState(0);
  const [error, setError] = useState<PurchaseError | null>(null);

  // Latest callbacks without restarting the flow when the page re-renders
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const inflightRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  // Leaving the page mid-flow stops all timers and later state updates. The
  // purchase request itself is not cancelled: the server may already have
  // completed it, and the tickets load normally on the next visit.
  useEffect(() => () => abortRef.current?.abort(), []);

  const purchase = useCallback(async (request: PurchaseRequest) => {
    if (inflightRef.current) return; // duplicate taps / double submits
    inflightRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;
    const { signal } = controller;

    setError(null);
    setPurchasedCount(request.ticketCount);
    setPhase("processing");

    try {
      const response = await buyTicketService(request);
      if (signal.aborted) return;
      const purchased: T[] = Array.isArray(response?.data) ? response.data : [];
      if (!response?.success || purchased.length === 0) {
        throw new Error(response?.message || "No tickets were received. Please check your tickets before trying again.");
      }

      setPurchasedCount(purchased.length);
      setPhase("shuffling");
      const walletRefresh = optionsRef.current.refreshWallet().catch(() => undefined);
      await wait(SHUFFLE_MS, signal);

      setPhase("sealing");
      // Fetch during the settle beat, but render only once both have finished, so
      // the list never appears early, stale or half-loaded.
      const [latest] = await Promise.all([
        optionsRef.current.fetchLatestTickets().catch(() => null),
        wait(SETTLE_MS, signal),
        walletRefresh,
      ]);
      if (signal.aborted) return;

      optionsRef.current.onTicketsReady(latest, purchased);
      setPhase("closing");
      await wait(CLOSE_MS, signal);
      setPhase("idle");
    } catch (err) {
      if (err instanceof FlowAborted || signal.aborted) return;
      console.error("Error buying tickets:", err);
      const purchaseError = toPurchaseError(err);
      setError(purchaseError);
      setPhase("error");
      optionsRef.current.onError?.(purchaseError);
    } finally {
      inflightRef.current = false;
    }
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
    setPhase("idle");
  }, []);

  return {
    phase,
    /** True from the tap until the overlay is gone. */
    isPurchasing: phase !== "idle" && phase !== "error",
    purchasedCount,
    error,
    purchase,
    dismissError,
  };
}
