export const TIPOS = ['gasto', 'ingreso'];
export const CATEGORIAS = [
  'Comida',
  'Transporte',
  'Servicios',
  'Sueldos',
  'Ocio',
  'Otros',
];
// Un presupuesto es un límite de gasto, así que "Sueldos" no aplica
export const CATEGORIAS_GASTO = CATEGORIAS.filter((c) => c !== 'Sueldos');

// Acepta solo fechas reales con formato AAAA-MM-DD
function fechaValida(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const [anio, mes, dia] = fecha.split('-').map(Number);

  const f = new Date(anio, mes - 1, dia);
  return (
    f.getFullYear() === anio && f.getMonth() === mes - 1 && f.getDate() === dia
  );
}

// Devuelve { datos } si todo está bien, o { errores } con un mensaje por campo
export function validarNuevoMovimiento(cuerpo) {
  const c = cuerpo ?? {};
  const errores = {};

  if (!TIPOS.includes(c.tipo)) {
    errores.tipo = 'El tipo debe ser gasto o ingreso.';
  }

  const monto = Number(String(c.monto ?? '').trim());

  if (!Number.isFinite(monto) || monto <= 0) {
    errores.monto = 'El monto debe ser un número mayor a 0.';
  }

  if (!CATEGORIAS.includes(c.categoria)) {
    errores.categoria = 'La categoría no es válida.';
  }

  const fecha = String(c.fecha ?? '').trim();
  if (!fechaValida(fecha)) {
    errores.fecha = 'La fecha debe ser real y tener formato AAAA-MM-DD.';
  }

  const nota = String(c.nota ?? '').trim();
  if (nota.length > 500) {
    errores.nota = 'La nota es demasiado larga.';

  }

  if (Object.keys(errores).length > 0) return { errores };

  return {
    datos: {
      tipo: c.tipo,
      monto: Math.round(monto * 100) / 100,
      categoria: c.categoria,
      fecha,
      nota,
    },
  };
}

export function validarPresupuesto(cuerpo) {

  const c = cuerpo ?? {};
  const errores = {};

  if (!CATEGORIAS_GASTO.includes(c.categoria)) {
    errores.categoria = 'La categoría no es válida para un presupuesto.';
  }

  const limite = Number(String(c.limite ?? '').trim());
  if (!Number.isFinite(limite) || limite <= 0) {
    errores.limite = 'El límite debe ser un número mayor a 0.';
  }

  if (Object.keys(errores).length > 0) return { errores };

  return {
    datos: {

      categoria: c.categoria,
      limite: Math.round(limite * 100) / 100,
    },
  };
}