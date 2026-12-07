// POST /api/presencia { "id": "…" }               -> "sigo aquí" (cada pestaña abierta lo manda cada ~25 s)
// POST /api/presencia { "id": "…", "fuera": true } -> "ya me fui"
// GET  /api/presencia?clave=…                      -> cuántas personas están viendo el calendario ahora (solo tú)
import { claveValida } from "./_calendario.js";
import { marcarPresencia, quitarPresencia, leerPresencia, leerUltimoAvisoEntrada, guardarUltimoAvisoEntrada } from "./_guardado.js";
import { enviarATodos, pushListo } from "./_push.js";

// Si sale y vuelve a entrar en menos de esto, no te vuelve a avisar
const ESPERA_ENTRE_AVISOS = 10 * 60 * 1000;

// Te avisa cuando ella entra al calendario (y antes no había nadie viéndolo)
async function avisarQueEntro(request, miembro) {
  if (!pushListo || !miembro.startsWith("ella:")) return;
  const presentes = await leerPresencia();
  if (presentes.some((m) => m.startsWith("ella:"))) return;            // ya estaba ahí
  const ahora = Date.now();
  if (ahora - (await leerUltimoAvisoEntrada()) < ESPERA_ENTRE_AVISOS) return;
  await guardarUltimoAvisoEntrada(ahora);
  const hora = new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", hour: "numeric", minute: "2-digit" }).format(ahora);
  await enviarATodos("tu", { titulo: "👀 Está en el calendario", texto: "Alguien acaba de abrir el calendario (" + hora + ")", url: "/santa.html" }, new URL(request.url).origin);
}

export async function POST(request) {
  let id = "", fuera = false;
  try { const d = JSON.parse(await request.text()); id = String(d.id || ""); fuera = d.fuera === true; } catch {}
  if (!/^[a-z0-9-]{8,40}$/i.test(id)) return Response.json({ ok: false }, { status: 400 });
  // Las visitas con tu clave se cuentan aparte para que no te confundan
  const miembro = (claveValida(request.url) ? "tu:" : "ella:") + id;
  try {
    if (fuera) await quitarPresencia(miembro);
    else {
      try { await avisarQueEntro(request, miembro); } catch (e) { console.error(e); }
      await marcarPresencia(miembro);
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false }, { status: 500 });
  }
}

export async function GET(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Clave incorrecta" }, { status: 403 });
  try {
    const lista = await leerPresencia();
    return Response.json({ ok: true, ella: lista.filter((m) => m.startsWith("ella:")).length, tu: lista.filter((m) => m.startsWith("tu:")).length },
      { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo leer" }, { status: 500 });
  }
}
