const API_URL = 'https://finanapp-nyv7.onrender.com';

type ObtenerToken = () => Promise<string | null>;

let obtenerToken: ObtenerToken = async () => null;

// Se llama una sola vez desde el layout raíz (paso 3)
export function configurarToken(fn: ObtenerToken) {
  obtenerToken = fn;
}

export class ErrorApi extends Error {
  constructor(public estado: number, mensaje: string) {
    super(mensaje);
  }
}

export async function api<T>(
  ruta: string,
  opciones: { method?: string; body?: unknown } = {}
): Promise<T> {
  const token = await obtenerToken();

  // Timeout largo: Render (plan gratis) puede tardar ~60 s en despertar
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), 70000);

  try {
    const res = await fetch(`${API_URL}${ruta}`, {
      method: opciones.method ?? 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: opciones.body ? JSON.stringify(opciones.body) : undefined,
      signal: controlador.signal,
    });

    const datos = await res.json().catch(() => null);

    if (!res.ok) {
  const detalle =
    datos?.error ?? (datos?.errores ? JSON.stringify(datos.errores) : null);
  throw new ErrorApi(res.status, detalle ?? `Error ${res.status}`);
}
    return datos as T;
  } finally {
    clearTimeout(temporizador);
  }
}