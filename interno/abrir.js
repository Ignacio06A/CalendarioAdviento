// POST /api/abrir  { "dia": 5 }  -> marca ese día como abierto (solo si ya llegó su fecha)
import { estado, claveValida } from "./_calendario.js";
import { marcarAbierta } from "./_guardado.js";
import { DIAS } from "./_dias.js";

export async function POST(request) {
  let n;
  try { n = Number((await request.json()).dia); } catch { n = NaN; }
  const prueba = claveValida(request.url);
  const e = estado(prueba);
  if (!Number.isInteger(n) || n < 1 || n > e.desbloqueados || (DIAS[n - 1].pausado && !prueba)) {
    return Response.json({ ok: false, error: "Ese día todavía no se puede abrir" }, { status: 400 });
  }
  // Tus pruebas con la clave no cuentan como abiertas
  if (prueba) return Response.json({ ok: true, guardado: false });
  try {
    await marcarAbierta(n);
    return Response.json({ ok: true, guardado: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
