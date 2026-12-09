import API from '@/utils/axiosInstance';

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  message: string;
  user_id?: string; // Add optional user_id field
}

interface ContactResponse {
  success: boolean;
  message: string;
  data?: any;
}

export const submitContactForm = async (formData: ContactFormData): Promise<ContactResponse> => {
  try {
    const response = await API.post('/contact', formData);
    return response.data;
  } catch (error: any) {
    console.error('Error submitting contact form:', error);
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed to submit contact form. Please try again.',
    };
  }
};
