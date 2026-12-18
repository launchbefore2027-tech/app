import API from "../utils/axiosInstance";

// Payment gateway deposit flow
export const createDeposit = async (amount: number) => {
    const response = await API.post("/payments/deposit", { amount });
    return response.data;
};

export const getDepositStatus = async (merchantOrderNo: string) => {
    const response = await API.get(`/payments/deposit/${merchantOrderNo}/status`);
    return response.data;
};
