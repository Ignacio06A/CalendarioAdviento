// Servidor para probar el calendario en tu computadora, igual que en Vercel.
//   node servidor-local.mjs          -> http://localhost:3000
// Opcional, en un archivo .env.local (no se sube a internet):
//   CLAVE_PRUEBA=tu-clave-secreta     -> abre http://localhost:3000/?clave=tu-clave-secreta
//   FECHA_SIMULADA=2026-12-10T08:00:00-06:00   -> finge que es otra fecha (solo aquí)
// Si cambias interno/_dias.js, detén el servidor (Ctrl+C) y vuelve a iniciarlo.
// Lo abierto se guarda en memoria (se borra al reiniciar), salvo que pongas en .env.local
// KV_REST_API_URL y KV_REST_API_TOKEN de tu base de datos de Vercel.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.dirname(fileURLToPath(import.meta.url));
const publica = path.join(raiz, "public");

const archivoEnv = path.join(raiz, ".env.local");
if (existsSync(archivoEnv)) {
  for (const linea of readFileSync(archivoEnv, "utf8").split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z_]+)\s*=\s*"?(.*?)"?\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2];
  }
}

const PUERTO = Number(process.env.PORT) || 3000;
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json",
};
// En Vercel todas estas rutas las atiende una sola función (api/index.js) y
// vercel.json les pasa ?ruta=... Aquí hacemos lo mismo para probarlo igual.
const API = { "/api/dias": "dias", "/api/foto": "foto", "/api/abrir": "abrir", "/api/entrada": "entrada", "/api/deseos": "deseos", "/api/cumplir": "cumplir", "/api/avisos": "avisos", "/api/avisar": "avisar", "/api/presencia": "presencia", "/api/pastel": "pastel", "/api/garra": "garra", "/api/album": "album", "/api/mapa": "mapa", "/api/cerca": "cerca" };

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost:" + PUERTO);
    if (API[url.pathname]) {
      url.searchParams.set("ruta", API[url.pathname]);
      const modulo = await import("./api/index.js");
      const manejar = modulo[req.method];
      if (!manejar) { res.writeHead(405).end(); return; }
      const partes = [];
      for await (const parte of req) partes.push(parte);
      const cuerpo = partes.length ? Buffer.concat(partes) : undefined;
      const r = await manejar(new Request(url, { method: req.method, headers: Object.entries(req.headers).filter(([, v]) => typeof v === "string"), body: cuerpo }));
      res.writeHead(r.status, Object.fromEntries(r.headers));
      res.end(Buffer.from(await r.arrayBuffer()));
      return;
    }
    let ruta = decodeURIComponent(url.pathname);
    if (ruta.endsWith("/")) ruta += "index.html";
    const archivo = path.join(publica, path.normalize(ruta));
    if (!archivo.startsWith(publica)) { res.writeHead(403).end(); return; }
    const datos = await readFile(archivo);
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(archivo).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(datos);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("No encontrado");
  }
}).listen(PUERTO, () => console.log("Calendario listo en http://localhost:" + PUERTO));
