import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { PaperProvider } from 'react-native-paper';
import { theme } from './Theme'; // ajusta la ruta a donde esté tu archivo
import Raiz from './views/Raiz';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

export default function App() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <PaperProvider theme={theme}>
        <Raiz />
      </PaperProvider>
    </ClerkProvider>
  );
}