// Envía notificaciones push (Web Push) sin librerías: firma VAPID + cifrado aes128gcm (RFC 8291).
// Necesita VAPID_PUBLICA y VAPID_PRIVADA en las variables de entorno.
import { createECDH, createPrivateKey, createCipheriv, hkdfSync, randomBytes, sign } from "node:crypto";

const b64u = (b) => Buffer.from(b).toString("base64url");
export const VAPID_PUBLICA = process.env.VAPID_PUBLICA || "";
export const pushListo = Boolean(process.env.VAPID_PUBLICA && process.env.VAPID_PRIVADA);

// Solo se aceptan direcciones de los servicios de notificaciones de los navegadores
const SERVICIOS = [/(^|\.)fcm\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];
export function suscripcionValida(s) {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === "https:" && SERVICIOS.some((r) => r.test(u.hostname)) &&
      Buffer.from(s.keys.p256dh, "base64url").length === 65 && Buffer.from(s.keys.auth, "base64url").length === 16;
  } catch { return false; }
}

function firmaVapid(endpoint, contacto) {
  const pub = Buffer.from(process.env.VAPID_PUBLICA, "base64url");
  const llave = createPrivateKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33, 65)), d: process.env.VAPID_PRIVADA } });
  const cab = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const cuerpo = b64u(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contacto }));
  const firma = sign("sha256", Buffer.from(cab + "." + cuerpo), { key: llave, dsaEncoding: "ieee-p1363" });
  return "vapid t=" + cab + "." + cuerpo + "." + b64u(firma) + ", k=" + process.env.VAPID_PUBLICA;
}

function cifrar(sub, texto) {
  const uaPub = Buffer.from(sub.keys.p256dh, "base64url"), auth = Buffer.from(sub.keys.auth, "base64url");
  const ecdh = createECDH("prime256v1"); ecdh.generateKeys();
  const asPub = ecdh.getPublicKey(), compartido = ecdh.computeSecret(uaPub);
  const ikm = Buffer.from(hkdfSync("sha256", compartido, auth, Buffer.concat([Buffer.from("WebPush: info\0"), uaPub, asPub]), 32));
  const sal = randomBytes(16);
  const cek = Buffer.from(hkdfSync("sha256", ikm, sal, Buffer.from("Content-Encoding: aes128gcm\0"), 16));
  const nonce = Buffer.from(hkdfSync("sha256", ikm, sal, Buffer.from("Content-Encoding: nonce\0"), 12));
  const c = createCipheriv("aes-128-gcm", cek, nonce);
  const cifrado = Buffer.concat([c.update(Buffer.concat([Buffer.from(texto), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([sal, rs, Buffer.from([asPub.length]), asPub, cifrado]);
}

// Devuelve el código HTTP del servicio (201 = enviado; 404/410 = ese celular ya no está suscrito)
export async function enviarPush(sub, datos, contacto) {
  const r = await fetch(sub.endpoint, {
    method: "POST",
    headers: { Authorization: firmaVapid(sub.endpoint, contacto), TTL: "86400", Urgency: "high",
      "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream" },
    body: cifrar(sub, JSON.stringify(datos)),
  });
  return r.status;
}

// Manda una notificación a todos los celulares de una lista ("ella" o "tu") y limpia los que ya no existen
import { leerSuscripciones, borrarSuscripcion } from "./_guardado.js";
export async function enviarATodos(lista, datos, origen) {
  const subs = await leerSuscripciones(lista);
  const contacto = origen.startsWith("https:") ? origen : "mailto:avisos@example.com";
  let enviados = 0, fallidos = 0;
  await Promise.all(subs.map(async (s) => {
    try {
      const codigo = await enviarPush(s, datos, contacto);
      if (codigo >= 200 && codigo < 300) enviados++;
      else { fallidos++; if (codigo === 404 || codigo === 410) await borrarSuscripcion(s.endpoint, lista); else console.error("Push respondió", codigo); }
    } catch (e) { fallidos++; console.error(e); }
  }));
  return { enviados, fallidos, dispositivos: subs.length };
}
