// Clerk Authentication Types
export type ClerkOAuthStrategy = 'oauth';
export type ClerkEmailStrategy = 'email_code';
export type ClerkPhoneStrategy = 'phone_code';

export type ClerkOAuthProvider = 
  | 'google' 
  | 'apple' 
  | 'github' 
  | 'microsoft' 
  | 'facebook' 
  | 'twitter' 
  | 'discord'
  | 'tiktok'
  | 'linkedin';

export type StartAuthOptions = 
  | {
      strategy: ClerkOAuthStrategy;
      provider: ClerkOAuthProvider;
      scopes?: string[];
      redirectUrl?: string;
    }
  | {
      strategy: ClerkEmailStrategy;
      email: string;
    }
  | {
      strategy: ClerkPhoneStrategy;
      phone: string;
    };

// Clerk Session & User Types
export type ClerkSession = {
  id: string;
  userId: string;
  status: 'active' | 'ended' | 'removed' | 'revoked';
  lastActiveAt: number;
  expireAt: number;
  abandonAt: number;
  updatedAt: number;
  createdAt: number;
};

export type ClerkUser = {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  username?: string;
  primaryEmailAddressId?: string;
  primaryPhoneNumberId?: string;
  profileImageUrl?: string;
  imageUrl?: string;
  hasImage: boolean;
  emailAddresses: ClerkEmailAddress[];
  phoneNumbers: ClerkPhoneNumber[];
  web3Wallets: ClerkWeb3Wallet[];
  externalAccounts: ClerkExternalAccount[];
  createdAt: number;
  updatedAt: number;
  lastSignInAt?: number;
  banned: boolean;
  locked: boolean;
  lockoutExpiresInSeconds?: number;
  verificationAttemptsRemaining?: number;
  totpEnabled: boolean;
  backupCodeEnabled: boolean;
  twoFactorEnabled: boolean;
  publicMetadata: Record<string, any>;
  privateMetadata: Record<string, any>;
  unsafeMetadata: Record<string, any>;
};

export type ClerkEmailAddress = {
  id: string;
  emailAddress: string;
  verification: ClerkVerification;
  linkedTo: ClerkLinkedTo[];
};

export type ClerkPhoneNumber = {
  id: string;
  phoneNumber: string;
  reservedForSecondFactor: boolean;
  defaultSecondFactor: boolean;
  verification: ClerkVerification;
  linkedTo: ClerkLinkedTo[];
};

export type ClerkWeb3Wallet = {
  id: string;
  web3Wallet: string;
  verification: ClerkVerification;
};

export type ClerkExternalAccount = {
  id: string;
  provider: string;
  identificationId: string;
  externalId: string;
  approvedScopes: string;
  emailAddress?: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
  username?: string;
  publicMetadata: Record<string, any>;
  label?: string;
  verification: ClerkVerification;
};

export type ClerkVerification = {
  status: 'verified' | 'unverified' | 'transferable';
  strategy: string;
  attempts?: number;
  expireAt?: number;
  error?: ClerkVerificationError;
};

export type ClerkVerificationError = {
  code: string;
  longMessage: string;
  message: string;
};

export type ClerkLinkedTo = {
  type: string;
  id: string;
};

// Authentication Results
export type AuthResult = 
  | { status: 'complete'; session: ClerkSession; user: ClerkUser }
  | { status: 'aborted' }
  | { status: 'error'; code: string; message: string; longMessage?: string };

// Token Management
export type GetTokenOptions = {
  template?: string;
  forceRefresh?: boolean;
  skipCache?: boolean;
};

export type TokenCacheEntry = {
  token: string;
  issuedAt: number;
  expiresAt: number;
  template: string;
};

// Secure Storage Options
export type SecureStorageOptions = {
  requireBiometrics?: boolean;
  accessGroup?: string; // iOS only
  biometricPromptTitle?: string;
  biometricPromptSubtitle?: string;
  biometricPromptDescription?: string;
};

// Configuration
export type ClerkConfig = {
  publishableKey: string;
  frontendApiUrl?: string;
  proxyUrl?: string;
  domain?: string;
  isSatellite?: boolean;
  clerkJSVersion?: string;
  telemetry?: {
    disabled?: boolean;
    debug?: boolean;
  };
};

// Events
export type ClerkModuleEvents = {
  authChanged: (payload: { isSignedIn: boolean; session: ClerkSession | null; user: ClerkUser | null }) => void;
  tokenChanged: (payload: { token: string | null; isValid: boolean }) => void;
  userChanged: (payload: { user: ClerkUser | null }) => void;
  sessionChanged: (payload: { session: ClerkSession | null }) => void;
  error: (payload: { code: string; message: string; longMessage?: string }) => void;
};
