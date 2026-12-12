// Guarda en el servidor qué días ya se abrieron (Upstash Redis del Marketplace de Vercel).
// Así lo abierto se ve igual en el celular, la compu o cualquier navegador.
// Si la base de datos no está conectada (por ejemplo, en tu computadora), se guarda en memoria.
import { ANIO } from "./_dias.js";

const URL_REDIS = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const LLAVE = "adviento:" + ANIO + ":abiertas";
const LLAVE_ENTRADA = "adviento:" + ANIO + ":entrada";
const memoria = new Set();
let entradaEnMemoria = false;

export const conBaseDeDatos = Boolean(URL_REDIS && TOKEN);

async function redis(...comando) {
  const r = await fetch(URL_REDIS, {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(comando),
  });
  if (!r.ok) throw new Error("Redis respondió " + r.status);
  return (await r.json()).result;
}

export async function leerAbiertas() {
  const lista = conBaseDeDatos ? await redis("SMEMBERS", LLAVE) : [...memoria];
  return lista.map(Number).sort((a, b) => a - b);
}

export async function marcarAbierta(n) {
  if (conBaseDeDatos) await redis("SADD", LLAVE, String(n));
  else memoria.add(n);
}

// La entrada (cristal empañado + sobre) se muestra solo hasta que ella abre la carta
export async function leerEntradaVista() {
  return conBaseDeDatos ? (await redis("GET", LLAVE_ENTRADA)) === "1" : entradaEnMemoria;
}

export async function marcarEntradaVista() {
  if (conBaseDeDatos) await redis("SET", LLAVE_ENTRADA, "1");
  else entradaEnMemoria = true;
}

// Deseos que ella escribe en el buzón: una lista guardada como texto JSON
const LLAVE_DESEOS = "adviento:" + ANIO + ":deseos";
let deseosEnMemoria = [];

export async function leerDeseos() {
  if (!conBaseDeDatos) return deseosEnMemoria;
  const texto = await redis("GET", LLAVE_DESEOS);
  try { return texto ? JSON.parse(texto) : []; } catch { return []; }
}

async function guardarDeseos(lista) {
  if (conBaseDeDatos) await redis("SET", LLAVE_DESEOS, JSON.stringify(lista));
  else deseosEnMemoria = lista;
}

export async function agregarDeseo(deseo) {
  const lista = await leerDeseos();
  lista.push(deseo);
  await guardarDeseos(lista);
}

export async function cumplirDeseo(id, hecho) {
  const lista = await leerDeseos();
  const d = lista.find((x) => x.id === id);
  if (!d) return false;
  d.hecho = Boolean(hecho);
  await guardarDeseos(lista);
  return true;
}

// Celulares que activaron las notificaciones (una por dispositivo, guardadas por su "endpoint").
// lista "ella" = los avisos que tú le mandas · lista "tu" = tus avisos de "ella entró al calendario"
const LLAVES_AVISOS = { ella: "adviento:" + ANIO + ":suscripciones", tu: "adviento:" + ANIO + ":suscripciones-tu" };
const suscripcionesEnMemoria = { ella: new Map(), tu: new Map() };
const llaveAvisos = (lista) => LLAVES_AVISOS[lista] || LLAVES_AVISOS.ella;
const memoriaAvisos = (lista) => suscripcionesEnMemoria[lista] || suscripcionesEnMemoria.ella;

export async function guardarSuscripcion(sub, lista = "ella") {
  if (conBaseDeDatos) await redis("HSET", llaveAvisos(lista), sub.endpoint, JSON.stringify(sub));
  else memoriaAvisos(lista).set(sub.endpoint, sub);
}

export async function leerSuscripciones(lista = "ella") {
  if (!conBaseDeDatos) return [...memoriaAvisos(lista).values()];
  const plano = (await redis("HGETALL", llaveAvisos(lista))) || [];
  const res = [];
  for (let i = 1; i < plano.length; i += 2) { try { res.push(JSON.parse(plano[i])); } catch {} }
  return res;
}

export async function borrarSuscripcion(endpoint, lista = "ella") {
  if (conBaseDeDatos) await redis("HDEL", llaveAvisos(lista), endpoint);
  else memoriaAvisos(lista).delete(endpoint);
}

