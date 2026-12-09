import { IStoreStateTypes } from "../types/IStoreStateDatatypes";

// const authUserData = JSON.parse(localStorage.getItem('authUserData') as any) || {};
// Get user ID from localStorage or global state
let authUserData: { id?: string, token?: string } = {};
try {
    const storedData = localStorage.getItem('authUserData');
    if (storedData) {
        authUserData = JSON.parse(storedData);
    }
} catch (error) {
    console.error("Failed to parse authUserData from localStorage:", error);
}
const userId = authUserData?.id;

const initialState: IStoreStateTypes = {
    user: userId || null,
    isAuthenticated: Boolean(authUserData?.token) || false,
    userInfo: null,
    tournaments: {},
    appMetaDataInfo: {},
    appMetaDataStatus: 'idle',
    faqs: [],
    faqStatus: 'idle',
    cart: {
        items: [],
        totalItems: 0,
        totalAmount: 0,
        isLoading: false
    }
}
export default initialState;
