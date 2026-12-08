import { useClerk, useUser } from '@clerk/expo';

export function obtenerIniciales(nombre?: string | null, apellido?: string | null, correo?: string | null) {
  const n = nombre?.trim()?.[0] ?? '';
  const a = apellido?.trim()?.[0] ?? '';
  const iniciales = (n + a).toUpperCase();
  return iniciales || (correo?.[0]?.toUpperCase() ?? '?');
}

export function useSesionViewModel() {
  const { user } = useUser();
  const { signOut } = useClerk();

  const iniciales = obtenerIniciales(
    user?.firstName,
    user?.lastName,
    user?.primaryEmailAddress?.emailAddress
  );

  return { iniciales, cerrarSesion: () => signOut() };
}