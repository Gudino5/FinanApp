import mongoose from 'mongoose';
import { CATEGORIAS_GASTO } from '../validar.js';

const esquema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    categoria: { type: String, enum: CATEGORIAS_GASTO, required: true },
    limite: { type: Number, required: true, min: 0.01 },
  },
  { timestamps: true },
);

// Un solo límite por categoría y por usuario
esquema.index({ userId: 1, categoria: 1 }, { unique: true });

export const Presupuesto = mongoose.model('Presupuesto', esquema);