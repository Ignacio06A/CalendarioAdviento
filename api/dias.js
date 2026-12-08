// GET /api/dias -> solo los días cuya fecha ya llegó (en Costa Rica)
import { DIAS } from "./_dias.js";
import { estado, claveValida } from "./_calendario.js";

export function GET(request) {
  const url = new URL(request.url);
  const clave = url.searchParams.get("clave");
  const prueba = claveValida(request.url);
  const e = estado(prueba);

  const dias = {};
  for (let n = 1; n <= e.desbloqueados; n++) {
    const dia = { ...DIAS[n - 1] };
    // Las fotos también pasan por el servidor, para que no se puedan ver antes
    if (dia.foto) dia.foto = "/api/foto?dia=" + n + (prueba ? "&clave=" + encodeURIComponent(clave) : "");
    dias[n] = dia;
  }

  return Response.json(
    { ...e, claveIncorrecta: Boolean(clave) && !prueba, dias },
    { headers: { "Cache-Control": "no-store" } },
  );
}
