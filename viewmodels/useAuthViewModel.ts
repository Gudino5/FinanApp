import { useState } from 'react';
import { useAuth } from '@clerk/expo';
import { useHostedAuth } from '@clerk/expo/hosted-auth';

export function useAuthViewModel() {
  const { isLoaded, isSignedIn, signOut } = useAuth();
  const { startHostedAuth } = useHostedAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const iniciar = async (mode: 'sign-in' | 'sign-up') => {
    setLoading(true);
    setError(null);
    try {
      await startHostedAuth({ mode });
    } catch {
      setError('No se pudo completar la autenticación. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return {
    isLoaded,
    isSignedIn,
    loading,
    error,
    iniciarSesion: () => iniciar('sign-in'),
    registrarse: () => iniciar('sign-up'),
    cerrarSesion: () => signOut(),
  };
}