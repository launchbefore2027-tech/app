// Test data fixtures for route restriction tests

export const testRoutes = {
  protected: ['/home', '/tournaments', '/my-account', '/add-fund'],
  public: ['/login', '/register', '/verify-otp'],
  sensitive: ['/checkout', '/buy-tickets'],
};

export const testTokens = {
  valid: 'valid-jwt-token-12345',
  expired: 'expired-jwt-token-67890',
  invalid: 'invalid-token-format',
  malformed: { not: 'a-string' },
};

export const testUserStates = {
  verified: {
    id: 'test-user-id',
    verified: true,
    isVerified: true,
    is_mobile_verified: true,
    is_verified: true,
    mobile_number: '9876543210',
    email_id: 'test@example.com',
    amount_wallet: 100,
  },
  unverified: {
    id: 'test-user-id',
    verified: false,
    isVerified: false,
    is_mobile_verified: false,
    is_verified: false,
    mobile_number: '9876543210',
    email_id: 'test@example.com',
    amount_wallet: 100,
  },
  withBalance: {
    id: 'test-user-id',
    verified: true,
    amount_wallet: 100,
    mobile_number: '9876543210',
    email_id: 'test@example.com',
  },
  withoutBalance: {
    id: 'test-user-id',
    verified: true,
    amount_wallet: 0,
    mobile_number: '9876543210',
    email_id: 'test@example.com',
  },
  partialVerification: {
    id: 'test-user-id',
    verified: false,
    is_mobile_verified: true,
    amount_wallet: 100,
    mobile_number: '9876543210',
    email_id: 'test@example.com',
  },
};

export const authUserData = {
  valid: {
    id: 'test-user-id',
    token: testTokens.valid,
    email_id: 'test@example.com',
    mobile_number: '9876543210',
  },
  expired: {
    id: 'test-user-id',
    token: testTokens.expired,
    email_id: 'test@example.com',
    mobile_number: '9876543210',
  },
  invalid: {
    id: 'test-user-id',
    token: testTokens.invalid,
    email_id: 'test@example.com',
    mobile_number: '9876543210',
  },
};
