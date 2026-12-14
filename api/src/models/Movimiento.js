import mongoose from 'mongoose';
import { CATEGORIAS, TIPOS } from '../validar.js';

const esquema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    tipo: { type: String, enum: TIPOS, required: true },
    monto: { type: Number, required: true, min: 0.01 },
    categoria: { type: String, enum: CATEGORIAS, required: true },
    fecha: { type: String, required: true }, // "2026-12-07", igual que en la app
    nota: { type: String, default: '' },
  },
  { timestamps: true },
);

// Para listar rápido los movimientos de un usuario, del más reciente al más antiguo

esquema.index({ userId: 1, fecha: -1 });

export const Movimiento = mongoose.model('Movimiento', esquema);