// Punto de entrada ÚNICO de la API.
//
// El plan Hobby de Vercel solo permite 12 funciones por despliegue, y el
// calendario ya tenía más. Ahora hay una sola función (esta) y vercel.json
// reenvía cada ruta a ella:
//
//   /api/dias?clave=...   ->   /api/index?ruta=dias&clave=...
//
// Las direcciones para el navegador no cambian. Los handlers de verdad viven
// en interno/ (fuera de api/, así Vercel no los cuenta como funciones).
import * as dias from "../interno/dias.js";
import * as entrada from "../interno/entrada.js";
import * as abrir from "../interno/abrir.js";
import * as foto from "../interno/foto.js";
import * as deseos from "../interno/deseos.js";
import * as cumplir from "../interno/cumplir.js";
import * as avisos from "../interno/avisos.js";
import * as avisar from "../interno/avisar.js";
import * as presencia from "../interno/presencia.js";
import * as pastel from "../interno/pastel.js";
import * as garra from "../interno/garra.js";
import * as album from "../interno/album.js";
import * as mapa from "../interno/mapa.js";
import * as cerca from "../interno/cerca.js";

// Al agregar una ruta nueva: crea interno/miRuta.js, impórtalo aquí, agrégalo
// a esta lista y añade su "rewrite" en vercel.json y en servidor-local.mjs.
const RUTAS = {
  dias, entrada, abrir, foto, deseos, cumplir, avisos, avisar,
  presencia, pastel, garra, album, mapa, cerca,
};

// La ruta puede venir en ?ruta=... (rewrite de vercel.json) o en el propio
// camino (/api/dias), según cómo la pase Vercel. Con cualquiera de las dos sirve.
function nombreRuta(request) {
  const url = new URL(request.url);
  const porParametro = url.searchParams.get("ruta");
  if (porParametro) return porParametro;
  const partes = url.pathname.split("/").filter(Boolean);
  return partes[0] === "api" && partes[1] && partes[1] !== "index" ? decodeURIComponent(partes[1]) : "";
}

async function responder(request) {
  const ruta = nombreRuta(request);
  const modulo = Object.hasOwn(RUTAS, ruta) ? RUTAS[ruta] : null;
  if (!modulo) {
    return Response.json({ ok: false, error: "No encontrado" }, { status: 404 });
  }
  const manejar = modulo[request.method];
  if (typeof manejar !== "function") {
    const permitidos = ["GET", "POST", "PUT", "PATCH", "DELETE"].filter((m) => typeof modulo[m] === "function");
    return new Response("Método no permitido", { status: 405, headers: { Allow: permitidos.join(", ") } });
  }
  return manejar(request);
}

export async function GET(request) { return responder(request); }
export async function POST(request) { return responder(request); }
export async function PUT(request) { return responder(request); }
export async function PATCH(request) { return responder(request); }
export async function DELETE(request) { return responder(request); }
