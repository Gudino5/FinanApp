import { Router } from 'express';
import mongoose from 'mongoose';
import { requerirSesion } from '../auth.js';
import { Presupuesto } from '../models/Presupuesto.js';
import { validarPresupuesto } from '../validar.js';

const router = Router();

// Todas las rutas de este archivo exigen sesión
router.use(requerirSesion);

// Convierte el documento de Mongo a la forma que usa la app
const aFormatoApp = (doc) => ({
  id: doc._id.toString(),
  categoria: doc.categoria,
  limite: doc.limite,

});

// GET /presupuestos → los límites del usuario
router.get('/', async (req, res) => {
  const docs = await Presupuesto.find({ userId: req.userId });
  res.json(docs.map(aFormatoApp));
});

// PUT /presupuestos → crea el límite de la categoría, o lo actualiza si ya existe
router.put('/', async (req, res) => {
  const { datos, errores } = validarPresupuesto(req.body);
  if (errores) return res.status(400).json({ errores });

  const doc = await Presupuesto.findOneAndUpdate(
    { userId: req.userId, categoria: datos.categoria },
    { $set: { limite: datos.limite } },

    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  );
  res.json(aFormatoApp(doc));
});

// DELETE /presupuestos/:id → borra uno, solo si es del usuario
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'No encontrado' });
  }

  const eliminado = await Presupuesto.findOneAndDelete({
    _id: id,
    userId: req.userId,
  });

  if (!eliminado) return res.status(404).json({ error: 'No encontrado' });

  res.status(204).end();
});

export default router;