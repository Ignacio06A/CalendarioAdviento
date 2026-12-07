// Solo tú, con tu clave:
// GET  /api/avisar?clave=…                                -> cuántos celulares tienen las notificaciones activadas
// POST /api/avisar?clave=…  { "titulo": "…", "texto": "…" } -> les manda una notificación a todos
import { claveValida } from "./_calendario.js";
import { leerSuscripciones, borrarSuscripcion } from "./_guardado.js";
import { enviarPush, pushListo } from "./_push.js";

export async function GET(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Clave incorrecta" }, { status: 403 });
  try {
    return Response.json({ ok: true, listo: pushListo, dispositivos: (await leerSuscripciones()).length }, { headers: { "Cache-Control": "no-store" } });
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
  const origen = new URL(request.url).origin;
  const datos = { titulo: titulo || "Tu calendario de adviento 🎄", texto, url: "/" };
  try {
    const lista = await leerSuscripciones();
    let enviados = 0, fallidos = 0;
    await Promise.all(lista.map(async (s) => {
      try {
        const codigo = await enviarPush(s, datos, origen.startsWith("https:") ? origen : "mailto:avisos@example.com");
        if (codigo >= 200 && codigo < 300) enviados++;
        else { fallidos++; if (codigo === 404 || codigo === 410) await borrarSuscripcion(s.endpoint); else console.error("Push respondió", codigo); }
      } catch (e) { fallidos++; console.error(e); }
    }));
    return Response.json({ ok: true, enviados, fallidos, dispositivos: lista.length });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo enviar" }, { status: 500 });
  }
}
