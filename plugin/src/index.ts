import { ConfigPlugin, createRunOncePlugin } from '@expo/config-plugins';
import { withClerkAndroid } from './android';
import { withClerkIOS } from './ios';

export interface ClerkPluginOptions {
  /**
   * Custom URL scheme for OAuth redirects (e.g., "myapp")
   * This will create URLs like "myapp://clerk/callback"
   */
  scheme?: string;
  
  /**
   * Domain for App Links / Universal Links (e.g., "auth.myapp.com")
   * This will handle URLs like "https://auth.myapp.com/clerk/callback"
   */
  callbackDomain?: string;
  
  /**
   * iOS-specific configuration
   */
  ios?: {
    /**
     * Whether to use ephemeral web browser sessions for OAuth
     * @default true
     */
    ephemeral?: boolean;
    
    /**
     * App-bound domains for enhanced security (iOS 14+)
     * These domains will be treated as first-party for authentication
     */
    appBoundDomains?: string[];
    
    /**
     * Custom URL scheme path (defaults to "/clerk/callback")
     */
    schemePath?: string;
  };
  
  /**
   * Android-specific configuration
   */
  android?: {
    /**
     * Whether to use Chrome Custom Tabs Auth Tab (recommended)
     * Falls back to standard Custom Tabs if unavailable
     * @default true
     */
    useAuthTab?: boolean;
    
    /**
     * Custom URL scheme path (defaults to "/clerk/callback")
     */
    schemePath?: string;
    
    /**
     * Package name for intent filters (auto-detected if not provided)
     */
    packageName?: string;
  };
}

const withClerk: ConfigPlugin<ClerkPluginOptions> = (config, options = {}) => {
  const {
    scheme = 'clerk',
    callbackDomain,
    ios = {},
    android = {},
  } = options;

  // Apply iOS configurations
  config = withClerkIOS(config, {
    scheme,
    callbackDomain,
    ...ios,
  });

  // Apply Android configurations
  config = withClerkAndroid(config, {
    scheme,
    callbackDomain,
    ...android,
  });

  return config;
};

export default createRunOncePlugin(withClerk, 'expo-clerk-native');