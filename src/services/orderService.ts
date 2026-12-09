// Order Service for API calls
import axiosInstance from '@/utils/axiosInstance';

export interface DeliveryAddress {
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
}

export interface OrderItem {
  productId?: string;
  productType: 'GOLD' | 'SILVER';
  weight: number;
  pricePerGram: number;
  quantity: number;
  totalAmount: number;
  logo?: string;
}

export interface PaymentInfo {
  method: 'QR_CODE' | 'UPI' | 'BANK_TRANSFER';
  transactionId?: string;
  paymentProof?: string;
  qrCodeData?: string;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'VERIFIED';
  verifiedBy?: string;
  verifiedAt?: string;
  paymentDate?: string;
}

export interface Order {
  _id: string;
  orderId: string;
  userId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryCharge: number;
  discount: number;
  totalAmount: number;
  status: 'INITIATED' | 'APPROVED' | 'PAYMENT_PENDING' | 'PAYMENT_VERIFIED' | 'READY_FOR_DELIVERY' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  deliveryAddress: DeliveryAddress;
  expectedDeliveryDate?: string;
  actualDeliveryDate?: string;
  payment: PaymentInfo;
  approvedBy?: string;
  approvedAt?: string;
  notes?: string;
  cancellationReason?: string;
  created_at: string; // Backend uses created_at, not createdAt
  updated_at: string; // Backend uses updated_at, not updatedAt
}

export interface CreateOrderRequest {
  userId: string;
  deliveryAddress: DeliveryAddress;
  notes?: string;
}

export interface PaymentDetails {
  transactionId: string;
  paymentProof?: string;
  paymentDate?: Date;
}

// Create new order from cart
export const createOrderService = async (orderData: CreateOrderRequest) => {
  try {
    const response = await axiosInstance.post('/orders/create', orderData);
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

// Get user's orders
export const getUserOrdersService = async (userId: string, page = 1, limit = 10, status?: string) => {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status && { status })
    });
    
    const response = await axiosInstance.get(`/orders/user/${userId}?${params}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user orders:', error);
    throw error;
  }
};

// Get specific order details
export const getOrderDetailsService = async (orderId: string) => {
  try {
    const response = await axiosInstance.get(`/orders/${orderId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching order details:', error);
    throw error;
  }
};

// Update payment details
export const updatePaymentDetailsService = async (orderId: string, paymentDetails: PaymentDetails) => {
  try {
    const response = await axiosInstance.put(`/orders/${orderId}/payment`, paymentDetails);
    return response.data;
  } catch (error) {
    console.error('Error updating payment details:', error);
    throw error;
  }
};

// Cancel order
export const cancelOrderService = async (orderId: string, userId: string, cancellationReason: string) => {
  try {
    const response = await axiosInstance.put(`/orders/${orderId}/cancel`, { 
      userId, 
      cancellationReason 
    });
    return response.data;
  } catch (error) {
    console.error('Error cancelling order:', error);
    throw error;
  }
};