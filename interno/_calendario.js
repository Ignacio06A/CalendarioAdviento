// Lógica compartida: qué días están desbloqueados según la hora del SERVIDOR
// (cambiar la fecha del celular o la computadora no sirve de nada).
import { ZONA, ANIO } from "./_dias.js";

// Fecha y hora actuales en la zona horaria del calendario
function partes(fecha) {
  const p = {};
  for (const { type, value } of new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA, year: "numeric", month: "numeric", day: "numeric",
    hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23",
  }).formatToParts(fecha)) p[type] = Number(value);
  return p;
}

// Milisegundos de la medianoche de un día en la zona horaria del calendario
function medianoche(y, m, d) {
  const aprox = Date.UTC(y, m - 1, d);
  const p = partes(new Date(aprox));
  const desfase = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - aprox;
  return aprox - desfase;
}

// Modo prueba: solo con la clave secreta guardada en las variables de entorno
export function claveValida(url) {
  const secreta = process.env.CLAVE_PRUEBA;
  return Boolean(secreta) && new URL(url).searchParams.get("clave") === secreta;
}

export function estado(prueba) {
  // FECHA_SIMULADA sirve solo para probar en tu computadora (servidor-local.mjs)
  const ahora = process.env.FECHA_SIMULADA ? Date.parse(process.env.FECHA_SIMULADA) : Date.now();
  const p = partes(new Date(ahora));
  let hasta = 0; // último día desbloqueado
  if (p.year > ANIO) hasta = 24;
  else if (p.year === ANIO && p.month === 12) hasta = Math.min(p.day, 24);
  const desbloqueados = prueba ? 24 : hasta;
  return {
    ahora,
    inicio: medianoche(ANIO, 12, 1),
    hoy: p.year === ANIO && p.month === 12 && p.day <= 24 ? p.day : 0,
    desbloqueados,
    siguiente: desbloqueados < 24 ? medianoche(ANIO, 12, desbloqueados + 1) : null,
    prueba,
  };
}
