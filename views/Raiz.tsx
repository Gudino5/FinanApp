import { ActivityIndicator, View } from 'react-native';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';
import LoginScreen from './LoginScreen'; // ajusta al nombre real
import Navegacion from '../navigation/TabNavigator';   // ajusta al nombre real

export default function Raiz() {
  const { isLoaded, isSignedIn } = useAuthViewModel();

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return isSignedIn ? <Navegacion /> : <LoginScreen />;
}