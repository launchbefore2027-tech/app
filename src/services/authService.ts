import API from "../utils/axiosInstance";
import { logger } from "@/utils/logger";

// User Register
export const userRegisterService = async (payload: any) => {
    try {
        logger.log(payload);
        const response = await API.post("/user/register", payload);
        logger.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// User login
export const userLoginService = async (payload: { identifier: string }) => {
    try {
        const response = await API.post("/user/login", payload);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// User logout
export const userLogoutService = async () => {
    try {
        const response = await API.post("/user/logout");
        return response.data;
    } catch (error) {
        throw error;
    }
};

// export const userVerifyRegisterOTPService = async (payload: { emailId: string, mobileNumber: string, otp: string }) => {
//     try {
//         const response = await API.post("/user/verify-otp", payload);
//         return response.data;
//     } catch (error) {
//         throw error;
//     }
// };

export const userVerifyOTPService = async (payload: { identifier: string, otp: string }) => {
    try {
        const response = await API.post("/user/verify-otp", payload);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const userResendOTPService = async (payload: { identifier: string }) => {
    const response = await API.post("/user/resend-otp", payload);
    return response.data;
};

// Get User
export const getUserDetailsService = async (userId: string) => {
    try {
        const response = await API.get(`/user/${userId}`);
        logger.log(response);
        return response.data;
    } catch (error) {
        throw error;
    }
};


export const userUpdateProfileService = async (userId: string, data: any) => {
    try {
        const response = await API.patch(`/user/update-profile/${userId}`, data);
        return response.data;
    } catch (error) {
        throw error;
    }
};  
