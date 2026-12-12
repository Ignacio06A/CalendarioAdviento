// POST /api/cumplir?clave=…  { "id": "…", "hecho": true } -> marca un deseo como cumplido (solo tú, con tu clave)
import { claveValida } from "./_calendario.js";
import { cumplirDeseo } from "./_guardado.js";

export async function POST(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Clave incorrecta" }, { status: 403 });
  let id, hecho;
  try { ({ id, hecho } = await request.json()); } catch {}
  try {
    const ok = await cumplirDeseo(String(id), hecho !== false);
    return Response.json({ ok }, { status: ok ? 200 : 404 });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo guardar" }, { status: 500 });
  }
}
