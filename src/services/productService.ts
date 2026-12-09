// Product Service for API calls
import axiosInstance from '@/utils/axiosInstance';

// Simple weight variants for Gold and Silver
export interface WeightVariant {
  weight: number;
  price: number;
  available: boolean;
}

export interface CartItem {
  productType: 'GOLD' | 'SILVER';
  weight: number;
  pricePerGram: number;
  quantity: number;
  totalAmount: number;
}

// Simple product types for Gold and Silver
export const PRODUCT_TYPES = {
  GOLD: 'GOLD',
  SILVER: 'SILVER'
} as const;

// Add item to cart
export const addToCartService = async (userId: string, cartItem: Omit<CartItem, 'totalAmount'>) => {
  try {
    const response = await axiosInstance.post(`/cart/${userId}/items`, cartItem);
    return response.data;
  } catch (error) {
    console.error('Error adding to cart:', error);
    throw error;
  }
};

// Get user cart
export const getCartService = async (userId: string) => {
  try {
    const response = await axiosInstance.get(`/cart/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching cart:', error);
    throw error;
  }
};

// Update cart item quantity
export const updateCartItemService = async (userId: string, itemId: string, quantity: number) => {
  try {
    const response = await axiosInstance.put(`/cart/${userId}/items/${itemId}`, { quantity });
    return response.data;
  } catch (error) {
    console.error('Error updating cart item:', error);
    throw error;
  }
};

// Remove item from cart
export const removeFromCartService = async (userId: string, itemId: string) => {
  try {
    const response = await axiosInstance.delete(`/cart/${userId}/items/${itemId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing from cart:', error);
    throw error;
  }
};

// Clear cart
export const clearCartService = async (userId: string) => {
  try {
    const response = await axiosInstance.delete(`/cart/${userId}/clear`);
    return response.data;
  } catch (error) {
    console.error('Error clearing cart:', error);
    throw error;
  }
};