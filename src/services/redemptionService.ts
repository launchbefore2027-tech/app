import axiosInstance from '@/utils/axiosInstance';

interface RedemptionRequest {
    metal_type: 'gold' | 'silver';
    amount: number;
    user_id: string;
    delivery_address: {
        street: string;
        area: string;
        city: string;
        state: string;
        // country: string;
    };
}

export const createRedemptionRequest = async (data: RedemptionRequest) => {
    const response = await axiosInstance.post('/redemptions/create', data);
    return response.data;
};

export const getUserRedemptions = async (userId: string) => {
    const response = await axiosInstance.get(`/redemptions/user/${userId}`);
    return response.data;
};

export const getRedemptionDetails = async (redemptionId: string) => {
    const response = await axiosInstance.get(`/redemptions/${redemptionId}`);
    return response.data;
};
