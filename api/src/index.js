import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { clerkMiddleware } from '@clerk/express';
import { requerirSesion } from './auth.js';
import movimientosRouter from './rutas/movimientos.js';
import presupuestosRouter from './rutas/presupuestos.js';

const app = express();
app.use(express.json());

// Lee el token de cada petición y deja la sesión disponible
app.use(clerkMiddleware());

// Pública: sirve para saber si la API está viva
app.get('/salud', (req, res) => {

  res.json({ ok: true });
});

// Protegida: solo sirve para probar el token
app.get('/yo', requerirSesion, (req, res) => {
  res.json({ userId: req.userId });
});

app.use('/movimientos', movimientosRouter);
app.use('/presupuestos', presupuestosRouter);

// Errores: un JSON mal formado es culpa del cliente; el resto, del servidor
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido' });
  }

  console.error(error);
  res.status(500).json({ error: 'Error del servidor' });
});

const PORT = process.env.PORT || 3000;

try {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'finanapp' });
  console.log('Conectado a MongoDB');
  app.listen(PORT, () => console.log(`API en el puerto ${PORT}`));
} catch (error) {
  console.error('No se pudo iniciar la API:', error.message);
  process.exit(1);
}