// ==========================================================
//  AQUÍ EDITAS LOS 24 DÍAS. Cambia los textos entre comillas.
//  Este archivo vive en el servidor: ella nunca puede verlo.
//  El servidor solo le envía los días cuya fecha ya llegó.
// ==========================================================
//
//  tipo: "digital"  -> el regalo se ve en la pantalla
//  tipo: "fisico"   -> le das una pista para encontrar algo real (se desenvuelve)
//  tipo: "vale"     -> un cupón para canjear contigo (se raspa)
//  tipo: "sticker"  -> un chat misterioso con un video-sticker (video, whatsapp, remitente)
//  tipo: "tiquete"  -> una impresora imprime un tiquete de pedido (tienda, items, total, estado, sello, pista)
//
//  Opcionales en cualquier día:
//    foto:   "dia5.jpg"            (guarda la imagen en la carpeta privado/fotos)
//    enlace: "https://..."         (canción, video, playlist, mapa...)
//    boton:  "Escuchar canción"    (texto del botón del enlace)
//    pausado: true                 (lo deja cerrado aunque ya llegó su fecha, mientras lo terminas)

// Cada día se abre a la medianoche de esta zona horaria
export const ZONA = "America/Costa_Rica";
export const ANIO = 2026;

export const DIAS = [
  { tipo: "digital", titulo: "Empieza la cuenta regresiva", texto: "Hice esto porque quería darte un pequeño regalo, un calendario de adviento. \nEste primer día me gustaría que lo veas un poco y me cuentes que te parece la idea, que lo explores un poco. Te amo un poquito mucho mi niña hermosa, te amo con todo mi corazón." },
  { tipo: "vale",    titulo: "Vale por una noche de película", texto: "Tú eliges la película, yo pongo las palomitas." },
  // Día 3: llega un chat de "Número desconocido" con el sticker escondido
  { tipo: "sticker", titulo: "Sticker", video: "/regalos/sticker-dia3.mp4", whatsapp: "50684347968", remitente: "Tu amor 💙",
    mensajeWhatsapp: "¡Quiero mi sticker! 🥺💙", boton: "Reclamar mi sticker en WhatsApp 💬" },
  // Día 4: el queque de chocolate que le llevó su mamá, como tiquete de pedido
  { tipo: "tiquete", titulo: "Algo dulce", tienda: "🧁 Pastelería Te Amo 💙", pedido: "Pedido #004 · 4 de diciembre",
    items: [["1 ×", "Pedazo de queque de chocolate"], ["Para:", "mi niña hermosa"], ["Repartidora:", "tu mamá 🛵"], ["Ingrediente secreto:", "mucho amor"]],
    total: "Total: ₡ 1 abrazo y 3 besos", estado: "Estado: 🛵 Con tu repartidora", sello: "ENTREGADO A TU MAMÁ ✓",
    pista: "¿Todavía no te llega?\nPídeselo a tu repartidora 😉" },
  // Día 5: pausado: true lo mantiene cerrado aunque ya sea su fecha. Bórralo cuando esté listo.
  { tipo: "digital", titulo: "Un recuerdo", texto: "¿Te acuerdas de este día? (Pon una foto de los dos y cuenta la historia.)", pausado: true },
  { tipo: "fisico",  titulo: "Para tus pies fríos", texto: "Busca el paquete número 6. Pista: revisa debajo de tu almohada." },
  { tipo: "digital", titulo: "5 cosas que amo de ti", texto: "1. Tu risa.\n2. Cómo me escuchas.\n3. ...\n4. ...\n5. ..." },
  { tipo: "vale",    titulo: "Vale por una noche de película", texto: "Tú eliges la película, yo pongo las palomitas." },
  { tipo: "fisico",  titulo: "Un momento calentito", texto: "Busca el paquete número 9. Pista: cerca de las tazas." },
  { tipo: "digital", titulo: "Una playlist para ti", texto: "Canciones que me recuerdan a nosotros.", enlace: "https://open.spotify.com/", boton: "Abrir playlist" },
  { tipo: "digital", titulo: "Donde todo empezó", texto: "El lugar donde nos conocimos.", enlace: "https://maps.google.com/", boton: "Ver en el mapa" },
  { tipo: "fisico",  titulo: "Foto impresa", texto: "Busca el paquete número 12. Pista: dentro de un libro." },
  { tipo: "vale",    titulo: "Vale por un desayuno en la cama", texto: "Elige el fin de semana que quieras." },
  { tipo: "digital", titulo: "Un video para ti", texto: "Grabé esto pensando en ti. (Sube tu video como 'no listado' y pega el enlace.)", enlace: "https://youtube.com/", boton: "Ver video" },
  { tipo: "fisico",  titulo: "Algo para mimarte", texto: "Busca el paquete número 15. Pista: en el baño." },
  { tipo: "digital", titulo: "Mis planes contigo", texto: "Tres cosas que quiero que hagamos el próximo año:\n1. ...\n2. ...\n3. ..." },
  { tipo: "vale",    titulo: "Vale por un paseo navideño", texto: "Salimos a ver luces y tomamos algo rico." },
  { tipo: "fisico",  titulo: "Tu favorito", texto: "Busca el paquete número 18. Pista: donde dejas tu bolso." },
  { tipo: "digital", titulo: "La primera impresión", texto: "Lo que pensé la primera vez que te vi fue..." },
  { tipo: "vale",    titulo: "Vale por hornear galletas", texto: "Prometo lavar los platos después." },
  { tipo: "fisico",  titulo: "Un detalle para llevar", texto: "Busca el paquete número 21. Pista: en el árbol de Navidad." },
  { tipo: "digital", titulo: "Gracias", texto: "Gracias por..." },
  { tipo: "vale",    titulo: "Vale por una cita sorpresa", texto: "Tú solo ponte linda, yo me encargo del resto." },
  { tipo: "fisico",  titulo: "¡Feliz Nochebuena!", texto: "Tu regalo principal te está esperando. Y esta vez te lo doy yo en persona." },
];

