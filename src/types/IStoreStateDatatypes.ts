export interface CartItem {
    id: string;
    productName: string;
    productType: 'GOLD' | 'SILVER';
    weight: number;
    quantity: number;
    pricePerGram: number;
    totalPrice: number;
}

export interface CartState {
    items: CartItem[];
    totalItems: number;
    totalAmount: number;
    isLoading: boolean;
}

export interface IStoreStateTypes {
    user: string | null;
    isAuthenticated: boolean;
    userInfo: { 
        userName: string, 
        emailId: string, 
        mobileNumber: string, 
        referralId: string, 
        userId: string, 
        goldWallet: number, 
        silverWallet: number, 
        amountWallet: number, 
        address: string, 
        alternateMobileNumber: string,
        // KYC (Aadhaar / PAN) is temporarily disabled; the API no longer returns these.
        // aadhar_card?: string | null,
        // pan_card?: string | null
    } | null | any;
    tournaments: {},
    appMetaDataInfo: {},
    appMetaDataStatus: 'idle' | 'loading' | 'success' | 'error',
    faqs: { _id: string; question: string; answer: string }[],
    faqStatus: 'idle' | 'loading' | 'success' | 'error',
    cart: CartState
}