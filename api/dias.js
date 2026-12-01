// GET /api/dias -> solo los días cuya fecha ya llegó (en Costa Rica)
import { DIAS } from "./_dias.js";
import { estado, claveValida } from "./_calendario.js";
import { leerAbiertas, leerEntradaVista, conBaseDeDatos } from "./_guardado.js";

export async function GET(request) {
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

  // Días que ya abrió (en modo prueba empieza todo sin abrir, para que puedas ver las animaciones)
  let abiertas = [];
  let entradaVista = false; // en modo prueba siempre se muestra la entrada
  if (!prueba) {
    try { [abiertas, entradaVista] = await Promise.all([leerAbiertas(), leerEntradaVista()]); } catch (error) { console.error(error); }
  }

  return Response.json(
    { ...e, claveIncorrecta: Boolean(clave) && !prueba, dias, abiertas, entradaVista, guardado: conBaseDeDatos ? "servidor" : "memoria" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
