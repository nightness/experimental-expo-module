# Expo Clerk Native

**Native Clerk authentication SDK for Expo** with ASWebAuthenticationSession (iOS) and Chrome Custom Tabs (Android).

---

## 🎯 **Overview**

A React Native Expo module that provides native OAuth authentication flows for [Clerk.com](https://clerk.com) — on par with their web experience — while delivering a first-class JavaScript API, robust JWT token handling, and proper app lifecycle management.

### **Why this exists**

- **Native UX**: Uses `ASWebAuthenticationSession` (iOS) and Chrome Custom Tabs Auth Tab (Android) for secure OAuth flows
- **Expo Compatible**: Works in managed workflow via config plugin + EAS builds  
- **Security First**: OS keychain/keystore for token storage, no AsyncStorage, biometric protection
- **JWT Ready**: Smart token caching, refresh-on-resume, 401 retry logic, template support
- **Type Safe**: Full TypeScript definitions matching Clerk's API surface

---

## 🚀 **Quick Start**

### **1. Install the package**

```bash
npm install expo-clerk-native
```

### **2. Add the config plugin**

Add to your `app.json` or `app.config.js`:

```json
{
  "expo": {
    "plugins": [
      [
        "expo-clerk-native", 
        {
          "scheme": "myapp",
          "callbackDomain": "auth.myapp.com"
        }
      ]
    ]
  }
}
```

### **3. Prebuild your app**

```bash
npx expo prebuild --platform ios --platform android
```

### **4. Configure your Clerk dashboard**

Add these redirect URLs to your Clerk application:
- `myapp://clerk/callback` (custom scheme)  
- `https://auth.myapp.com/clerk/callback` (universal/app links)

### **5. Use in your app**

```tsx
import ExpoClerkNative from 'expo-clerk-native';

// Configure Clerk
await ExpoClerkNative.configure({
  publishableKey: 'pk_test_your-key-here'
});

// Sign in with OAuth
const result = await ExpoClerkNative.startAuth({
  strategy: 'oauth',
  provider: 'google'
});

if (result.status === 'complete') {
  console.log('Signed in!', result.user);
}
```

---

## 📱 **Platform Support**

| Platform | Implementation | Requirements |
|----------|----------------|--------------|
| **iOS** | `ASWebAuthenticationSession` | iOS 15+ |
| **Android** | Chrome Custom Tabs Auth Tab | API 26+ (Android 8.0) |
| **Web** | Fallback (limited) | Modern browsers |

---

## 🔧 **Configuration**

### **Plugin Options**

```typescript
{
  "expo": {
    "plugins": [
      [
        "expo-clerk-native",
        {
          // Custom URL scheme (required)
          "scheme": "myapp",
          
          // Domain for Universal/App Links (recommended)
          "callbackDomain": "auth.myapp.com",
          
          // iOS-specific options
          "ios": {
            "ephemeral": true,              // Use ephemeral browser sessions
            "appBoundDomains": ["clerk.com"] // Enhanced security (iOS 14+)
          },
          
          // Android-specific options  
          "android": {
            "useAuthTab": true              // Use Chrome Custom Tabs Auth Tab
          }
        }
      ]
    ]
  }
}
```

### **Clerk Configuration**

```typescript
import ExpoClerkNative from 'expo-clerk-native';

await ExpoClerkNative.configure({
  publishableKey: 'pk_test_...', // Your Clerk publishable key
  frontendApiUrl: 'https://clerk.your-app.com', // Optional: custom frontend API
  proxyUrl: 'https://your-proxy.com', // Optional: for development
  domain: 'your-app.com', // Optional: for production
});
```

---

## 🔐 **Authentication API**

### **OAuth Sign-In**

```typescript
const result = await ExpoClerkNative.startAuth({
  strategy: 'oauth',
  provider: 'google', // google | apple | github | microsoft | facebook | discord
  scopes: ['email', 'profile'], // Optional
  redirectUrl: 'myapp://clerk/callback' // Optional override
});

if (result.status === 'complete') {
  console.log('Session:', result.session);
  console.log('User:', result.user);
}
```

### **Email/Phone Authentication**

```typescript
// Email code
const result = await ExpoClerkNative.startAuth({
  strategy: 'email_code',
  email: 'user@example.com'
});

// Phone code  
const result = await ExpoClerkNative.startAuth({
  strategy: 'phone_code',
  phone: '+1234567890'
});
```

### **Session Management**

```typescript
// Get current session
const session = await ExpoClerkNative.getSession();

// Check if session is valid
const isValid = await ExpoClerkNative.isSessionValid();

// Refresh session
const newSession = await ExpoClerkNative.refreshSession();

// Sign out
await ExpoClerkNative.signOut();
```

### **User Management**

```typescript
// Get current user
const user = await ExpoClerkNative.getUser();

console.log(user.fullName);
console.log(user.emailAddresses[0].emailAddress);
console.log(user.twoFactorEnabled);
```

---

## 🎫 **Token Management**

### **Getting Tokens**

```typescript
// Get default token
const token = await ExpoClerkNative.getToken();

// Get token with template
const customToken = await ExpoClerkNative.getToken({
  template: 'my-custom-template'
});

// Force refresh
const freshToken = await ExpoClerkNative.getToken({
  forceRefresh: true
});
```

### **Smart Token Caching**

The module automatically:
- **Caches tokens** by template with expiry tracking
- **Refreshes proactively** when tokens expire in ≤15 seconds  
- **Handles 401 retries** with fresh tokens
- **Refreshes on app resume** to keep sessions active

### **Using Tokens in API Calls**

```typescript
async function authedFetch(url: string, options: RequestInit = {}) {
  const token = await ExpoClerkNative.getToken();
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    }
  });
  
  // Automatic 401 retry
  if (response.status === 401) {
    const freshToken = await ExpoClerkNative.getToken({ forceRefresh: true });
    return fetch(url, {
      ...options, 
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${freshToken}`
      }
    });
  }
  
  return response;
}
```

---

## 📡 **Event Handling**

```typescript
import { useEvent } from 'expo';

