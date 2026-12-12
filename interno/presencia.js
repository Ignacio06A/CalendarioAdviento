// POST /api/presencia { "id", "disp", "app", "que" }   -> "sigo aquí" (cada pestaña abierta lo manda cada ~25 s)
// POST /api/presencia { "id", "disp", "fuera": true }  -> "ya me fui"
// GET  /api/presencia?clave=…                          -> quién está viendo el calendario ahora (solo tú)
// POST /api/presencia?clave=… { "nombrar": disp, "nombre": "Ella 💙" } -> le pones nombre a un dispositivo
import { claveValida } from "./_calendario.js";
import { marcarPresencia, quitarPresencia, leerPresencia, leerUltimoAvisoEntrada, guardarUltimoAvisoEntrada,
  leerInfoDispositivo, guardarInfoDispositivo, leerNombres, ponerNombre } from "./_guardado.js";
import { enviarATodos, pushListo } from "./_push.js";

// Si sale y vuelve a entrar en menos de esto, no te vuelve a avisar
const ESPERA_ENTRE_AVISOS = 10 * 60 * 1000;
const ID = /^[a-z0-9-]{8,40}$/i;
const corto = (t, n) => String(t || "").trim().slice(0, n);

// "iPhone · Safari" a partir del navegador
function queDispositivo(ua = "") {
  const dispositivo = /iPad/.test(ua) ? "iPad" : /iPhone|iPod/.test(ua) ? "iPhone" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android" : "Tablet Android")
    : /Windows/.test(ua) ? "Computadora (Windows)" : /Macintosh/.test(ua) ? "Mac" : /CrOS/.test(ua) ? "Chromebook" : /Linux/.test(ua) ? "Computadora (Linux)" : "Dispositivo";
  const navegador = /Instagram/.test(ua) ? "Instagram" : /FBAN|FBAV/.test(ua) ? "Facebook" : /WhatsApp/.test(ua) ? "WhatsApp"
    : /EdgA?\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet"
    : /CriOS|Chrome\//.test(ua) ? "Chrome" : /FxiOS|Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
  return { dispositivo, navegador };
}
// Ciudad aproximada (Vercel la calcula con la conexión a internet)
function queCiudad(h) {
  const dec = (v) => { try { return v ? decodeURIComponent(v) : ""; } catch { return v || ""; } };
  const ciudad = dec(h.get("x-vercel-ip-city")), region = dec(h.get("x-vercel-ip-country-region")), pais = h.get("x-vercel-ip-country") || "";
  return [ciudad, pais && pais !== "CR" ? pais : ""].filter(Boolean).join(", ") || (region ? region + (pais ? ", " + pais : "") : "");
}

// Te avisa cuando ella entra al calendario (y antes no había nadie viéndolo)
async function avisarQueEntro(request, info, nombre) {
  if (!pushListo) return;
  const ahora = Date.now();
  if (ahora - (await leerUltimoAvisoEntrada()) < ESPERA_ENTRE_AVISOS) return;
  await guardarUltimoAvisoEntrada(ahora);
  const hora = new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", hour: "numeric", minute: "2-digit" }).format(ahora);
  const quien = nombre || "Alguien";
  const detalle = [info.dispositivo, info.ciudad].filter(Boolean).join(" · ");
  await enviarATodos("tu", { titulo: "👀 " + quien + " está en el calendario", texto: (detalle ? detalle + " · " : "") + hora, url: "/santa.html" }, new URL(request.url).origin);
}

export async function POST(request) {
  let d = {};
  try { d = JSON.parse(await request.text()); } catch {}
  const prueba = claveValida(request.url);

  // Ponerle nombre a un dispositivo (solo tú)
  if (typeof d.nombrar === "string") {
    if (!prueba) return Response.json({ ok: false, error: "Clave incorrecta" }, { status: 403 });
    if (!ID.test(d.nombrar)) return Response.json({ ok: false }, { status: 400 });
    try { await ponerNombre(d.nombrar, corto(d.nombre, 30)); return Response.json({ ok: true }); }
    catch (error) { console.error(error); return Response.json({ ok: false }, { status: 500 }); }
  }

  const id = String(d.id || ""), disp = String(d.disp || d.id || "");
  if (!ID.test(id) || !ID.test(disp)) return Response.json({ ok: false }, { status: 400 });
  // Las visitas con tu clave se cuentan aparte para que no te confundan
  const rol = prueba ? "tu" : "ella";
  const miembro = rol + ":" + disp + ":" + id;
  try {
    if (d.fuera === true) { await quitarPresencia(miembro); return Response.json({ ok: true }); }
    const presentes = await leerPresencia();
    const yaEstaba = presentes.some((m) => m.startsWith(rol + ":" + disp + ":"));
    const anterior = await leerInfoDispositivo(disp);
    const ahora = Date.now();
    const info = {
      ...queDispositivo(request.headers.get("user-agent") || ""),
      app: d.app === true, ciudad: queCiudad(request.headers) || (anterior && anterior.ciudad) || "",
      que: corto(d.que, 80) || "viendo el calendario", rol,
      desde: yaEstaba && anterior && anterior.desde ? anterior.desde : ahora, visto: ahora,
    };
    await guardarInfoDispositivo(disp, info);
    if (rol === "ella" && !presentes.some((m) => m.startsWith("ella:"))) {
      try { await avisarQueEntro(request, info, (await leerNombres())[disp]); } catch (e) { console.error(e); }
    }
    await marcarPresencia(miembro);
    return Response.json({ ok: true });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false }, { status: 500 });
  }
}

export async function GET(request) {
  if (!claveValida(request.url)) return Response.json({ ok: false, error: "Clave incorrecta" }, { status: 403 });
  try {
    const lista = await leerPresencia(), nombres = await leerNombres();
    // agrupar las pestañas por dispositivo
    const porDisp = new Map();
    for (const m of lista) { const [rol, disp] = m.split(":"); if (!porDisp.has(disp)) porDisp.set(disp, { rol, pestanas: 0 }); porDisp.get(disp).pestanas++; }
    const dispositivos = [];
    for (const [disp, x] of porDisp) {
      const info = (await leerInfoDispositivo(disp)) || {};
      dispositivos.push({ disp, rol: x.rol, pestanas: x.pestanas, nombre: nombres[disp] || "", dispositivo: info.dispositivo || "", navegador: info.navegador || "",
        app: Boolean(info.app), ciudad: info.ciudad || "", que: info.que || "", desde: info.desde || 0 });
    }
    dispositivos.sort((a, b) => (a.rol === b.rol ? a.desde - b.desde : a.rol === "ella" ? -1 : 1));
    const ella = dispositivos.filter((x) => x.rol === "ella").length, tu = dispositivos.filter((x) => x.rol === "tu").length;
    return Response.json({ ok: true, ella, tu, dispositivos }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "No se pudo leer" }, { status: 500 });
  }
}
