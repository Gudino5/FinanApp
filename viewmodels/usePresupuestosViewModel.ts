import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Movimiento } from '../models/Movimiento';
import { Presupuesto } from '../models/Presupuesto';
import { CATEGORIAS, type CategoriaGasto } from '../models/Categoria';
import { obtenerMovimientos } from '../services/movimientoService';
import {
  eliminarPresupuesto,
  guardarPresupuesto,
  obtenerPresupuestos,
} from '../services/presupuestosService';
import { fechaAISO } from '../utils/formato';
import { redondear } from '../utils/dinero';
import { validarPresupuesto, type ErroresPresupuesto } from '../utils/validacion';

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

// Un presupuesto junto con lo que ya se gastó en el mes
export interface ItemPresupuesto {
  presupuesto: Presupuesto;
  gastado: number;
  disponible: number; // negativo si se pasó del límite
  progreso: number;   // de 0 a 1, para la barra
  porcentaje: number; // puede pasar de 100
  excedido: boolean;
}

export function usePresupuestosViewModel() {
  // ───────────── Datos ─────────────
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([]);
  const [cargando, setCargando] = useState(true);

  // ───────────── Formulario ─────────────
  const [categoria, setCategoria] = useState<CategoriaGasto | null>(null);
  const [limite, setLimite] = useState('');
  const [errores, setErrores] = useState<ErroresPresupuesto>({});
  const [menuVisible, setMenuVisible] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // ───────────── Lectura desde los servicios ─────────────
  const recargar = useCallback(async () => {
    try {
      const [listaMovimientos, listaPresupuestos] = await Promise.all([
        obtenerMovimientos(),
        obtenerPresupuestos(),
      ]);
      setMovimientos(listaMovimientos);
      setPresupuestos(listaPresupuestos);
    } catch {
      setMovimientos([]);
      setPresupuestos([]);
    } finally {
      setCargando(false);
    }
  }, []);

  // Recarga cada vez que la pestaña toma el foco
  useFocusEffect(
    useCallback(() => {
      recargar();
    }, [recargar]),
  );

  // ───────────── Mes actual ─────────────
  const hoy = new Date();
  const prefijoMes = fechaAISO(hoy).slice(0, 7); // "2026-11"
  const nombreMes = `${MESES[hoy.getMonth()]} ${hoy.getFullYear()}`;

  // ───────────── Cálculos ─────────────
  const items = useMemo<ItemPresupuesto[]>(() => {
    // Suma de gastos del mes, por categoría
    const gastadoPorCategoria = new Map<string, number>();
    for (const m of movimientos) {
      if (m.tipo !== 'gasto' || !m.fecha.startsWith(prefijoMes)) continue;
      gastadoPorCategoria.set(
        m.categoria,
        (gastadoPorCategoria.get(m.categoria) ?? 0) + Number(m.monto),
      );
    }

    // En el mismo orden en que aparecen las categorías
    return [...presupuestos]
      .sort(
        (a, b) =>
          CATEGORIAS.indexOf(a.categoria) - CATEGORIAS.indexOf(b.categoria),
      )
      .map((p) => {
        const gastado = redondear(gastadoPorCategoria.get(p.categoria) ?? 0);
        const razon = p.limite > 0 ? gastado / p.limite : 0;
        return {
          presupuesto: p,
          gastado,
          disponible: redondear(p.limite - gastado),
          progreso: Math.min(razon, 1),
          porcentaje: Math.round(razon * 100),
          excedido: gastado > p.limite,
        };
      });
  }, [movimientos, presupuestos, prefijoMes]);

  // Si la categoría elegida ya tiene límite, el formulario actualiza
  const modoEdicion = presupuestos.some((p) => p.categoria === categoria);

  // ───────────── Acciones del formulario ─────────────
  const limpiarFormulario = () => {
    setCategoria(null);
    setLimite('');
    setErrores({});
    setMenuVisible(false);
  };

  // Al elegir una categoría con límite, carga su valor para editarlo
  const elegirCategoria = (valor: CategoriaGasto) => {
    const existente = presupuestos.find((p) => p.categoria === valor);
    setCategoria(valor);
    setLimite(existente ? String(existente.limite) : '');
    setErrores({});
    setMenuVisible(false);
  };

  const cambiarLimite = (valor: string) => {
    setLimite(valor);
    setErrores((e) => ({ ...e, limite: undefined }));
  };

  const guardar = async () => {
    if (guardando) return;

    const nuevosErrores = validarPresupuesto({ categoria, limite });
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0 || categoria === null) return;

    setGuardando(true);
    try {
      await guardarPresupuesto({ categoria, limite: redondear(Number(limite)) });
      setMensaje(
        modoEdicion
          ? `Presupuesto de ${categoria} actualizado.`
          : `Presupuesto de ${categoria} guardado.`,
      );
      limpiarFormulario();
      await recargar();
    } catch {
      setMensaje('No se pudo guardar el presupuesto. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (id: string) => {
    const eliminado = presupuestos.find((p) => p.id === id);
    try {
      await eliminarPresupuesto(id);
      if (eliminado && eliminado.categoria === categoria) limpiarFormulario();
      setMensaje(
        eliminado
          ? `Presupuesto de ${eliminado.categoria} eliminado.`
          : 'Presupuesto eliminado.',
      );
      await recargar();
    } catch {
      setMensaje('No se pudo eliminar el presupuesto. Intenta de nuevo.');
    }
  };

  // ───────────── Lo que usa la vista ─────────────
  return {
    // Lista
    nombreMes,
    items,
    hayPresupuestos: presupuestos.length > 0,
    cargando,
    recargar,

    // Formulario
    categoria,
    limite,
    errores,
    menuVisible,
    guardando,
    modoEdicion,
    mensaje,
    elegirCategoria,
    cambiarLimite,
    abrirMenu: () => setMenuVisible(true),
    cerrarMenu: () => setMenuVisible(false),
    limpiarFormulario,
    guardar,
    eliminar,
    cerrarMensaje: () => setMensaje(''),
  };
}