// Cuándo fue tu último aviso de "entró", para no llenarte de notificaciones
const LLAVE_ULTIMO_AVISO = "adviento:" + ANIO + ":ultimo-aviso-entrada";
let ultimoAvisoEnMemoria = 0;
export async function leerUltimoAvisoEntrada() {
  return conBaseDeDatos ? Number(await redis("GET", LLAVE_ULTIMO_AVISO)) || 0 : ultimoAvisoEnMemoria;
}
export async function guardarUltimoAvisoEntrada(ms) {
  if (conBaseDeDatos) await redis("SET", LLAVE_ULTIMO_AVISO, String(ms));
  else ultimoAvisoEnMemoria = ms;
}

// Quién está viendo el calendario ahora mismo: cada pestaña abierta avisa cada ~25 s
const LLAVE_PRESENCIA = "adviento:" + ANIO + ":presencia";
const presenciaEnMemoria = new Map();
export const VENTANA_PRESENCIA = 70 * 1000; // si no avisa en 70 s, ya se fue

export async function marcarPresencia(miembro, ahora = Date.now()) {
  if (conBaseDeDatos) {
    await redis("ZADD", LLAVE_PRESENCIA, String(ahora), miembro);
    await redis("PEXPIRE", LLAVE_PRESENCIA, String(VENTANA_PRESENCIA * 2));
  } else presenciaEnMemoria.set(miembro, ahora);
}

export async function quitarPresencia(miembro) {
  if (conBaseDeDatos) await redis("ZREM", LLAVE_PRESENCIA, miembro);
  else presenciaEnMemoria.delete(miembro);
}

export async function leerPresencia(ahora = Date.now()) {
  const desde = ahora - VENTANA_PRESENCIA;
  if (conBaseDeDatos) {
    await redis("ZREMRANGEBYSCORE", LLAVE_PRESENCIA, "0", String(desde));
    return (await redis("ZRANGE", LLAVE_PRESENCIA, "0", "-1")) || [];
  }
  for (const [m, t] of presenciaEnMemoria) if (t < desde) presenciaEnMemoria.delete(m);
  return [...presenciaEnMemoria.keys()];
}

// Datos de cada dispositivo (tipo, ciudad, qué está viendo) y los nombres que tú les pones
const LLAVE_INFO = "adviento:" + ANIO + ":presencia-info";
const LLAVE_NOMBRES = "adviento:" + ANIO + ":nombres";
const infoEnMemoria = new Map(), nombresEnMemoria = new Map();

export async function leerInfoDispositivo(disp) {
  if (!conBaseDeDatos) return infoEnMemoria.get(disp) || null;
  try { return JSON.parse(await redis("HGET", LLAVE_INFO, disp)); } catch { return null; }
}
export async function guardarInfoDispositivo(disp, info) {
  if (conBaseDeDatos) await redis("HSET", LLAVE_INFO, disp, JSON.stringify(info));
  else infoEnMemoria.set(disp, info);
}
export async function leerNombres() {
  if (!conBaseDeDatos) return Object.fromEntries(nombresEnMemoria);
  const plano = (await redis("HGETALL", LLAVE_NOMBRES)) || [];
  const res = {};
  for (let i = 0; i < plano.length; i += 2) res[plano[i]] = plano[i + 1];
  return res;
}
export async function ponerNombre(disp, nombre) {
  if (conBaseDeDatos) { if (nombre) await redis("HSET", LLAVE_NOMBRES, disp, nombre); else await redis("HDEL", LLAVE_NOMBRES, disp); }
  else if (nombre) nombresEnMemoria.set(disp, nombre); else nombresEnMemoria.delete(disp);
}

// Deseos que pide al soplar las velitas del pastel (solo tú los ves, en el Taller)
const LLAVE_DESEOS_PASTEL = "adviento:" + ANIO + ":deseos-pastel";
let deseosPastelEnMemoria = [];

export async function leerDeseosPastel() {
  if (!conBaseDeDatos) return deseosPastelEnMemoria;
  const texto = await redis("GET", LLAVE_DESEOS_PASTEL);
  try { return texto ? JSON.parse(texto) : []; } catch { return []; }
}

export async function agregarDeseoPastel(deseo) {
  const lista = await leerDeseosPastel();
  lista.push(deseo);
  if (conBaseDeDatos) await redis("SET", LLAVE_DESEOS_PASTEL, JSON.stringify(lista));
  else deseosPastelEnMemoria = lista;
}

/* ---------- Besos de la garra: cada partida que gana, con cuántas veces soltó la garra ---------- */
const LLAVE_BESOS_GARRA = "adviento:" + ANIO + ":besos-garra";
let besosGarraEnMemoria = [];

