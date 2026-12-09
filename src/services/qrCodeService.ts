import API from "../utils/axiosInstance";

export interface QRCodeModel {
    _id: string;
    account_holder_name: string;
    admin_name: string;
    upi_id: string;
    description: string;
    image_path: string;
    is_primary: boolean;
    status: 'ACTIVE' | 'INACTIVE';
    created_by: string;
    updated_by?: string;
    created_at: string;
    updated_at: string;
}

export const getPrimaryQRCode = async (): Promise<{ success: boolean; data: QRCodeModel }> => {
    try {
        const response = await API.get("/qr-codes/primary");
        return response.data;
    } catch (error) {
        console.error("Error fetching primary QR code:", error);
        throw error;
    }
};
