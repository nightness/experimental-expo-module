import { NativeModule, requireNativeModule } from 'expo';

import { 
  ClerkModuleEvents,
  StartAuthOptions,
  AuthResult,
  ClerkSession,
  ClerkUser,
  ClerkConfig,
  GetTokenOptions,
  SecureStorageOptions
} from './ExpoClerkNative.types';

declare class ExpoClerkNative extends NativeModule<ClerkModuleEvents> {
  // Configuration
  configure(config: ClerkConfig): Promise<void>;
  
  // Authentication Flow
  startAuth(options: StartAuthOptions): Promise<AuthResult>;
  signOut(): Promise<void>;
  
  // Session Management  
  getSession(): Promise<ClerkSession | null>;
  isSessionValid(): Promise<boolean>;
  
  // User Management
  getUser(): Promise<ClerkUser | null>;
  
  // Token Management
  getToken(options?: GetTokenOptions): Promise<string | null>;
  
  // Lifecycle & State
  onAppStateChange(state: 'active' | 'background' | 'inactive'): Promise<void>;
  refreshSession(): Promise<ClerkSession | null>;
  
  // Secure Storage (Internal - used by the module)
  storeSecurely(key: string, value: string, options?: SecureStorageOptions): Promise<void>;
  retrieveSecurely(key: string, options?: SecureStorageOptions): Promise<string | null>;
  deleteSecurely(key: string): Promise<void>;
  clearAllSecureData(): Promise<void>;
  
  // Utility Methods
  generatePKCE(): Promise<{ codeVerifier: string; codeChallenge: string }>;
  parseCallbackUrl(url: string): Promise<{ code?: string; error?: string; state?: string }>;
  
  // Environment Info
  getEnvironmentInfo(): Promise<{ 
    frontendApi: string; 
    publishableKey: string; 
    domain?: string; 
    proxyUrl?: string; 
  }>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ExpoClerkNative>('ExpoClerkNative');
