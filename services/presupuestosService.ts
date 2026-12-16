import { NuevoPresupuesto, Presupuesto } from '../models/Presupuesto';
import { api, ErrorApi } from './api';

// Devuelve los presupuestos guardados en Atlas, o una lista vacía si no hay ninguno
export async function obtenerPresupuestos(): Promise<Presupuesto[]> {
  const datos = await api<Presupuesto[]>('/presupuestos');
  return Array.isArray(datos) ? datos : [];
}

// Un solo límite por categoría: el servidor lo crea o lo actualiza (conserva su id)
export async function guardarPresupuesto(
  nuevo: NuevoPresupuesto,
): Promise<Presupuesto> {
  return api<Presupuesto>('/presupuestos', { method: 'PUT', body: nuevo });
}

// Quita el presupuesto con ese id (si no existe, no pasa nada)
export async function eliminarPresupuesto(id: string): Promise<void> {
  try {
    await api(`/presupuestos/${id}`, { method: 'DELETE' });
  } catch (e) {
    if (e instanceof ErrorApi && e.estado === 404) return;
    throw e;
  }
}