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
  const pausados = [];
  for (let n = 1; n <= e.desbloqueados; n++) {
    // Un día pausado no se envía (con tu clave sí, para que lo puedas revisar)
    if (DIAS[n - 1].pausado && !prueba) { pausados.push(n); continue; }
    const dia = { ...DIAS[n - 1] };
    delete dia.pausado;
    // Las fotos también pasan por el servidor, para que no se puedan ver antes
    if (dia.foto) dia.foto = "/api/foto?dia=" + n + (prueba ? "&clave=" + encodeURIComponent(clave) : "");
    // Varias fotos (álbum): cada una con su propia ruta, sin decir el nombre del archivo
    if (Array.isArray(dia.fotos)) dia.fotos = dia.fotos.map(({ archivo, ...f }, i) => ({ ...f, url: "/api/foto?dia=" + n + "&n=" + (i + 1) + (prueba ? "&clave=" + encodeURIComponent(clave) : "") }));
    dias[n] = dia;
  }

  // Días que ya abrió (en modo prueba empieza todo sin abrir, para que puedas ver las animaciones)
  let abiertas = [];
  let entradaVista = false; // en modo prueba siempre se muestra la entrada
  if (!prueba) {
    try { [abiertas, entradaVista] = await Promise.all([leerAbiertas(), leerEntradaVista()]); } catch (error) { console.error(error); }
  }

  return Response.json(
    { ...e, claveIncorrecta: Boolean(clave) && !prueba, dias, pausados, abiertas, entradaVista, guardado: conBaseDeDatos ? "servidor" : "memoria" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
