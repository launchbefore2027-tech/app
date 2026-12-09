import API from "../utils/axiosInstance";

// Message receiver from android application
export const usersVerifyTransactions = async (payload: any) => {
    try {
        console.log(payload);
        const response = await API.post("/user/verify-transaction", payload);
        console.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// Manual Transaction flow
export const addUserTransaction = async (payload: any) => {
    try {
        console.log(payload);
        const response = await API.post("/user/add-transaction", payload);
        console.log(response);
        return response;
    } catch (error) {
        throw error;
    }
};

