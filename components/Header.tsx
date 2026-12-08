import React from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { useAuthViewModel } from '../viewmodels/useAuthViewModel';
import { Avatar, Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppTheme } from '../Theme';

type Props = {
  titulo?: string;
};

export default function Header({ titulo = 'Finanzas' }: Props) {
  const theme = useTheme<AppTheme>();
  const { iniciales, cerrarSesion } = useAuthViewModel();

  const confirmarSalida = () =>
    Alert.alert('Cerrar sesión', '¿Quieres salir de tu cuenta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: cerrarSesion },
    ]);
    
  return (
    <View
      style={[
        styles.contenedor,
        {
          backgroundColor: theme.colors.surface,
          borderBottomColor: theme.colors.outlineVariant,
        },
      ]}
    >
      <View style={styles.marca}>
        <MaterialCommunityIcons
          name="wallet-outline"
          size={26}
          color={theme.colors.primary}
        />
        <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
          {titulo}

        </Text>
      </View>

          <Pressable onPress={confirmarSalida} accessibilityLabel="Cerrar sesión">
        <Avatar.Text
          size={36}
          label={iniciales}
          style={{ backgroundColor: theme.colors.primary }}
          color={theme.colors.onPrimary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});