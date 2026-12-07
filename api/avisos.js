// GET  /api/avisos                         -> la llave pública para activar notificaciones
// POST /api/avisos { "suscripcion": {...} } -> guarda el celular que activó las notificaciones
import { guardarSuscripcion, leerSuscripciones } from "./_guardado.js";
import { VAPID_PUBLICA, pushListo, suscripcionValida } from "./_push.js";

const MAXIMO = 20; // dispositivos, por si acaso

export async function GET() {
  return Response.json({ publica: pushListo ? VAPID_PUBLICA : null }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
  let sub;
  try { sub = (await request.json()).suscripcion; } catch {}
  if (!sub || !suscripcionValida(sub)) return Response.json({ ok: false, error: "Suscripción no válida" }, { status: 400 });
  try {
    const lista = await leerSuscripciones();
    if (!lista.some((s) => s.endpoint === sub.endpoint) && lista.length >= MAXIMO) return Response.json({ ok: false, error: "Demasiados dispositivos" }, { status: 400 });
    await guardarSuscripcion({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, fecha: Date.now() });
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
