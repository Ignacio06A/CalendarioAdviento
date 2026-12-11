// POST /api/mapa { "dia": 11, "txt": "…" }        -> a dónde quiere ir contigo: se guarda y te llega al celular
// POST /api/mapa { "dia": 11, "sorpresa": true }  -> eligió "Sorpréndeme"
// GET  /api/mapa?clave=…                          -> lo que respondió (solo con tu clave)
import { claveValida } from "./_calendario.js";
import { leerLugaresMapa, agregarLugarMapa } from "./_guardado.js";
import { enviarATodos, pushListo } from "./_push.js";

const MAXIMO = 60;

export async function GET(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Falta la clave" }, { status: 403 });
  try {
    return Response.json({ ok: true, lugares: await leerLugaresMapa() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, lugares: [], error: "No se pudieron leer" }, { status: 500 });
  }
}

export async function POST(request) {
  let txt = "", dia = 0, sorpresa = false;
  try {
    const cuerpo = await request.json();
    txt = String(cuerpo.txt || "").trim().slice(0, 200);
    dia = Math.max(1, Math.min(24, parseInt(cuerpo.dia, 10) || 0));
    sorpresa = cuerpo.sorpresa === true;
  } catch {}
  if (sorpresa) txt = "";
  if (!txt && !sorpresa) return Response.json({ ok: false, error: "Está vacío" }, { status: 400 });
  const prueba = claveValida(request.url);
  const lugar = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), txt, dia, fecha: Date.now(), ...(sorpresa ? { sorpresa: true } : {}) };
  try {
    // Tus pruebas con la clave no se guardan, pero sí te llega el aviso (marcado como prueba)
    if (!prueba) {
      if ((await leerLugaresMapa()).length >= MAXIMO) return Response.json({ ok: false, error: "Ya hay demasiados" }, { status: 400 });
      await agregarLugarMapa(lugar);
    }
    if (pushListo) {
      const aviso = sorpresa
        ? { titulo: "🗺️ Quiere que la sorprendas", texto: "Terminó el mapa y eligió “Sorpréndeme” 😏" }
        : { titulo: "🗺️ Quiere ir contigo a…", texto: txt.length > 140 ? txt.slice(0, 137) + "…" : txt };
      try {
        await enviarATodos("tu", { titulo: (prueba ? "(prueba) " : "") + aviso.titulo, texto: aviso.texto, url: "/santa.html" }, new URL(request.url).origin);
      } catch (e) { console.error(e); }
    }
    return Response.json({ ok: true, guardado: !prueba });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