export async function leerBesosGarra() {
  if (!conBaseDeDatos) return besosGarraEnMemoria;
  const texto = await redis("GET", LLAVE_BESOS_GARRA);
  try { return texto ? JSON.parse(texto) : []; } catch { return []; }
}

export async function agregarBesosGarra(partida) {
  const lista = await leerBesosGarra();
  lista.push(partida);
  if (conBaseDeDatos) await redis("SET", LLAVE_BESOS_GARRA, JSON.stringify(lista));
  else besosGarraEnMemoria = lista;
}

/* ---------- Fotos nuevas del álbum (las que se toman ese día y suben desde el calendario) ---------- */
const llaveAlbum = (dia) => "adviento:" + ANIO + ":album-" + dia;
const llaveAlbumImg = (id) => "adviento:" + ANIO + ":album-img:" + id;
const albumEnMemoria = {}, albumImgEnMemoria = {};

export async function leerAlbum(dia) {
  if (!conBaseDeDatos) return albumEnMemoria[dia] || [];
  const texto = await redis("GET", llaveAlbum(dia));
  try { return texto ? JSON.parse(texto) : []; } catch { return []; }
}

export async function agregarFotoAlbum(dia, meta, imagen) {
  const lista = await leerAlbum(dia);
  lista.push(meta);
  if (conBaseDeDatos) {
    await redis("SET", llaveAlbumImg(meta.id), imagen);
    await redis("SET", llaveAlbum(dia), JSON.stringify(lista));
  } else { albumImgEnMemoria[meta.id] = imagen; albumEnMemoria[dia] = lista; }
}

export async function leerFotoAlbum(id) {
  return conBaseDeDatos ? await redis("GET", llaveAlbumImg(id)) : albumImgEnMemoria[id] || null;
}

export async function quitarFotoAlbum(dia, id) {
  const lista = (await leerAlbum(dia)).filter((f) => f.id !== id);
  if (conBaseDeDatos) {
    await redis("SET", llaveAlbum(dia), JSON.stringify(lista));
    await redis("DEL", llaveAlbumImg(id));
  } else { albumEnMemoria[dia] = lista; delete albumImgEnMemoria[id]; }
}

/* ---------- Mapa: a dónde quiere ir contigo (el último lugar del mapa) ---------- */
const LLAVE_LUGARES_MAPA = "adviento:" + ANIO + ":lugares-mapa";
let lugaresMapaEnMemoria = [];

export async function leerLugaresMapa() {
  if (!conBaseDeDatos) return lugaresMapaEnMemoria;
  const texto = await redis("GET", LLAVE_LUGARES_MAPA);
  try { return texto ? JSON.parse(texto) : []; } catch { return []; }
}

export async function agregarLugarMapa(lugar) {
  const lista = await leerLugaresMapa();
  lista.push(lugar);
  if (conBaseDeDatos) await redis("SET", LLAVE_LUGARES_MAPA, JSON.stringify(lista));
  else lugaresMapaEnMemoria = lista;
}

/* ---------- Qué tan lejos están: la última ubicación de cada uno (se borra sola a los 10 min) ---------- */
const cercaEnMemoria = {};
const unaVezEnMemoria = {};

export async function leerUbicacion(quien) {
  const llave = "adviento:" + ANIO + ":cerca-" + quien;
  if (!conBaseDeDatos) { const x = cercaEnMemoria[llave]; return x && x.vence > Date.now() ? x.dato : null; }
  const texto = await redis("GET", llave);
  try { return texto ? JSON.parse(texto) : null; } catch { return null; }
}

export async function guardarUbicacion(quien, dato, segundos = 600) {
  const llave = "adviento:" + ANIO + ":cerca-" + quien;
  if (conBaseDeDatos) await redis("SET", llave, JSON.stringify(dato), "EX", String(segundos));
  else cercaEnMemoria[llave] = { dato, vence: Date.now() + segundos * 1000 };
}

// true solo la primera vez dentro de ese tiempo (para no mandar el mismo aviso muchas veces)
export async function primeraVez(nombre, segundos) {
  const llave = "adviento:" + ANIO + ":una-vez-" + nombre;
  if (conBaseDeDatos) return (await redis("SET", llave, "1", "NX", "EX", String(segundos))) === "OK";
  if ((unaVezEnMemoria[llave] || 0) > Date.now()) return false;
  unaVezEnMemoria[llave] = Date.now() + segundos * 1000;
  return true;
}
