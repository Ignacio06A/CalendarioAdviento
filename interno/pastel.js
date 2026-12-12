// POST /api/pastel { "dia": 8, "txt": "…" } -> el deseo que pidió al soplar las velitas: se guarda y te llega al celular
// POST /api/pastel { "dia": 8, "secreto": true } -> eligió "Es secreto": también se guarda y te avisa
// GET  /api/pastel?clave=…                -> los deseos del pastel (solo con tu clave)
import { claveValida } from "./_calendario.js";
import { leerDeseosPastel, agregarDeseoPastel } from "./_guardado.js";
import { enviarATodos, pushListo } from "./_push.js";

const MAXIMO = 60;

export async function GET(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Falta la clave" }, { status: 403 });
  try {
    return Response.json({ ok: true, deseos: await leerDeseosPastel() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, deseos: [], error: "No se pudieron leer" }, { status: 500 });
  }
}

export async function POST(request) {
  let txt = "", dia = 0, secreto = false;
  try {
    const cuerpo = await request.json();
    txt = String(cuerpo.txt || "").trim().slice(0, 280);
    dia = Math.max(1, Math.min(24, parseInt(cuerpo.dia, 10) || 0));
    secreto = cuerpo.secreto === true;
  } catch {}
  if (secreto) txt = "";
  if (!txt && !secreto) return Response.json({ ok: false, error: "El deseo está vacío" }, { status: 400 });
  const prueba = claveValida(request.url);
  const deseo = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), txt, dia, fecha: Date.now(), ...(secreto ? { secreto: true } : {}) };
  try {
    // Tus pruebas con la clave no se guardan, pero sí te llega el aviso (marcado como prueba)
    if (!prueba) {
      if ((await leerDeseosPastel()).length >= MAXIMO) return Response.json({ ok: false, error: "Ya hay demasiados deseos" }, { status: 400 });
      await agregarDeseoPastel(deseo);
    }
    if (pushListo) {
      const vista = txt.length > 140 ? txt.slice(0, 137) + "…" : txt;
      try {
        const aviso = secreto
          ? { titulo: "🤐 No te quiso contar su deseo", texto: "Sopló las velitas y eligió que es secreto 😏" }
          : { titulo: "🎂 Te contó su deseo", texto: vista };
        await enviarATodos("tu", { titulo: (prueba ? "(prueba) " : "") + aviso.titulo, texto: aviso.texto, url: "/santa.html" }, new URL(request.url).origin);
      } catch (e) { console.error(e); }
    }
    return Response.json({ ok: true, guardado: !prueba });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
