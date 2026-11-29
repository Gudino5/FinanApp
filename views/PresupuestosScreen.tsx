import React from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Button,
  HelperText,
  Menu,
  Snackbar,
  Text,
  useTheme,
} from 'react-native-paper';
import Header from '../components/Header';
import Tarjeta from '../components/Tarjeta';
import CampoMonto from '../components/CampoMonto';
import EstadoVacio from '../components/EstadoVacio';
import TarjetaPresupuesto from '../components/TarjetaPresupuesto';
import { AppTheme } from '../Theme';
import { CATEGORIAS_GASTO } from '../models/Categoria';
import { usePresupuestosViewModel } from '../viewmodels/usePresupuestosViewModel';

export default function PresupuestosScreen() {
  const theme = useTheme<AppTheme>();
  const vm = usePresupuestosViewModel();

  // La confirmación es de interfaz, así que vive en la vista
  const confirmarEliminar = (id: string, categoria: string) => {
    Alert.alert('Eliminar presupuesto', `¿Quitar el límite de ${categoria}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => vm.eliminar(id) },
    ]);
  };


  // ───────────── Formulario (cabecera de la lista) ─────────────
  const formulario = (
    <View style={styles.bloque}>
      <Tarjeta style={styles.formulario}>
        <Text variant="titleMedium" style={{ color: theme.colors.onSurface }}>
          {vm.modoEdicion ? 'Editar límite' : 'Nuevo límite'}
        </Text>

        <View>
          <Menu
            visible={vm.menuVisible}
            onDismiss={vm.cerrarMenu}
            anchor={
              <Button
                mode="outlined"
                onPress={vm.abrirMenu}
                textColor={vm.errores.categoria ? theme.colors.error : undefined}
              >
                {vm.categoria ?? 'Selecciona una categoría'}
              </Button>
            }
          >
            {CATEGORIAS_GASTO.map((c) => (
              <Menu.Item key={c} title={c} onPress={() => vm.elegirCategoria(c)} />
            ))}
          </Menu>
          <HelperText type="error" visible={!!vm.errores.categoria}>
            {vm.errores.categoria}
          </HelperText>
        </View>


        <View>
          <CampoMonto
            valor={vm.limite}
            onChange={vm.cambiarLimite}
            etiqueta="Límite mensual (MXN)"
            error={!!vm.errores.limite}
          />
          <HelperText type="error" visible={!!vm.errores.limite}>
            {vm.errores.limite}
          </HelperText>
        </View>

        <View style={styles.botones}>
          <Button
            mode="contained"
            icon="content-save-outline"
            onPress={vm.guardar}
            loading={vm.guardando}
            disabled={vm.guardando}
            style={styles.botonPrincipal}
          >
            {vm.modoEdicion ? 'Actualizar' : 'Guardar'}
          </Button>
          {(vm.categoria !== null || vm.limite !== '') && (
            <Button mode="text" onPress={vm.limpiarFormulario}>
              Limpiar
            </Button>
          )}
        </View>
      </Tarjeta>

      <Text

        variant="bodyMedium"
        style={[styles.mes, { color: theme.colors.onSurfaceVariant }]}
      >
        Gasto de {vm.nombreMes}
      </Text>
    </View>
  );

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      edges={['top']}
    >
      <Header />

      <FlatList
        data={vm.items}
        keyExtractor={(item) => item.presupuesto.id}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View>
            <Text variant="titleLarge" style={{ color: theme.colors.onSurface }}>
              Presupuestos
            </Text>
            {formulario}
          </View>
        }
        renderItem={({ item }) => (
          <TarjetaPresupuesto
            categoria={item.presupuesto.categoria}
            limite={item.presupuesto.limite}
            gastado={item.gastado}

            disponible={item.disponible}
            progreso={item.progreso}
            porcentaje={item.porcentaje}
            excedido={item.excedido}
            onEditar={() => vm.elegirCategoria(item.presupuesto.categoria)}
            onEliminar={() =>
              confirmarEliminar(item.presupuesto.id, item.presupuesto.categoria)
            }
          />
        )}
        ListEmptyComponent={
          vm.cargando ? (
            <ActivityIndicator style={styles.cargando} />
          ) : (
            <EstadoVacio mensaje="Aún no tienes presupuestos. Define un límite por categoría para seguir tu gasto del mes." />
          )
        }
        contentContainerStyle={styles.lista}
      />

      <Snackbar
        visible={vm.mensaje !== ''}
        onDismiss={vm.cerrarMensaje}
        duration={3000}
        action={{ label: 'OK', onPress: vm.cerrarMensaje }}
      >
        {vm.mensaje}
      </Snackbar>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  lista: { padding: 16, gap: 10 },
  bloque: { gap: 12, marginTop: 12, marginBottom: 4 },
  formulario: { gap: 8 },
  botones: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  botonPrincipal: { flex: 1 },
  mes: { textTransform: 'capitalize' },
  cargando: { marginTop: 48 },
});