// export const DIAS = [
//   { tipo: "digital", titulo: "Empieza la cuenta regresiva", texto: "Hice esto para que cada día de diciembre sepas cuánto te quiero. (Escribe aquí tu mensaje.)" },
//   { tipo: "fisico",  titulo: "Algo dulce", texto: "Busca el paquete número 2. Pista: está donde guardas algo que usas cada mañana." },
//   { tipo: "digital", titulo: "Nuestra canción", texto: "Cada vez que la escucho pienso en ti.", enlace: "https://open.spotify.com/", boton: "Escuchar" },
//   { tipo: "vale",    titulo: "Vale por un masaje", texto: "Canjeable cuando quieras. Sin quejas de mi parte." },
//   { tipo: "digital", titulo: "Un recuerdo", texto: "¿Te acuerdas de este día? (Pon una foto de los dos y cuenta la historia.)" },
//   { tipo: "fisico",  titulo: "Para tus pies fríos", texto: "Busca el paquete número 6. Pista: revisa debajo de tu almohada." },
//   { tipo: "digital", titulo: "5 cosas que amo de ti", texto: "1. Tu risa.\n2. Cómo me escuchas.\n3. ...\n4. ...\n5. ..." },
//   { tipo: "vale",    titulo: "Vale por una noche de película", texto: "Tú eliges la película, yo pongo las palomitas." },
//   { tipo: "fisico",  titulo: "Un momento calentito", texto: "Busca el paquete número 9. Pista: cerca de las tazas." },
//   { tipo: "digital", titulo: "Una playlist para ti", texto: "Canciones que me recuerdan a nosotros.", enlace: "https://open.spotify.com/", boton: "Abrir playlist" },
//   { tipo: "digital", titulo: "Donde todo empezó", texto: "El lugar donde nos conocimos.", enlace: "https://maps.google.com/", boton: "Ver en el mapa" },
//   { tipo: "fisico",  titulo: "Foto impresa", texto: "Busca el paquete número 12. Pista: dentro de un libro." },
//   { tipo: "vale",    titulo: "Vale por un desayuno en la cama", texto: "Elige el fin de semana que quieras." },
//   { tipo: "digital", titulo: "Un video para ti", texto: "Grabé esto pensando en ti. (Sube tu video como 'no listado' y pega el enlace.)", enlace: "https://youtube.com/", boton: "Ver video" },
//   { tipo: "fisico",  titulo: "Algo para mimarte", texto: "Busca el paquete número 15. Pista: en el baño." },
//   { tipo: "digital", titulo: "Mis planes contigo", texto: "Tres cosas que quiero que hagamos el próximo año:\n1. ...\n2. ...\n3. ..." },
//   { tipo: "vale",    titulo: "Vale por un paseo navideño", texto: "Salimos a ver luces y tomamos algo rico." },
//   { tipo: "fisico",  titulo: "Tu favorito", texto: "Busca el paquete número 18. Pista: donde dejas tu bolso." },
//   { tipo: "digital", titulo: "La primera impresión", texto: "Lo que pensé la primera vez que te vi fue..." },
//   { tipo: "vale",    titulo: "Vale por hornear galletas", texto: "Prometo lavar los platos después." },
//   { tipo: "fisico",  titulo: "Un detalle para llevar", texto: "Busca el paquete número 21. Pista: en el árbol de Navidad." },
//   { tipo: "digital", titulo: "Gracias", texto: "Gracias por..." },
//   { tipo: "vale",    titulo: "Vale por una cita sorpresa", texto: "Tú solo ponte linda, yo me encargo del resto." },
//   { tipo: "fisico",  titulo: "¡Feliz Nochebuena!", texto: "Tu regalo principal te está esperando. Y esta vez te lo doy yo en persona." },
// ];
