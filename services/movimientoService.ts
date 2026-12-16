import { Movimiento, NuevoMovimiento } from '../models/Movimiento';
import { api, ErrorApi } from './api';

// Devuelve los movimientos guardados en Atlas, o una lista vacía si no hay ninguno
export async function obtenerMovimientos(): Promise<Movimiento[]> {
  const datos = await api<Movimiento[]>('/movimientos');
  return Array.isArray(datos) ? datos : [];
}

// Lo envía a la API (Mongo le asigna el id) y devuelve el movimiento ya completo
export async function agregarMovimiento(
  nuevo: NuevoMovimiento,
): Promise<Movimiento> {
  return api<Movimiento>('/movimientos', { method: 'POST', body: nuevo });
}

// Quita el movimiento con ese id (si no existe, no pasa nada)
export async function eliminarMovimiento(id: string): Promise<void> {
  try {
    await api(`/movimientos/${id}`, { method: 'DELETE' });
  } catch (e) {
    if (e instanceof ErrorApi && e.estado === 404) return;
    throw e;
  }
}