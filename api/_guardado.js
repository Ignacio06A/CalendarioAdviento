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
