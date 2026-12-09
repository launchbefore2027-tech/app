import API from "../utils/axiosInstance";

// Interface definitions
export interface FAQData {
  _id: string;
  question: string;
  answer: string;
  created_at: string;
  updated_at: string;
}

export interface FAQResponse {
  success: boolean;
  data: FAQData[];
}

// Get all active FAQs (for app users)
export const getActiveFAQs = async (): Promise<FAQResponse> => {
  try {
    const response = await API.get('/faq');
    return response.data;
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    throw error;
  }
};
