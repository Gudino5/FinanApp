import { useState } from 'react';
import { useAuth, useUser } from '@clerk/expo';
import { useHostedAuth } from '@clerk/expo/hosted-auth';

export function obtenerIniciales(
  nombre?: string | null,
  apellido?: string | null,
  correo?: string | null
) {
  const n = nombre?.trim()?.[0] ?? '';
  const a = apellido?.trim()?.[0] ?? '';
  const iniciales = (n + a).toUpperCase();
  return iniciales || (correo?.[0]?.toUpperCase() ?? '?');
}

export function useAuthViewModel() {
  const { isLoaded, isSignedIn, signOut } = useAuth();
  const { startHostedAuth } = useHostedAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

   const iniciar = async (mode: 'sign-in' | 'sign-up') => {
    setLoading(true);
    setError(null);
    try {
      const r = await startHostedAuth({ mode });
      console.log('[auth] resultado', r.createdSessionId, r.authSessionResult?.type);
      if (!r.createdSessionId) {
        setError('Cancelaste el inicio de sesión.');
      }
    } catch (e) {
      console.log('[auth] error', e);
      setError('No se pudo completar la autenticación. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };
  const { user } = useUser();
const iniciales = obtenerIniciales(
  user?.firstName,
  user?.lastName,
  user?.primaryEmailAddress?.emailAddress
);

  return {
    isLoaded,
    isSignedIn,
    loading,
    error,
    iniciales,
    iniciarSesion: () => iniciar('sign-in'),
    registrarse: () => iniciar('sign-up'),
    cerrarSesion: () => signOut(),
  };
}