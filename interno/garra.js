// POST /api/garra { "dia": 9, "besos": 16 } -> cada partida que gana en la garra (ella no ve esta lista)
// GET  /api/garra?clave=…                  -> las partidas y el total de besos (solo con tu clave)
import { claveValida } from "./_calendario.js";
import { leerBesosGarra, agregarBesosGarra } from "./_guardado.js";

const MAXIMO = 200;

export async function GET(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Falta la clave" }, { status: 403 });
  try {
    const partidas = await leerBesosGarra();
    const total = partidas.reduce((s, p) => s + (p.besos || 0), 0);
    return Response.json({ ok: true, partidas, total }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, partidas: [], total: 0, error: "No se pudieron leer" }, { status: 500 });
  }
}

export async function POST(request) {
  let besos = 0, dia = 0;
  try {
    const cuerpo = await request.json();
    besos = Math.max(0, Math.min(999, parseInt(cuerpo.besos, 10) || 0));
    dia = Math.max(1, Math.min(24, parseInt(cuerpo.dia, 10) || 0));
  } catch {}
  if (!besos) return Response.json({ ok: false, error: "Faltan los besos" }, { status: 400 });
  // Tus pruebas con la clave no se guardan
  if (claveValida(request.url)) return Response.json({ ok: true, guardado: false });
  try {
    if ((await leerBesosGarra()).length >= MAXIMO) return Response.json({ ok: false, error: "Ya hay demasiadas partidas" }, { status: 400 });
    await agregarBesosGarra({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), besos, dia, fecha: Date.now() });
    return Response.json({ ok: true, guardado: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
