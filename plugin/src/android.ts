import { 
  ConfigPlugin, 
  withAndroidManifest, 
  withGradleProperties,
  AndroidConfig,
  AndroidManifest 
} from '@expo/config-plugins';

interface AndroidClerkOptions {
  scheme: string;
  callbackDomain?: string;
  useAuthTab?: boolean;
  schemePath?: string;
  packageName?: string;
}

export const withClerkAndroid: ConfigPlugin<AndroidClerkOptions> = (config, options) => {
  const {
    scheme,
    callbackDomain,
    useAuthTab = true,
    schemePath = '/clerk/callback',
    packageName,
  } = options;

  // Configure Android Manifest with intent filters
  config = withAndroidManifest(config, (config) => {
    const packageName = AndroidConfig.Package.getPackage(config) || options.packageName;
    
    if (!packageName) {
      throw new Error('Could not determine Android package name for Clerk plugin');
    }

    const mainActivity = AndroidConfig.Manifest.getMainActivityOrThrow(config.modResults);

    // Add custom scheme intent filter
    const schemeIntentFilter = {
      action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
      category: [
        { $: { 'android:name': 'android.intent.category.DEFAULT' } },
        { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
      ],
      data: [{ 
        $: { 
          'android:scheme': scheme,
          'android:host': 'clerk',
          'android:path': schemePath,
        } 
      }],
    };

    // Ensure intent-filter array exists
    if (!mainActivity['intent-filter']) {
      mainActivity['intent-filter'] = [];
    }

    // Check if scheme intent filter already exists
    const hasSchemeFilter = mainActivity['intent-filter'].some((filter: any) =>
      filter.data?.some((data: any) => data.$?.['android:scheme'] === scheme)
    );

    if (!hasSchemeFilter) {
      mainActivity['intent-filter'].push(schemeIntentFilter);
    }

    // Add App Links intent filter if callbackDomain is provided
    if (callbackDomain) {
      const appLinksIntentFilter = {
        $: { 'android:autoVerify': 'true' },
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        category: [
          { $: { 'android:name': 'android.intent.category.DEFAULT' } },
          { $: { 'android:name': 'android.intent.category.BROWSABLE' } },
        ],
        data: [{ 
          $: { 
            'android:scheme': 'https',
            'android:host': callbackDomain,
            'android:path': schemePath,
          } 
        }],
      };

      // Check if App Links intent filter already exists
      const hasAppLinksFilter = mainActivity['intent-filter'].some((filter: any) =>
        filter.data?.some((data: any) => 
          data.$?.['android:scheme'] === 'https' && 
          data.$?.['android:host'] === callbackDomain
        )
      );

      if (!hasAppLinksFilter) {
        mainActivity['intent-filter'].push(appLinksIntentFilter);
      }
    }

    return config;
  });

  // Add required dependencies and properties
  config = withGradleProperties(config, (config) => {
    // Ensure minimum SDK version for Chrome Custom Tabs
    return AndroidConfig.Properties.addProperty(
      config,
      'android.minSdkVersion',
      '23'
    );
  });

  return config;
};

/**
 * Helper to add Chrome Custom Tabs dependencies
 */
export const withCustomTabsDependencies: ConfigPlugin = (config) => {
  return config; // Dependencies would be added via gradle modifications
};