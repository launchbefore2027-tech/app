import { Thunk } from "easy-peasy";
import { IStoreActionsTypes } from "./IStoreActionsDataTypes";
import { IStoreStateTypes, CartItem } from "./IStoreStateDatatypes";

export interface IStoreThunkTypes {
    // register: Thunk<any, any, any, IStoreStateTypes & IStoreActionsTypes>;
    // login: Thunk<any, any, any, IStoreStateTypes & IStoreActionsTypes>;
    logout: Thunk<any, any, any, IStoreStateTypes & IStoreActionsTypes>;
    
    // Cart thunks
    fetchCart: Thunk<any, string, any, IStoreStateTypes & IStoreActionsTypes>;
    addToCartAsync: Thunk<any, { userId: string; cartItem: Omit<CartItem, 'id' | 'totalPrice'> }, any, IStoreStateTypes & IStoreActionsTypes>;
    updateCartQuantityAsync: Thunk<any, { userId: string; itemId: string; quantity: number }, any, IStoreStateTypes & IStoreActionsTypes>;
    removeFromCartAsync: Thunk<any, { userId: string; itemId: string }, any, IStoreStateTypes & IStoreActionsTypes>;
    clearCartAsync: Thunk<any, string, any, IStoreStateTypes & IStoreActionsTypes>;
}