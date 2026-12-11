// POST /api/cerca { "dia": 11, "lat": .., "lon": .., "prec": .. } -> guarda tu ubicación y devuelve SOLO la distancia al otro
//   Sin clave = ella. Con tu clave = tú (y con "como": "ella" puedes probar el lado de ella).
//   Las ubicaciones nunca se devuelven: solo la distancia. Se borran solas a los 10 minutos.
import { claveValida, estado } from "./_calendario.js";
import { DIAS } from "./_dias.js";
import { leerUbicacion, guardarUbicacion, primeraVez } from "./_guardado.js";
import { enviarATodos, pushListo } from "./_push.js";

function distancia(a, b) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

async function avisar(lista, datos, origen) {
  if (!pushListo) return;
  try { await enviarATodos(lista, datos, origen); } catch (e) { console.error(e); }
}

export async function POST(request) {
  let c = {};
  try { c = await request.json(); } catch {}
  const prueba = claveValida(request.url);
  const dia = parseInt(c.dia, 10) || 0;
  if (!prueba && (DIAS[dia - 1]?.tipo !== "cerca" || estado(false).desbloqueados < dia))
    return Response.json({ ok: false, error: "Todavía no" }, { status: 403 });
  const quien = prueba && c.como !== "ella" ? "tu" : "ella";
  const otro = quien === "tu" ? "ella" : "tu";
  const lat = Number(c.lat), lon = Number(c.lon), prec = Math.max(0, Math.min(5000, Number(c.prec) || 0));
  const conUbicacion = Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  const origen = new URL(request.url).origin;
  try {
    const yo = conUbicacion ? { lat, lon, prec, t: Date.now() } : await leerUbicacion(quien);
    if (conUbicacion) await guardarUbicacion(quien, yo);
    const el = await leerUbicacion(otro);
    const resp = { ok: true, quien, otro: el ? { hace: Math.round((Date.now() - el.t) / 1000), prec: el.prec } : null };
    if (yo && el) resp.otro.metros = Math.round(distancia(yo, el));
    // Avisos (no en tus pruebas): cuando ella abre el radar y cuando ya están muy cerca
    if (!prueba && conUbicacion && quien === "ella" && await primeraVez("cerca-abrio", 3 * 3600))
      await avisar("tu", { titulo: "📍 Abrió el radar", texto: "Abre el tuyo para que vea cómo te vas acercando 💙", url: "/santa.html#cerca" }, origen);
    if (!prueba && resp.otro?.metros != null && resp.otro.metros < 400 && await primeraVez("cerca-casi", 3 * 3600)) {
      await avisar("tu", { titulo: "💗 Ya casi están juntos", texto: "Está a menos de 400 m de ti", url: "/santa.html#cerca" }, origen);
      await avisar("ella", { titulo: "💙 Ya casi llego", texto: "Estoy a menos de 400 m de ti 😍", url: "/" }, origen);
    }
    return Response.json(resp, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo" }, { status: 500 });
  }
}
