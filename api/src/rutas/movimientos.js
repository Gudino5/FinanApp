import { Router } from 'express';
import mongoose from 'mongoose';
import { requerirSesion } from '../auth.js';
import { Movimiento } from '../models/Movimiento.js';
import { validarNuevoMovimiento } from '../validar.js';

const router = Router();

// Todas las rutas de este archivo exigen sesión
router.use(requerirSesion);

// Convierte el documento de Mongo a la forma que usa la app
const aFormatoApp = (doc) => ({
  id: doc._id.toString(),
  tipo: doc.tipo,
  monto: String(doc.monto),
  categoria: doc.categoria,
  fecha: doc.fecha,
  nota: doc.nota ?? '',
});

// GET /movimientos → los movimientos del usuario
router.get('/', async (req, res) => {
  const docs = await Movimiento.find({ userId: req.userId }).sort({
    fecha: -1,
    _id: -1,
  });
  res.json(docs.map(aFormatoApp));
});

// POST /movimientos → crea uno y lo devuelve con su id
router.post('/', async (req, res) => {
  const { datos, errores } = validarNuevoMovimiento(req.body);
  if (errores) return res.status(400).json({ errores });

  const doc = await Movimiento.create({ ...datos, userId: req.userId });
  res.status(201).json(aFormatoApp(doc));
});

// DELETE /movimientos/:id → borra uno, solo si es del usuario
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'No encontrado' });
  }

  const eliminado = await Movimiento.findOneAndDelete({
    _id: id,
    userId: req.userId,
  });
  if (!eliminado) return res.status(404).json({ error: 'No encontrado' });

  res.status(204).end();
});

export default router;