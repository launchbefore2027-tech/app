import { action } from 'easy-peasy';
import { IStoreActionsTypes } from '../types/IStoreActionsDataTypes';

const actions: IStoreActionsTypes = {
    setAuthDetails: action((state, entry) => {
        state.user = entry.user;
        state.isAuthenticated = entry.isAuthenticated
    }),
    clearAuthDetails: action((state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.userInfo = null;
    }),
    setUserInfo: action((state, entry) => {
        state.userInfo = entry
    }),
    setTournaments: action((state, entry) => {
        state.tournaments = entry
    }),
    setTournamentInfo: action((state, entry) => {
        state.tournaments[entry.tournamentId] = entry.tournament;
    }),
    setAppMetaDataInfo: action((state, entry) => {
        state.appMetaDataInfo = entry;
    }),
    setAppMetaDataStatus: action((state, status) => {
        state.appMetaDataStatus = status;
    }),
    setFaqs: action((state, faqs) => {
        state.faqs = faqs;
    }),
    setFaqStatus: action((state, status) => {
        state.faqStatus = status;
    }),
    addToCart: action((state, cartItem) => {
        const existingItemIndex = state.cart.items.findIndex(
            item => item.productId === cartItem.productId && item.weight === cartItem.weight
        );
        
        if (existingItemIndex >= 0) {
            // Update existing item
            state.cart.items[existingItemIndex].quantity += cartItem.quantity;
            state.cart.items[existingItemIndex].totalPrice = 
                state.cart.items[existingItemIndex].quantity * state.cart.items[existingItemIndex].pricePerGram * state.cart.items[existingItemIndex].weight;
        } else {
            // Add new item
            state.cart.items.push(cartItem);
        }
        
        // Update totals
        state.cart.totalItems = state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
        state.cart.totalAmount = state.cart.items.reduce((sum, item) => sum + item.totalPrice, 0);
    }),
    removeFromCart: action((state, itemId) => {
        state.cart.items = state.cart.items.filter(item => item.id !== itemId);
        
        // Update totals
        state.cart.totalItems = state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
        state.cart.totalAmount = state.cart.items.reduce((sum, item) => sum + item.totalPrice, 0);
    }),
    updateCartQuantity: action((state, { id, quantity }) => {
        const itemIndex = state.cart.items.findIndex(item => item.id === id);
        if (itemIndex >= 0) {
            if (quantity <= 0) {
                // Remove item if quantity is 0 or less
                state.cart.items.splice(itemIndex, 1);
            } else {
                // Update quantity and total price
                state.cart.items[itemIndex].quantity = quantity;
                state.cart.items[itemIndex].totalPrice = 
                    quantity * state.cart.items[itemIndex].pricePerGram * state.cart.items[itemIndex].weight;
            }
            
            // Update totals
            state.cart.totalItems = state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
            state.cart.totalAmount = state.cart.items.reduce((sum, item) => sum + item.totalPrice, 0);
        }
    }),
    clearCart: action((state) => {
        state.cart.items = [];
        state.cart.totalItems = 0;
        state.cart.totalAmount = 0;
    }),
    setCartLoading: action((state, loading) => {
        state.cart.isLoading = loading;
    }),
}
export default actions;