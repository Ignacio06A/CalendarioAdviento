// GET  /api/deseos               -> los deseos que ella ha echado al buzón
// POST /api/deseos { "txt": "…" } -> guarda un deseo nuevo
import { claveValida } from "./_calendario.js";
import { leerDeseos, agregarDeseo } from "./_guardado.js";
import { enviarATodos, pushListo } from "./_push.js";

const MAXIMO = 120; // deseos en total, por si acaso

export async function GET() {
  try {
    return Response.json({ deseos: await leerDeseos() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ deseos: [], error: "No se pudieron leer" }, { status: 500 });
  }
}

export async function POST(request) {
  let txt = "";
  try { txt = String((await request.json()).txt || "").trim().slice(0, 280); } catch {}
  if (!txt) return Response.json({ ok: false, error: "La carta está vacía" }, { status: 400 });
  const deseo = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), txt, fecha: Date.now(), hecho: false };
  // Tus pruebas con la clave no se guardan
  if (claveValida(request.url)) return Response.json({ ok: true, guardado: false, deseo });
  try {
    if ((await leerDeseos()).length >= MAXIMO) return Response.json({ ok: false, error: "El buzón está lleno" }, { status: 400 });
    await agregarDeseo(deseo);
    // Te avisa a tu celular que llegó una carta nueva
    if (pushListo) {
      const vista = deseo.txt.length > 120 ? deseo.txt.slice(0, 117) + "…" : deseo.txt;
      try { await enviarATodos("tu", { titulo: "💌 Llegó una carta al buzón", texto: vista, url: "/santa.html" }, new URL(request.url).origin); }
      catch (e) { console.error(e); }
    }
    return Response.json({ ok: true, guardado: true, deseo });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
