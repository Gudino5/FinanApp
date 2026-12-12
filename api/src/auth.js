import { getAuth } from '@clerk/express';

// Deja pasar solo las peticiones con una sesión válida de Clerk
// y guarda el id del usuario para usarlo en las rutas
export function requerirSesion(req, res, next) {
  const { userId } = getAuth(req);
  if (!userId) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  req.userId = userId;
  next();
}