import { useCallback, useEffect, useMemo } from 'react';
import { useStoreActions, useStoreState } from 'easy-peasy';
import { getAppMetaData, parseMetalPrices } from '@/services/appMetaDataService';

type Status = 'idle' | 'loading' | 'success' | 'error';

// One request for the whole app, no matter how many components mount at once
// (header ticker, landing page, store page all need the same data).
let inflight: Promise<void> | null = null;

const isRetryable = (error: any) => !error?.response; // network error / timeout

function useMetadataLoader() {
  const setAppMetadata = useStoreActions((actions: any) => actions.setAppMetaDataInfo);
  const setStatus = useStoreActions((actions: any) => actions.setAppMetaDataStatus);

  return useCallback(() => {
    if (inflight) return inflight;
    setStatus('loading');

    const attempt = async (retriesLeft: number): Promise<void> => {
      try {
        const response = await getAppMetaData();
        if (!response?.success || !response?.data) {
          throw new Error(response?.message || 'App metadata unavailable');
        }
        setAppMetadata(response.data);
        setStatus('success');
      } catch (error) {
        if (retriesLeft > 0 && isRetryable(error)) {
          await new Promise((r) => setTimeout(r, 1500));
          return attempt(retriesLeft - 1);
        }
        console.error('Error fetching app metadata:', error);
        setStatus('error');
      }
    };

    inflight = attempt(1).finally(() => {
      inflight = null;
    });
    return inflight;
  }, [setAppMetadata, setStatus]);
}

/** App metadata (logo, prices, contact info…) fetched once and shared via the store. */
export function useAppMetadata() {
  const metadata = useStoreState((state: any) => state.appMetaDataInfo);
  const status: Status = useStoreState((state: any) => state.appMetaDataStatus);
  const load = useMetadataLoader();

  useEffect(() => {
    if (status === 'idle') load();
  }, [status, load]);

  return { metadata, status, retry: load };
}

export interface MetalPrices {
  gold: number | null;
  silver: number | null;
  status: Status;
  isLoading: boolean;
  isError: boolean;
  /** True once we have at least one valid price to show. */
  hasPrices: boolean;
  retry: () => void;
}

/** Current per-gram gold & silver prices (INR) with explicit loading / error state. */
export function useMetalPrices(): MetalPrices {
  const { metadata, status, retry } = useAppMetadata();
  const { gold, silver } = useMemo(() => parseMetalPrices(metadata), [metadata]);
  const hasPrices = gold !== null || silver !== null;

  return {
    gold,
    silver,
    status,
    isLoading: (status === 'idle' || status === 'loading') && !hasPrices,
    // Successful response without usable prices is surfaced as an error too
    isError: status === 'error' || (status === 'success' && !hasPrices),
    hasPrices,
    retry,
  };
}

/** Resolves the brand logo from metadata (absolute or relative upload path). */
export function useAppLogoUrl(): string | null {
  const { metadata } = useAppMetadata();
  const logo: string | undefined = metadata?.app_logo;
  if (!logo) return null;
  if (logo.startsWith('http://') || logo.startsWith('https://')) return logo;
  return `${import.meta.env.VITE_IMAGE_UPLOAD_URL || 'http://localhost:5000'}${logo}`;
}
