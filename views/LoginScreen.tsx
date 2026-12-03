import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';

export default function LoginScreen() {
  const { loading, error, iniciarSesion, registrarse } = useAuthViewModel();

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>FinanApp</Text>
      <Button mode="contained" onPress={iniciarSesion} loading={loading} disabled={loading}>
        Iniciar sesión
      </Button>
      <Button mode="outlined" onPress={registrarse} disabled={loading} style={styles.second}>
        Crear cuenta
      </Button>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  title: { textAlign: 'center', marginBottom: 32 },
  second: { marginTop: 12 },
  error: { marginTop: 16, textAlign: 'center', color: 'red' },
});