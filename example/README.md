# Expo Clerk Native - Example App

This example demonstrates how to use the **expo-clerk-native** SDK for authentication in your Expo app.

---

## 🚀 **Quick Setup**

### **1. Install Dependencies**

```bash
cd example
npm install
```

### **2. Set Up Clerk Account**

1. **Create a Clerk Application**:
   - Go to [clerk.com](https://clerk.com) and create an account
   - Create a new application
   - Choose your preferred OAuth providers (Google, GitHub, etc.)

2. **Get Your Keys**:
   - Copy your **Publishable Key** from the Clerk dashboard
   - Copy your **Frontend API URL** (looks like `https://clerk-xxxxx.clerk.accounts.dev`)

3. **Configure Redirect URLs**:
   Add these redirect URLs to your Clerk application:
   ```
   myapp://clerk/callback
   https://auth.myapp.com/clerk/callback
   ```
   *(Replace "myapp" and "auth.myapp.com" with your actual scheme/domain)*

### **3. Configure the Example App**

Update the Clerk configuration in `App.tsx`:

```typescript
// Replace these values with your actual Clerk configuration
const CLERK_CONFIG: ClerkConfig = {
  publishableKey: 'pk_test_your-actual-publishable-key-here',
  frontendApiUrl: 'https://your-actual-frontend-api.clerk.accounts.dev',
  // Optional: for development
  // proxyUrl: 'https://your-proxy.com',
  // domain: 'your-app.com',
};
```

### **4. Set Up App Configuration**

Create or update your `app.json`:

```json
{
  "expo": {
    "name": "Clerk Native Example",
    "slug": "clerk-native-example",
    "version": "1.0.0",
    "orientation": "portrait",
    "platforms": ["ios", "android"],
    "plugins": [
      [
        "expo-clerk-native",
        {
          "scheme": "myapp",
          "callbackDomain": "auth.myapp.com",
          "ios": {
            "ephemeral": true,
            "appBoundDomains": ["clerk.com"]
          },
          "android": {
            "useAuthTab": true
          }
        }
      ]
    ],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.yourcompany.clerknativeexample"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "package": "com.yourcompany.clerknativeexample"
    }
  }
}
```

### **5. Generate Native Code**

```bash
npx expo prebuild --clean
```

### **6. Run the App**

```bash
# iOS (requires macOS + Xcode)
npx expo run:ios

# Android
npx expo run:android

# Or use EAS development builds
npx expo start --dev-client
```

---

## 🔧 **Detailed Configuration**

### **Clerk Dashboard Setup**

1. **OAuth Providers**:
   - Enable the providers you want to use (Google, Apple, GitHub, etc.)
   - Configure each provider with your OAuth app credentials
   - Set appropriate scopes for each provider

2. **Redirect URLs**:
   - **Custom Scheme**: `myapp://clerk/callback`
   - **Universal/App Links**: `https://auth.myapp.com/clerk/callback`
   - Replace `myapp` and `auth.myapp.com` with your actual values

3. **Allowed Origins** (for development):
   - Add `http://localhost:3000` if using Expo web
   - Add your development domain if using a proxy

### **App Configuration Options**

The config plugin supports these options:

```typescript
{
  "scheme": "myapp",                    // Your custom URL scheme
  "callbackDomain": "auth.myapp.com",   // Your domain for App/Universal Links
  
  "ios": {
    "ephemeral": true,                  // Use ephemeral browser sessions
    "appBoundDomains": ["clerk.com"],   // Enhanced security domains (iOS 14+)
    "schemePath": "/clerk/callback"     // Custom callback path
  },
  
  "android": {
    "useAuthTab": true,                 // Use Chrome Custom Tabs Auth Tab
    "schemePath": "/clerk/callback",    // Custom callback path
    "packageName": "com.your.app"       // Override package name
  }
}
```

### **Environment Variables** (Optional)

You can also use environment variables for sensitive configuration:

```bash
# .env
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your-key-here
EXPO_PUBLIC_CLERK_FRONTEND_API=https://your-api.clerk.accounts.dev
```

Then in your `App.tsx`:

```typescript
const CLERK_CONFIG: ClerkConfig = {
  publishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!,
  frontendApiUrl: process.env.EXPO_PUBLIC_CLERK_FRONTEND_API,
};
```

---

## 🧪 **Testing the Example**

### **Available Features**

The example app demonstrates:

1. **OAuth Sign-In**: Test with Google, Apple, GitHub, Microsoft, Facebook, Discord
2. **Session Management**: View session details, check validity, refresh sessions
3. **User Profile**: Display user information, email addresses, 2FA status
4. **JWT Tokens**: Get tokens, refresh tokens, use template tokens
5. **PKCE Generation**: Test PKCE code generation for OAuth security
6. **Event Handling**: Real-time auth state, token, and user change events

### **Testing Steps**

1. **Launch the app** and verify it shows "Clerk Native SDK"
2. **Tap a provider button** (e.g., "Sign in with Google")
3. **Complete OAuth flow** in the native browser
4. **Verify user data** appears in the authenticated view
5. **Test token refresh** using the "Refresh Token" button
6. **Test sign out** and verify the app returns to the sign-in screen

### **Troubleshooting**

**Common Issues:**

1. **"Configuration Error"**: 
   - Verify your publishable key is correct
   - Check that the frontend API URL is valid

2. **OAuth redirect fails**:
   - Ensure redirect URLs are configured in Clerk dashboard
   - Check that your URL scheme matches the plugin configuration
   - Run `npx expo prebuild --clean` after changing plugin config

3. **"Web implementation not complete"**:
   - This is expected - the web version is a fallback
   - Use iOS/Android for full functionality

4. **Build errors**:
   - Make sure you ran `npx expo prebuild` after plugin changes
   - Clear Metro cache: `npx expo start --clear`
   - For iOS, ensure Xcode and CocoaPods are properly installed

**Debug Mode:**

Enable detailed logging by adding this to your Clerk config:

```typescript
const CLERK_CONFIG: ClerkConfig = {
  // ... other config
  telemetry: {
    debug: true,
    disabled: false
  }
};
```

---

## 📱 **Platform-Specific Notes**

### **iOS**

- **Requirements**: iOS 15+ for ASWebAuthenticationSession
- **Xcode**: Required for iOS builds and testing
- **Simulator**: OAuth flows work in iOS Simulator
- **Universal Links**: Requires app-site-association file on your domain

### **Android**

- **Requirements**: API 26+ (Android 8.0) for Chrome Custom Tabs Auth Tab
- **Chrome**: Ensure Chrome is installed for optimal experience
- **Emulator**: OAuth flows work in Android Emulator
- **App Links**: Requires assetlinks.json file on your domain

---

## 🔗 **Additional Resources**

- **Clerk Documentation**: [clerk.com/docs](https://clerk.com/docs)
- **Expo Config Plugins**: [docs.expo.dev/config-plugins](https://docs.expo.dev/config-plugins/introduction/)
- **ASWebAuthenticationSession**: [Apple Developer Docs](https://developer.apple.com/documentation/authenticationservices/aswebauthenticationsession)
- **Chrome Custom Tabs**: [Android Developer Docs](https://developer.chrome.com/docs/android/custom-tabs/)

---

## 💡 **Next Steps**

After getting the example running:

1. **Integrate into your app**: Copy the authentication patterns to your project
2. **Customize the UI**: Build your own sign-in/sign-up screens
3. **Add API calls**: Use the JWT tokens to call your backend APIs
4. **Handle edge cases**: Add proper error handling and loading states
5. **Deploy**: Build and deploy your app with EAS Build

---

**Need help?** Check out the main [expo-clerk-native README](../README.md) or open an issue on GitHub.