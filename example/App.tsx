import React, { useState, useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useEvent } from 'expo';
import ExpoClerkNative from 'expo-clerk-native';
import { 
  StartAuthOptions, 
  AuthResult, 
  ClerkSession, 
  ClerkUser,
  ClerkConfig,
  ClerkOAuthProvider 
} from 'expo-clerk-native';
import { 
  Alert, 
  Button, 
  SafeAreaView, 
  ScrollView, 
  Text, 
  View, 
  ActivityIndicator,
  Image,
  TouchableOpacity,
  StyleSheet 
} from 'react-native';

// Clerk Configuration
const CLERK_CONFIG: ClerkConfig = {
  publishableKey: 'pk_test_your-publishable-key-here', // Replace with your Clerk publishable key
  frontendApiUrl: 'https://clerk.your-app.com', // Replace with your Clerk frontend API URL
  // proxyUrl: 'https://your-proxy.com', // Optional: for development
  // domain: 'your-app.com', // Optional: for production
};

// Available OAuth providers
const OAUTH_PROVIDERS: ClerkOAuthProvider[] = [
  'google',
  'apple', 
  'github',
  'microsoft',
  'facebook',
  'discord'
];

export default function App() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [currentSession, setCurrentSession] = useState<ClerkSession | null>(null);
  const [currentUser, setCurrentUser] = useState<ClerkUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  // Event listeners
  const authChanged = useEvent(ExpoClerkNative, 'authChanged');
  const tokenChanged = useEvent(ExpoClerkNative, 'tokenChanged');
  const userChanged = useEvent(ExpoClerkNative, 'userChanged');
  const sessionChanged = useEvent(ExpoClerkNative, 'sessionChanged');
  const error = useEvent(ExpoClerkNative, 'error');

  useEffect(() => {
    initializeClerk();
    
    // Handle app state changes for session refresh
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    if (authChanged) {
      setCurrentSession(authChanged.session);
      setCurrentUser(authChanged.user);
    }
  }, [authChanged]);

  useEffect(() => {
    if (tokenChanged) {
      setToken(tokenChanged.token);
    }
  }, [tokenChanged]);

  useEffect(() => {
    if (userChanged) {
      setCurrentUser(userChanged.user);
    }
  }, [userChanged]);

  useEffect(() => {
    if (sessionChanged) {
      setCurrentSession(sessionChanged.session);
    }
  }, [sessionChanged]);

  useEffect(() => {
    if (error) {
      Alert.alert('Clerk Error', error.message, [
        { text: 'OK', onPress: () => console.log('Error details:', error) }
      ]);
    }
  }, [error]);

  const initializeClerk = async () => {
    try {
      await ExpoClerkNative.configure(CLERK_CONFIG);
      setIsConfigured(true);
      
      // Check for existing session
      const session = await ExpoClerkNative.getSession();
      const user = await ExpoClerkNative.getUser();
      
      setCurrentSession(session);
      setCurrentUser(user);
      
      if (session) {
        // Get current token
        const currentToken = await ExpoClerkNative.getToken();
        setToken(currentToken);
      }
    } catch (error) {
      Alert.alert('Configuration Error', `Failed to initialize Clerk: ${error}`);
    }
  };

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (nextAppState === 'active') {
      // Refresh session when app becomes active
      await ExpoClerkNative.onAppStateChange('active');
    } else {
      await ExpoClerkNative.onAppStateChange(nextAppState);
    }
  };

  const authenticateWithProvider = async (provider: ClerkOAuthProvider) => {
    setIsLoading(true);
    try {
      const authOptions: StartAuthOptions = {
        strategy: 'oauth',
        provider,
        redirectUrl: 'myapp://clerk/callback', // Should match your plugin config
      };

      const result: AuthResult = await ExpoClerkNative.startAuth(authOptions);
      
      if (result.status === 'complete') {
        setCurrentSession(result.session);
        setCurrentUser(result.user);
        
        // Get fresh token
        const newToken = await ExpoClerkNative.getToken();
        setToken(newToken);
        
        Alert.alert('Success', `Signed in with ${provider}!`);
      } else if (result.status === 'aborted') {
        Alert.alert('Cancelled', 'Authentication was cancelled');
      } else {
        Alert.alert('Authentication Failed', result.message);
      }
    } catch (error) {
      Alert.alert('Error', `Failed to authenticate: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await ExpoClerkNative.signOut();
      setCurrentSession(null);
      setCurrentUser(null);
      setToken(null);
      Alert.alert('Success', 'Signed out successfully');
    } catch (error) {
      Alert.alert('Error', `Failed to sign out: ${error}`);
    }
  };

  const refreshSession = async () => {
    try {
      const session = await ExpoClerkNative.refreshSession();
      setCurrentSession(session);
      
      if (session) {
        const newToken = await ExpoClerkNative.getToken({ forceRefresh: true });
        setToken(newToken);
        Alert.alert('Success', 'Session refreshed successfully');
      }
    } catch (error) {
      Alert.alert('Error', `Failed to refresh session: ${error}`);
    }
  };

  const getNewToken = async (template?: string) => {
    try {
      const newToken = await ExpoClerkNative.getToken({ 
        template,
        forceRefresh: true 
      });
      setToken(newToken);
      Alert.alert('Success', 'Token refreshed successfully');
    } catch (error) {
      Alert.alert('Error', `Failed to get token: ${error}`);
    }
  };

  const testPKCE = async () => {
    try {
      const pkce = await ExpoClerkNative.generatePKCE();
      Alert.alert('PKCE Generated', `Verifier: ${pkce.codeVerifier.substring(0, 20)}...\nChallenge: ${pkce.codeChallenge.substring(0, 20)}...`);
    } catch (error) {
      Alert.alert('Error', `Failed to generate PKCE: ${error}`);
    }
  };

  if (!isConfigured) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6C47FF" />
          <Text style={styles.loadingText}>Configuring Clerk...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContainer}>
        <Text style={styles.header}>Clerk Native SDK</Text>

        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6C47FF" />
            <Text style={styles.loadingText}>Authenticating...</Text>
          </View>
        )}

        {currentSession && currentUser ? (
          <AuthenticatedView
            session={currentSession}
            user={currentUser}
            token={token}
            onSignOut={signOut}
            onRefreshSession={refreshSession}
            onRefreshToken={getNewToken}
          />
        ) : (
          <UnauthenticatedView
            onAuthenticate={authenticateWithProvider}
            onTestPKCE={testPKCE}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function UnauthenticatedView({ 
  onAuthenticate, 
  onTestPKCE 
}: {
  onAuthenticate: (provider: ClerkOAuthProvider) => void;
  onTestPKCE: () => void;
}) {
  return (
    <>
      <Group name="OAuth Providers">
        {OAUTH_PROVIDERS.map((provider) => (
          <TouchableOpacity
            key={provider}
            style={[styles.providerButton, { backgroundColor: getProviderColor(provider) }]}
            onPress={() => onAuthenticate(provider)}
          >
            <Text style={styles.providerButtonText}>
              Sign in with {provider.charAt(0).toUpperCase() + provider.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </Group>

      <Group name="Utilities">
        <Button title="Test PKCE Generation" onPress={onTestPKCE} color="#6C47FF" />
        <Text style={styles.helperText}>
          Tests PKCE code verifier and challenge generation
        </Text>
      </Group>
    </>
  );
}

function AuthenticatedView({ 
  session, 
  user, 
  token,
  onSignOut, 
  onRefreshSession,
  onRefreshToken
}: {
  session: ClerkSession;
  user: ClerkUser;
  token: string | null;
  onSignOut: () => void;
  onRefreshSession: () => void;
  onRefreshToken: (template?: string) => void;
}) {
  return (
    <>
      <Group name="Session Info">
        <Text style={styles.sessionText}>Session ID: {session.id}</Text>
        <Text style={styles.sessionText}>Status: {session.status}</Text>
        <Text style={styles.sessionText}>
          Expires: {new Date(session.expireAt).toLocaleString()}
        </Text>
        <Text style={styles.sessionText}>
          Last Active: {new Date(session.lastActiveAt).toLocaleString()}
        </Text>
      </Group>

      <Group name="User Profile">
        {user.imageUrl && (
          <Image 
            source={{ uri: user.imageUrl }} 
            style={styles.avatar}
          />
        )}
        <Text style={styles.userInfoText}>ID: {user.id}</Text>
        {user.fullName && (
          <Text style={styles.userInfoText}>Name: {user.fullName}</Text>
        )}
        {user.username && (
          <Text style={styles.userInfoText}>Username: {user.username}</Text>
        )}
        {user.emailAddresses.length > 0 && (
          <Text style={styles.userInfoText}>
            Email: {user.emailAddresses[0].emailAddress}
          </Text>
        )}
        <Text style={styles.userInfoText}>
          2FA Enabled: {user.twoFactorEnabled ? '✅' : '❌'}
        </Text>
        <Text style={styles.userInfoText}>
          Created: {new Date(user.createdAt).toLocaleDateString()}
        </Text>
      </Group>

      {token && (
        <Group name="JWT Token">
          <Text style={styles.tokenText}>
            Token: {token.substring(0, 30)}...
          </Text>
          <View style={styles.tokenActions}>
            <Button title="Refresh Token" onPress={() => onRefreshToken()} color="#6C47FF" />
            <Button title="Get Template Token" onPress={() => onRefreshToken('custom')} color="#6C47FF" />
          </View>
        </Group>
      )}

      <Group name="Actions">
        <View style={styles.actionButtons}>
          <Button title="Refresh Session" onPress={onRefreshSession} color="#28a745" />
          <Button title="Sign Out" onPress={onSignOut} color="#dc3545" />
        </View>
      </Group>
    </>
  );
}

function Group(props: { name: string; children: React.ReactNode }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupHeader}>{props.name}</Text>
      {props.children}
    </View>
  );
}

function getProviderColor(provider: ClerkOAuthProvider): string {
  const colors = {
    google: '#4285f4',
    apple: '#000000',
    github: '#24292e',
    microsoft: '#0078d4',
    facebook: '#1877f2',
    discord: '#5865f2',
    twitter: '#1da1f2',
    linkedin: '#0077b5',
    tiktok: '#ff0050',
  };
  return colors[provider] || '#6C47FF';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    flex: 1,
  },
  header: {
    fontSize: 32,
    fontWeight: 'bold',
    margin: 20,
    textAlign: 'center',
    color: '#6C47FF',
  },
  groupHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#6C47FF',
  },
  group: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  },
  providerButton: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  providerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
  },
  sessionText: {
    fontSize: 14,
    marginBottom: 6,
    color: '#333',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
    alignSelf: 'center',
  },
  userInfoText: {
    fontSize: 14,
    marginBottom: 6,
    color: '#333',
  },
  tokenText: {
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 10,
    color: '#666',
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 4,
  },
  tokenActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});
