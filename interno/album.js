// GET    /api/album?dia=10          -> las fotos nuevas que agregaron ese día (solo los datos)
// GET    /api/album?dia=10&id=abc   -> la imagen de una de esas fotos
// POST   /api/album { dia, imagen } -> agrega una foto (imagen = data:image/jpeg;base64,… ya achicada en el celular)
// DELETE /api/album?dia=10&id=abc   -> quita una foto
// Con tu clave de prueba no se guarda nada.
import { DIAS } from "./_dias.js";
import { estado, claveValida } from "./_calendario.js";
import { leerAlbum, agregarFotoAlbum, leerFotoAlbum, quitarFotoAlbum } from "./_guardado.js";

const MAX_BYTES = 700 * 1024; // ~700 KB en base64

function diaValido(request, n) {
  const e = estado(claveValida(request.url));
  const dia = DIAS[n - 1];
  return Number.isInteger(n) && n >= 1 && n <= e.desbloqueados && dia?.tipo === "album" ? dia : null;
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const n = Number(params.get("dia")), id = params.get("id");
  if (!diaValido(request, n)) return new Response("Todavía no 😉", { status: 404 });
  try {
    if (id) {
      if (!(await leerAlbum(n)).some((f) => f.id === id)) return new Response("No está", { status: 404 });
      const datos = await leerFotoAlbum(id);
      const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(datos || "");
      if (!m) return new Response("No está", { status: 404 });
      return new Response(Buffer.from(m[2], "base64"), { headers: { "Content-Type": m[1], "Cache-Control": "private, max-age=86400" } });
    }
    return Response.json({ ok: true, fotos: await leerAlbum(n) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, fotos: [], error: "No se pudo leer" }, { status: 500 });
  }
}

export async function POST(request) {
  let n = 0, imagen = "";
  try {
    const cuerpo = await request.json();
    n = parseInt(cuerpo.dia, 10) || 0;
    imagen = String(cuerpo.imagen || "");
  } catch {}
  const dia = diaValido(request, n);
  if (!dia) return Response.json({ ok: false, error: "Ese día no tiene álbum" }, { status: 400 });
  if (!/^data:image\/(?:jpeg|png|webp);base64,/.test(imagen)) return Response.json({ ok: false, error: "Eso no es una foto" }, { status: 400 });
  if (imagen.length > MAX_BYTES) return Response.json({ ok: false, error: "La foto es muy grande" }, { status: 400 });
  if (claveValida(request.url)) return Response.json({ ok: true, guardado: false });
  try {
    const lista = await leerAlbum(n), max = dia.pendiente?.max || 3;
    if (lista.length >= max) return Response.json({ ok: false, error: "Ya están todas las fotos" }, { status: 400 });
    const meta = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), fecha: Date.now() };
    await agregarFotoAlbum(n, meta, imagen);
    return Response.json({ ok: true, guardado: true, foto: meta });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}

export async function DELETE(request) {
  const params = new URL(request.url).searchParams;
  const n = Number(params.get("dia")), id = params.get("id") || "";
  if (!diaValido(request, n)) return Response.json({ ok: false }, { status: 400 });
  if (claveValida(request.url)) return Response.json({ ok: true, guardado: false });
  try { await quitarFotoAlbum(n, id); return Response.json({ ok: true }); }
  catch (error) { console.error(error); return Response.json({ ok: false }, { status: 500 }); }
}
