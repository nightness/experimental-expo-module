import { 
  ConfigPlugin, 
  withInfoPlist, 
  withEntitlementsPlist,
  InfoPlist,
  EntitlementsPlist 
} from '@expo/config-plugins';

interface IOSClerkOptions {
  scheme: string;
  callbackDomain?: string;
  ephemeral?: boolean;
  appBoundDomains?: string[];
  schemePath?: string;
}

export const withClerkIOS: ConfigPlugin<IOSClerkOptions> = (config, options) => {
  const {
    scheme,
    callbackDomain,
    ephemeral = true,
    appBoundDomains = [],
    schemePath = '/clerk/callback',
  } = options;

  // Configure URL schemes in Info.plist
  config = withInfoPlist(config, (config) => {
    const urlSchemes = config.modResults.CFBundleURLTypes || [];
    
    // Find existing Clerk URL scheme or create new one
    let clerkScheme = urlSchemes.find((urlType: any) =>
      urlType.CFBundleURLSchemes?.includes(scheme)
    );
    
    if (!clerkScheme) {
      clerkScheme = {
        CFBundleURLName: `${scheme}.clerk.auth`,
        CFBundleURLSchemes: [scheme],
      };
      urlSchemes.push(clerkScheme);
    }

    config.modResults.CFBundleURLTypes = urlSchemes;

    // Add Face ID usage description if not present
    if (!config.modResults.NSFaceIDUsageDescription) {
      config.modResults.NSFaceIDUsageDescription = 
        'This app uses Face ID for secure authentication and to protect your account.';
    }

    return config;
  });

  // Configure Associated Domains for Universal Links
  if (callbackDomain) {
    config = withEntitlementsPlist(config, (config) => {
      const domains = config.modResults['com.apple.developer.associated-domains'] || [];
      const appLinkDomain = `applinks:${callbackDomain}`;
      
      if (!domains.includes(appLinkDomain)) {
        domains.push(appLinkDomain);
      }

      // Add app-bound domains for enhanced security (iOS 14+)
      if (appBoundDomains.length > 0) {
        const webCredentialDomains = config.modResults['com.apple.developer.web-credentials'] || [];
        appBoundDomains.forEach(domain => {
          const webCredDomain = `webcredentials:${domain}`;
          if (!webCredentialDomains.includes(webCredDomain)) {
            webCredentialDomains.push(webCredDomain);
          }
        });
        config.modResults['com.apple.developer.web-credentials'] = webCredentialDomains;
        
        // Add app-bound domains entitlement
        config.modResults['com.apple.developer.web-browser.app-bound-domains'] = appBoundDomains;
      }

      config.modResults['com.apple.developer.associated-domains'] = domains;
      return config;
    });
  }

  return config;
};

/**
 * Helper to add custom domains to Info.plist for app-bound domain restrictions
 */
export const withAppBoundDomains: ConfigPlugin<{ domains: string[] }> = (config, { domains }) => {
  return withInfoPlist(config, (config) => {
    // Add app-bound domains to restrict web browsing to specific domains
    config.modResults.WKAppBoundDomains = domains;
    return config;
  });
};