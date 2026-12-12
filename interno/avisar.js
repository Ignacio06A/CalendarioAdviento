// Solo tú, con tu clave:
// GET  /api/avisar?clave=…                                -> cuántos celulares tienen los avisos activados
// POST /api/avisar?clave=…  { "titulo": "…", "texto": "…" } -> le manda una notificación a ella
import { claveValida } from "./_calendario.js";
import { leerSuscripciones } from "./_guardado.js";
import { enviarATodos, pushListo } from "./_push.js";

export async function GET(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Clave incorrecta" }, { status: 403 });
  try {
    return Response.json({ ok: true, listo: pushListo, dispositivos: (await leerSuscripciones("ella")).length, tuyos: (await leerSuscripciones("tu")).length },
      { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo leer" }, { status: 500 });
  }
}

export async function POST(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Clave incorrecta" }, { status: 403 });
  if (!pushListo) return Response.json({ ok: false, error: "Faltan las llaves VAPID_PUBLICA y VAPID_PRIVADA" }, { status: 500 });
  let titulo = "", texto = "";
  try { const d = await request.json(); titulo = String(d.titulo || "").trim().slice(0, 80); texto = String(d.texto || "").trim().slice(0, 200); } catch {}
  if (!texto) return Response.json({ ok: false, error: "Escribe un mensaje" }, { status: 400 });
  try {
    const r = await enviarATodos("ella", { titulo: titulo || "Tu calendario de adviento 🎄", texto, url: "/" }, new URL(request.url).origin);
    return Response.json({ ok: true, ...r });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo enviar" }, { status: 500 });
  }
}
