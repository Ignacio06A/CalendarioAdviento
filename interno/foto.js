// GET /api/foto?dia=5      -> la foto de ese día, solo si ya está desbloqueado
// GET /api/foto?dia=10&n=2 -> la foto 2 del álbum de ese día
import { readFile } from "node:fs/promises";
import path from "node:path";
import { DIAS } from "./_dias.js";
import { estado, claveValida } from "./_calendario.js";

const TIPOS = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const n = Number(params.get("dia")), k = Number(params.get("n")) || 0;
  const e = estado(claveValida(request.url));
  const dia = DIAS[n - 1];
  const archivo = k ? dia?.fotos?.[k - 1]?.archivo : dia?.foto;
  if (!Number.isInteger(n) || n < 1 || n > e.desbloqueados || !archivo) {
    return new Response("Todavía no 😉", { status: 404 });
  }
  const nombre = path.basename(archivo);
  try {
    const datos = await readFile(path.join(process.cwd(), "privado", "fotos", nombre));
    return new Response(datos, {
      headers: {
        "Content-Type": TIPOS[path.extname(nombre).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return new Response("Foto no encontrada", { status: 404 });
  }
}
