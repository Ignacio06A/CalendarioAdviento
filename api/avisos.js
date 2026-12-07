// GET  /api/avisos                                        -> la llave pública para activar notificaciones
// POST /api/avisos { "suscripcion": {...} }                -> guarda el celular de ella (avisos que tú le mandas)
// POST /api/avisos?clave=… { "suscripcion": {...}, "para": "tu" }  -> guarda TU celular (aviso cuando ella entra)
// POST /api/avisos?clave=… { "quitar": "endpoint", "para": "tu" }   -> deja de avisarte en ese celular
import { claveValida } from "./_calendario.js";
import { guardarSuscripcion, leerSuscripciones, borrarSuscripcion } from "./_guardado.js";
import { VAPID_PUBLICA, pushListo, suscripcionValida } from "./_push.js";

const MAXIMO = 20; // dispositivos por lista, por si acaso

export async function GET() {
  return Response.json({ publica: pushListo ? VAPID_PUBLICA : null }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  let d = {};
  try { d = await request.json(); } catch {}
  const lista = d.para === "tu" ? "tu" : "ella";
  if (lista === "tu" && !claveValida(request.url)) return Response.json({ ok: false, error: "Clave incorrecta" }, { status: 403 });
  try {
    if (lista === "tu" && typeof d.quitar === "string") { await borrarSuscripcion(d.quitar, "tu"); return Response.json({ ok: true }); }
    const sub = d.suscripcion;
    if (!sub || !suscripcionValida(sub)) return Response.json({ ok: false, error: "Suscripción no válida" }, { status: 400 });
    const actuales = await leerSuscripciones(lista);
    if (!actuales.some((s) => s.endpoint === sub.endpoint) && actuales.length >= MAXIMO) return Response.json({ ok: false, error: "Demasiados dispositivos" }, { status: 400 });
    await guardarSuscripcion({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, fecha: Date.now() }, lista);
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
