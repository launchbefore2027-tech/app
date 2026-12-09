import { Action } from "easy-peasy";
import { IStoreStateTypes, CartItem } from "./IStoreStateDatatypes";

export interface IStoreActionsTypes {
    setAuthDetails: Action<IStoreStateTypes, any>;
    clearAuthDetails: Action<IStoreStateTypes>;
    setUserInfo: Action<IStoreStateTypes, any>;
    setTournaments: Action<IStoreStateTypes, any>;
    setTournamentInfo: Action<IStoreStateTypes, any>;
    setAppMetaDataInfo: Action<IStoreStateTypes, any>;
    setAppMetaDataStatus: Action<IStoreStateTypes, IStoreStateTypes['appMetaDataStatus']>;
    setFaqs: Action<IStoreStateTypes, IStoreStateTypes['faqs']>;
    setFaqStatus: Action<IStoreStateTypes, IStoreStateTypes['faqStatus']>;
    addToCart: Action<IStoreStateTypes, CartItem>;
    removeFromCart: Action<IStoreStateTypes, string>;
    updateCartQuantity: Action<IStoreStateTypes, { id: string; quantity: number }>;
    clearCart: Action<IStoreStateTypes>;
    setCartLoading: Action<IStoreStateTypes, boolean>;
}