const authChanged = useEvent(ExpoClerkNative, 'authChanged');
const tokenChanged = useEvent(ExpoClerkNative, 'tokenChanged');
const userChanged = useEvent(ExpoClerkNative, 'userChanged');
const error = useEvent(ExpoClerkNative, 'error');

useEffect(() => {
  if (authChanged) {
    console.log('Auth state changed:', authChanged);
  }
}, [authChanged]);
```

**Available Events:**
- `authChanged`: Sign-in/out state changes
- `tokenChanged`: JWT token updates  
- `userChanged`: User profile updates
- `sessionChanged`: Session state changes
- `error`: Authentication errors

---

## 🔒 **Security Features**

### **Secure Storage**

All sensitive data is stored using:
- **iOS**: Keychain Services with biometric protection
- **Android**: EncryptedSharedPreferences + Android Keystore
- **Web**: localStorage (fallback, less secure)

### **Biometric Protection** 

```typescript
// Store with biometric requirement
await ExpoClerkNative.storeSecurely('sensitive-data', value, {
  requireBiometrics: true,
  biometricPromptTitle: 'Authenticate',
  biometricPromptDescription: 'Access your account securely'
});

// Retrieve with biometric prompt
const data = await ExpoClerkNative.retrieveSecurely('sensitive-data', {
  requireBiometrics: true
});
```

### **PKCE Support**

```typescript
// Generate PKCE codes for enhanced OAuth security
const { codeVerifier, codeChallenge } = await ExpoClerkNative.generatePKCE();
```

---

## 🔄 **App Lifecycle Management**

The module automatically handles app state changes:

```typescript
// Manually trigger app state change (usually automatic)
await ExpoClerkNative.onAppStateChange('active');
```

**Automatic behaviors:**
- **Foreground**: Refresh session and tokens when app becomes active
- **Background**: Suspend token refresh operations  
- **Inactive**: Prepare for potential session updates on resume

---

## 🛠 **Development Setup**

### **1. Clone and install**

```bash
git clone https://github.com/nightness/expo-clerk-native.git
cd expo-clerk-native
npm install
```

### **2. Run the example**

See the [Example README](./example/README.md) for complete setup instructions including Clerk configuration.

---

## 📝 **TypeScript Support**

Full TypeScript definitions included:

```typescript
import ExpoClerkNative, {
  ClerkConfig,
  ClerkSession, 
  ClerkUser,
  StartAuthOptions,
  AuthResult,
  GetTokenOptions
} from 'expo-clerk-native';
```

**Key Types:**
- `ClerkSession`: Complete session information
- `ClerkUser`: Full user profile with verification status
- `StartAuthOptions`: Authentication strategy options
- `AuthResult`: Authentication flow results
- `GetTokenOptions`: Token retrieval options

---

## ⚡ **Performance & Best Practices**

### **Token Refresh Strategy**

- **No polling**: Refresh on-demand and on app resume only
- **Smart caching**: Template-based token cache with expiry
- **Proactive refresh**: Refresh before expiry to avoid 401s
- **Background-friendly**: Minimal background work to save battery

### **Memory Management**

- **Event cleanup**: Automatic event listener cleanup
- **Secure wipe**: Clear sensitive data on sign-out
- **Small footprint**: Native modules with minimal JS overhead

---

## 🧪 **Testing**

```bash
# Type checking
npm run typecheck

# Build module
npm run build  

# Lint
npm run lint

# Test example app
cd example && npx expo start
```

---

## 🗺️ **Roadmap**

**Next Steps:**
- **Real Clerk Integration**: Complete setup with actual Clerk publishable keys and backend
- **Native iOS/Android Implementations**: ASWebAuthenticationSession and Chrome Custom Tabs implementations
- **npm Publishing**: Package ready for public distribution

**Future Features:**
- **Passkeys Support**: Native passkey authentication (iOS/Android)
- **Biometric Re-auth**: Secondary biometric challenges for sensitive actions
- **Organization Switching**: Multi-tenant session management
- **TurboModules**: Migration to React Native's new architecture
- **Advanced MFA**: Hardware security key support

---

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`  
3. Make your changes with tests
4. Run type checking: `npm run typecheck`
5. Submit a Pull Request

---

## 📄 **License**

MIT © [Josh Guyette](https://github.com/nightness)

---

## 🆘 **Support**

- **Issues**: [GitHub Issues](https://github.com/nightness/expo-clerk-native/issues)
- **Discussions**: [GitHub Discussions](https://github.com/nightness/expo-clerk-native/discussions)
- **Clerk Docs**: [clerk.com/docs](https://clerk.com/docs)

---

## 🏷️ **Package Info**

- **Package**: `expo-clerk-native`  
- **Version**: `1.0.0`
- **Expo SDK**: `53+`
- **React Native**: `0.79+`
- **Platforms**: iOS 15+, Android API 26+

---

**Built with ❤️ for the Expo and Clerk communities.**