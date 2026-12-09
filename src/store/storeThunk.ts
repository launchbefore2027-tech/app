import { thunk } from 'easy-peasy';
import { IStoreThunkTypes } from '../types/IStoreThunksDataTypes';
import { userLogoutService } from '@/services/authService';
import { 
    getCartService, 
    addToCartService, 
    updateCartItemService, 
    removeFromCartService, 
    clearCartService 
} from '@/services/productService';

const thunks: IStoreThunkTypes = {
    // register: thunk(async (actions, payload) => {
    //     const response = await register(payload);
    //     if (response?.data) {
    //         localStorage.setItem('authUserData', JSON.stringify({
    //             user: response.data.username,
    //             token: response.data.token
    //         }));
    //         const authUserData = JSON.parse(localStorage.getItem('authUserData') as any) || {};
    //         actions.setUser({ user: response.data.username, isAuthenticated: Boolean(authUserData?.token) });
    //     }
    // }),
    // login: thunk(async (actions, payload) => {
    //     const response = await login(payload);
    //     if (response?.data) {
    //         localStorage.setItem('authUserData', JSON.stringify({
    //             user: response.data.username,
    //             token: response.data.token
    //         }));
    //         const authUserData = JSON.parse(localStorage.getItem('authUserData') as any) || {};
    //         // actions.setUser({ user: response.data.username, isAuthenticated: Boolean(authUserData?.token) });
    //     }
    // }),
    logout: thunk(async (actions: any) => {
        localStorage.removeItem("authUserData");
        localStorage.removeItem("token");
        // Clear all auth-related cookies
        document.cookie.split(";").forEach((c) => {
            document.cookie = c
                .replace(/^ +/, "")
                .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
        });
        actions.clearAuthDetails(); // Clear auth state first
        actions.clearCart(); // Clear cart on logout
        try {
            await userLogoutService();
        } catch (error) {
            console.error('Logout API call failed:', error);
        }
    }),

    // Cart thunks
    fetchCart: thunk(async (actions: any, userId) => {
        try {
            actions.setCartLoading(true);
            console.log('Fetching cart details...')
            const response = await getCartService(userId);
            
            if (response.success && response.data) {
                // Convert backend cart to frontend format
                const cartItems = response.data.items.map((item: any) => ({
                    id: item.itemId,
                    productName: item.productType === 'GOLD' ? 'Gold' : 'Silver',
                    productType: item.productType,
                    weight: item.weight,
                    quantity: item.quantity,
                    pricePerGram: item.pricePerGram,
                    totalPrice: item.totalAmount
                }));

                // Clear current cart and set new items
                actions.clearCart();
                cartItems.forEach((item: any) => actions.addToCart(item));
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            actions.setCartLoading(false);
        }
    }),

    addToCartAsync: thunk(async (actions: any, { userId, cartItem }) => {
        try {
            actions.setCartLoading(true);
            
            // Add to backend
            const response = await addToCartService(userId, cartItem);
            
            if (response.success) {
                // Add to local store - get itemId from response
                const addedItem = response.data.items[response.data.items.length - 1];
                const localCartItem = {
                    id: addedItem.itemId,
                    ...cartItem,
                    totalPrice: cartItem.quantity * cartItem.weight * cartItem.pricePerGram
                };
                actions.addToCart(localCartItem);
            }
            
            return response;
        } catch (error) {
            console.error('Error adding to cart:', error);
            throw error;
        } finally {
            actions.setCartLoading(false);
        }
    }),

    updateCartQuantityAsync: thunk(async (actions: any, { userId, itemId, quantity }) => {
        try {
            actions.setCartLoading(true);
            
            // Update on backend
            const response = await updateCartItemService(userId, itemId, quantity);
            
            if (response.success) {
                // Update local cart item using itemId
                actions.updateCartQuantity({ 
                    id: itemId, 
                    quantity 
                });
            }
            
            return response;
        } catch (error) {
            console.error('Error updating cart:', error);
            throw error;
        } finally {
            actions.setCartLoading(false);
        }
    }),

    removeFromCartAsync: thunk(async (actions: any, { userId, itemId }) => {
        try {
            actions.setCartLoading(true);
            
            // Remove from backend
            const response = await removeFromCartService(userId, itemId);
            
            if (response.success) {
                // Remove from local cart using itemId
                actions.removeFromCart(itemId);
            }
            
            return response;
        } catch (error) {
            console.error('Error removing from cart:', error);
            throw error;
        } finally {
            actions.setCartLoading(false);
        }
    }),

    clearCartAsync: thunk(async (actions: any, userId) => {
        try {
            actions.setCartLoading(true);
            
            // Clear on backend
            const response = await clearCartService(userId);
            
            if (response.success) {
                // Clear local cart
                actions.clearCart();
            }
            
            return response;
        } catch (error) {
            console.error('Error clearing cart:', error);
            throw error;
        } finally {
            actions.setCartLoading(false);
        }
    }),
}
export default thunks;
