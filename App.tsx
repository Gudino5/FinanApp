import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { PaperProvider } from 'react-native-paper';
import { theme } from './Theme';
import TapNavigator from './navigation/TabNavigator';
import { ActivityIndicator } from 'react-native-paper';
import LoginScreen from './views/LoginScreen';
import { useAuthViewModel } from './viewmodels/useAuthViewModel';

function AuthGate() {
  const { isLoaded, isSignedIn } = useAuthViewModel();
  if (!isLoaded) return <ActivityIndicator style={{ flex: 1 }} />;
  return isSignedIn ? <TapNavigator /> : <LoginScreen />;
}

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

export default function App() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <PaperProvider theme={theme}>
        <TapNavigator />
      </PaperProvider>
    </ClerkProvider>
  );
}