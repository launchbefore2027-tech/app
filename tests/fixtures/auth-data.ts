// Test data fixtures for authentication tests

export const validTestUser = {
  email: `test${Date.now()}@example.com`,
  mobile: `98765${Math.floor(1000 + Math.random() * 9000)}`,
  username: `testuser${Date.now()}`,
};

export const invalidTestData = {
  invalidEmail: 'invalid-email',
  invalidEmail2: 'test@',
  invalidEmail3: '@example.com',
  invalidMobileShort: '123',
  invalidMobileLong: '12345678901',
  shortUsername: 'ab',
  longUsername: 'a'.repeat(31),
  usernameWithSpecialChars: 'test@user#123',
  emailWithSpaces: 'test @example.com',
  emailUppercase: 'TEST@EXAMPLE.COM',
  mobileWithCountryCode: '+919876543210',
};

export const otpTestData = {
  validOTP: '123456',
  invalidOTP: '000000',
  incompleteOTP: '12345',
  otpWithLeadingZeros: '001234',
};

export const testScenarios = {
  register: {
    valid: {
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      username: validTestUser.username,
      termsAccepted: true,
      ageConfirmed: true,
    },
    invalidEmail: {
      email: invalidTestData.invalidEmail,
      mobile: validTestUser.mobile,
      username: validTestUser.username,
      termsAccepted: true,
      ageConfirmed: true,
    },
    invalidMobile: {
      email: validTestUser.email,
      mobile: invalidTestData.invalidMobileShort,
      username: validTestUser.username,
      termsAccepted: true,
      ageConfirmed: true,
    },
    noTerms: {
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      username: validTestUser.username,
      termsAccepted: false,
      ageConfirmed: true,
    },
    noAge: {
      email: validTestUser.email,
      mobile: validTestUser.mobile,
      username: validTestUser.username,
      termsAccepted: true,
      ageConfirmed: false,
    },
  },
  login: {
    validEmail: {
      identifier: validTestUser.email,
    },
    validMobile: {
      identifier: validTestUser.mobile,
    },
    invalidEmail: {
      identifier: invalidTestData.invalidEmail,
    },
    invalidMobile: {
      identifier: invalidTestData.invalidMobileShort,
    },
    unregisteredEmail: {
      identifier: 'unregistered@example.com',
    },
    unregisteredMobile: {
      identifier: '0000000000',
    },
  },
};
