import API from "../utils/axiosInstance";

// The backend is hosted on a free tier that can take a while to wake up, so allow
// a generous timeout instead of hanging forever.
const METADATA_TIMEOUT_MS = 60000;

export const getAppMetaData = async () => {
    try {
        const response = await API.get('/appMetaData/get-app-metadata', { timeout: METADATA_TIMEOUT_MS });
        return response.data;
    } catch (error: any) {
        throw new Error(error.response?.data?.message || 'Failed to fetch app metadata');
    }
};

/**
 * Prices are stored per gram in INR. Returns null for anything that isn't a
 * positive finite number so the UI never renders ₹0 or NaN as a real price.
 * Accepts both the metadata shape (gold_price) and the price endpoint shape (goldPrice).
 */
export const parseMetalPrices = (data: any): { gold: number | null; silver: number | null } => {
    const toPrice = (value: unknown) => {
        const n = typeof value === 'string' ? Number(value) : value;
        return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : null;
    };
    return {
        gold: toPrice(data?.gold_price ?? data?.goldPrice),
        silver: toPrice(data?.silver_price ?? data?.silverPrice),
    };
};
