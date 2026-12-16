import React, { useState } from 'react';
import { View, Text, Button, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { useAuth } from '@clerk/clerk-expo';

const API_URL = 'https://finanapp-nyv7.onrender.com';

// Timeout largo porque Render (plan gratis) puede tardar ~60 s en despertar
const pedir = async (ruta, token) => {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 70000);
  const inicio = Date.now();

  try {
    const res = await fetch(`${API_URL}${ruta}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: controlador.signal,
    });

    let cuerpo;
    try {
      cuerpo = await res.json();
    } catch {
      cuerpo = '(respuesta sin JSON)';
    }

    return { ruta, estado: res.status, ms: Date.now() - inicio, cuerpo };
  } catch (e) {
    const motivo = e.name === 'AbortError' ? 'Timeout (70 s)' : e.message;
    return { ruta, estado: 'ERROR', ms: Date.now() - inicio, cuerpo: motivo };
  } finally {
    clearTimeout(temporizador);
  }
};

export default function PruebaConexion() {
  const { getToken, isSignedIn } = useAuth();
  const [resultados, setResultados] = useState([]);
  const [cargando, setCargando] = useState(false);

  const agregar = (r) => {
    console.log(`[${r.ruta}]`, r.estado, `${r.ms}ms`, r.cuerpo);
    setResultados((prev) => [...prev, r]);
  };

  const probarTodo = async () => {
    setResultados([]);
    setCargando(true);

    // 1. API viva (pública)
    agregar(await pedir('/salud'));

    // 2. Token de Clerk + ruta protegida
    if (!isSignedIn) {
      agregar({ ruta: '/yo', estado: '-', ms: 0, cuerpo: 'No hay sesión iniciada en la app' });
      setCargando(false);
      return;
    }

    const token = await getToken();
    agregar(await pedir('/yo', token));

    // 3. Lectura de datos (pasa por Mongo Atlas)
    agregar(await pedir('/movimientos', token));

    setCargando(false);
  };

  return (
    <ScrollView contentContainerStyle={estilos.contenedor}>
      <Text style={estilos.titulo}>Prueba de conexión</Text>
      <Text style={estilos.url}>{API_URL}</Text>

      <Button title="Probar conexión" onPress={probarTodo} disabled={cargando} />
      {cargando && <ActivityIndicator style={{ marginTop: 12 }} />}

      {resultados.map((r, i) => {
        const ok = typeof r.estado === 'number' && r.estado >= 200 && r.estado < 300;
        return (
          <View key={i} style={[estilos.tarjeta, { borderColor: ok ? '#2e7d32' : '#c62828' }]}>
            <Text style={estilos.ruta}>
              {ok ? '✅' : '❌'} {r.ruta} — {r.estado} ({r.ms} ms)
            </Text>
            <Text style={estilos.cuerpo}>
              {typeof r.cuerpo === 'string' ? r.cuerpo : JSON.stringify(r.cuerpo, null, 2)}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenedor: { padding: 20, paddingTop: 60 },
  titulo: { fontSize: 22, fontWeight: 'bold' },
  url: { color: '#666', marginBottom: 16 },
  tarjeta: { borderWidth: 1, borderRadius: 8, padding: 12, marginTop: 12 },
  ruta: { fontWeight: '600', marginBottom: 6 },
  cuerpo: { fontFamily: 'monospace', fontSize: 12 },
});