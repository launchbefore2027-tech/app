import axiosInstance from '@/utils/axiosInstance';

interface ReferralSummary {
  totalReferralEarnings: number;
  referralStats: {
    level1: { count: number; earnings: number };
    level2: { count: number; earnings: number };
    level3: { count: number; earnings: number };
  };
}

interface ReferralEarning {
  _id: string;
  amount: number;
  level: number;
  percentage: number;
  status: string;
  earnedAt: string;
  referredUserId: {
    _id: string;
    user_name: string;
    user_id: string;
    email_id: string;
  };
  sourceTransactionId: {
    _id: string;
    amount: number;
    upiReferenceId: string;
  };
  referralChain: string[];
}

interface ReferralStats {
  totalEarnings: number;
  directReferralEarnings: number;
  indirectReferralEarnings: number;
  earnings: ReferralEarning[];
}

interface ReferralStatistics {
  totalEarnings: number;
  referralCounts: {
    level1: number;
    level2: number;
    level3: number;
  };
  topPerformingReferrals: Array<{
    user: {
      id: string;
      name: string;
      userId: string;
    };
    totalGenerated: number;
    transactionCount: number;
  }>;
}

interface ChainEarnings {
  referredUser: {
    id: string;
    name: string;
    userId: string;
  };
  directEarnings: number;
  indirectEarnings: Array<{
    fromUser: {
      _id: string;
      user_name: string;
      user_id: string;
      email_id: string;
    };
    amount: number;
    level: number;
    date: string;
  }>;
  totalChainEarnings: number;
}

// Get all referral earnings for a user
export const getReferralEarnings = async (userId: string): Promise<{ success: boolean; data?: ReferralStats; message?: string }> => {
  try {
    const response = await axiosInstance.get(`/referral-earnings/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching referral earnings:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch referral earnings'
    };
  }
};

// Get referral statistics
export const getReferralStatistics = async (userId: string): Promise<{ success: boolean; data?: ReferralStatistics; message?: string }> => {
  try {
    const response = await axiosInstance.get(`/referral-earnings/${userId}/statistics`);
    return response.data;
  } catch (error) {
    console.error('Error fetching referral statistics:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch referral statistics'
    };
  }
};

// Get earnings from specific referral chain
export const getReferralChainEarnings = async (userId: string, referredUserId: string): Promise<{ success: boolean; data?: ChainEarnings; message?: string }> => {
  try {
    const response = await axiosInstance.get(`/referral-earnings/${userId}/chain/${referredUserId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching referral chain earnings:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch referral chain earnings'
    };
  }
};

// Get user referral summary from auth service
export const getUserReferralSummary = async (userId: string): Promise<{ success: boolean; data?: ReferralSummary; message?: string }> => {
  try {
    const response = await axiosInstance.get(`/user/${userId}/referral-summary`);
    return response.data;
  } catch (error) {
    console.error('Error fetching referral summary:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Failed to fetch referral summary'
    };
  }
};

export type {
  ReferralEarning,
  ReferralStats,
  ReferralStatistics,
  ChainEarnings,
  ReferralSummary
};
