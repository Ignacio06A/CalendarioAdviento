// POST /api/entrada -> recuerda que ella ya limpió el cristal y abrió la carta de entrada
import { claveValida } from "./_calendario.js";
import { marcarEntradaVista } from "./_guardado.js";

export async function POST(request) {
  // Tus pruebas con la clave no cuentan
  if (claveValida(request.url)) return Response.json({ ok: true, guardado: false });
  try {
    await marcarEntradaVista();
    return Response.json({ ok: true, guardado: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
