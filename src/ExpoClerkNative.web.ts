import { registerWebModule, NativeModule } from 'expo';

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

class ExpoClerkNative extends NativeModule<ClerkModuleEvents> {
  private config: ClerkConfig | null = null;

  // Configuration
  async configure(config: ClerkConfig): Promise<void> {
    this.config = config;
    // Web implementation would typically load Clerk's JS SDK here
    console.warn('ExpoClerkNative: Web implementation not yet complete. Use native platforms for full functionality.');
  }

  // Authentication Flow
  async startAuth(options: StartAuthOptions): Promise<AuthResult> {
    if (!this.config) {
      return { status: 'error', code: 'not_configured', message: 'Clerk not configured' };
    }
    
    // Web implementation would use Clerk's JS SDK or popup-based OAuth
    return { 
      status: 'error', 
      code: 'web_not_implemented', 
      message: 'Web authentication flow not yet implemented. Use native platforms.' 
    };
  }

  async signOut(): Promise<void> {
    // Clear web session storage
    localStorage.removeItem('clerk_session');
    localStorage.removeItem('clerk_user');
    localStorage.removeItem('clerk_token_cache');
  }

  // Session Management
  async getSession(): Promise<ClerkSession | null> {
    const stored = localStorage.getItem('clerk_session');
    return stored ? JSON.parse(stored) : null;
  }

  async isSessionValid(): Promise<boolean> {
    const session = await this.getSession();
    if (!session) return false;
    
    const now = Date.now();
    return now < session.expireAt;
  }

  // User Management
  async getUser(): Promise<ClerkUser | null> {
    const stored = localStorage.getItem('clerk_user');
    return stored ? JSON.parse(stored) : null;
  }

  // Token Management
  async getToken(options?: GetTokenOptions): Promise<string | null> {
    const cacheKey = `clerk_token_${options?.template || 'default'}`;
    const cached = localStorage.getItem(cacheKey);
    
    if (cached && !options?.forceRefresh && !options?.skipCache) {
      const tokenCache = JSON.parse(cached);
      const now = Date.now();
      
      // Return cached token if it expires in more than 15 seconds
      if (tokenCache.expiresAt - now > 15000) {
        return tokenCache.token;
      }
    }
    
    // Web implementation would refresh token via Clerk's Frontend API
    return null;
  }

  // Lifecycle & State
  async onAppStateChange(state: 'active' | 'background' | 'inactive'): Promise<void> {
    if (state === 'active') {
      // Refresh session when app becomes active
      await this.refreshSession();
    }
  }

  async refreshSession(): Promise<ClerkSession | null> {
    // Web implementation would call Clerk's Frontend API to refresh session
    return await this.getSession();
  }

  // Secure Storage (Web uses localStorage - less secure than native)
  async storeSecurely(key: string, value: string, options?: SecureStorageOptions): Promise<void> {
    localStorage.setItem(`clerk_secure_${key}`, value);
  }

  async retrieveSecurely(key: string, options?: SecureStorageOptions): Promise<string | null> {
    return localStorage.getItem(`clerk_secure_${key}`);
  }

  async deleteSecurely(key: string): Promise<void> {
    localStorage.removeItem(`clerk_secure_${key}`);
  }

  async clearAllSecureData(): Promise<void> {
    const keys = Object.keys(localStorage).filter(key => key.startsWith('clerk_'));
    keys.forEach(key => localStorage.removeItem(key));
  }

  // Utility Methods
  async generatePKCE(): Promise<{ codeVerifier: string; codeChallenge: string }> {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    const codeVerifier = btoa(String.fromCharCode(...array))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    const codeChallenge = btoa(String.fromCharCode(...new Uint8Array(digest)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    return { codeVerifier, codeChallenge };
  }

  async parseCallbackUrl(url: string): Promise<{ code?: string; error?: string; state?: string }> {
    const urlObj = new URL(url);
    const params = new URLSearchParams(urlObj.search);
    return {
      code: params.get('code') || undefined,
      error: params.get('error') || undefined,
      state: params.get('state') || undefined,
    };
  }

  // Environment Info
  async getEnvironmentInfo(): Promise<{ 
    frontendApi: string; 
    publishableKey: string; 
    domain?: string; 
    proxyUrl?: string; 
  }> {
    if (!this.config) {
      throw new Error('Clerk not configured');
    }

    return {
      frontendApi: this.config.frontendApiUrl || 'https://clerk.your-app.com',
      publishableKey: this.config.publishableKey,
      domain: this.config.domain,
      proxyUrl: this.config.proxyUrl,
    };
  }
}

export default registerWebModule(ExpoClerkNative, 'ExpoClerkNative');
