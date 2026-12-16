import { ActivityIndicator, View } from 'react-native';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';
import LoginScreen from './LoginScreen';
import Navegacion from '../navigation/TabNavigator';

export default function Raiz() {
  const { isLoaded, isSignedIn } = useAuthViewModel();

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  //return <Navegacion />;
  return isSignedIn ? <Navegacion /> : <LoginScreen />;
}