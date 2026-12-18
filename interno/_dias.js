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
//  tipo: "radio"    -> sintoniza una frecuencia, pasa por emisoras y gana un concurso (frecuencia, emisoras, preguntas, vale)
//  tipo: "basket"   -> uno contra uno: encestar más canastas que tu récord a tiempo (record, segundos, frases, vale)
//  tipo: "garra"    -> máquina de peluches: atrapa cápsulas con mensajes y al final la dorada con el vale (capsulas, vale; {n} = intentos)
//  tipo: "ruleta"   -> ruleta para elegir la peli: ponen las opciones en el momento y la giran (texto, frase, opciones iniciales)
//  tipo: "album"    -> fotos que se revelan como polaroid + espacio para subir la foto de ese día (fotos[{archivo,txt,fecha}], pendiente, ruleta: true = pestaña de ruleta)
//                      en txt, lo que va entre ||…|| sale tapado ("🤫 toca aquí") y se ve al tocarlo
//  tipo: "cerca"    -> distancia en vivo entre los dos celulares (cerca.html); tú lo abres desde el Taller
//  tipo: "mapa"     -> mapa ilustrado con un caminito: lugares[{emoji,nombre,cuando,txt,desde,foto}], final (pregunta a dónde ir); {tiempo} = contador en vivo
//  tipo: "pastel"   -> aniversario: pide un deseo y sopla las velitas; contador en vivo y carta (desde, letrero, carta{titulo,parrafos,firma})
//  tipo: "doomsday" -> saga de 4 capítulos (parte 1 transmisión, 2 test + credencial, 3 guantelete, 4 tiquete + carta)
//                      campos: parte, agente, objetivo (ISO de la función),
//                      funcion{pelicula,cine,fecha,hora,fechaISO,sala,fila,asientos,acompanante}, carta{titulo,parrafos,firma}
//  tipo: "nieve"    -> bola de nieve: la agita y al asentarse sale mensaje + vale (mensaje, vale{emoji,titulo,texto,valido,firma})
//  tipo: "helado"   -> helado de 3 bolas: 3 lamidas a cada una y al derretirse sale mensaje + premio (mensaje, premio{emoji,etiqueta,titulo,texto,pie})
//  tipo: "buscar"   -> búsqueda del tesoro: pistas que se abren en orden y botón de "encontrado" (pistas[], final{etiqueta,titulo,texto}, boton, despues)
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
  // Día 5: Radio Nosotros. Sintoniza el 8 de julio (108.7), pasa por las emisoras y gana el concurso
  { tipo: "radio", titulo: "Radio Nosotros", frecuencia: 108.7,
    emisoras: [
      { f: 93.7,  nombre: "93.7 · OFERTAS",            txt: "Gran promoción: 2×1 en abrazos. Válido solo para mi niña hermosa." },
      { f: 101.1, nombre: "101.1 · ECONOMÍA",          txt: "Se dispara el precio de los besos. Se recomienda pedirlos al por mayor." },
      { f: 105.5, nombre: "105.5 · SE BUSCA",          txt: "Se busca a la mujer más bonita de Costa Rica. Si estás escuchando esto… ya te encontré." },
      { f: 107.9, nombre: "107.9 · LLAMADA DE OYENTE", txt: "Hola, sí… quería saludar a mi novia y decirle que es la princesa más hermosa, preciosa, linda, bella, inteligente, increíble, maravillosa…" },
    ],
    // ok = número de la respuesta correcta (0 = la primera)
    preguntas: [
      { p: "¿Qué es lo que más me da miedo?",          op: ["Las cucarachas voladoras 🪳", "Las alturas 🏔️", "Quedarme sin internet 📵"], ok: 1 },
      { p: "¿Cuándo fue nuestro primer beso?",          op: ["El 11 de septiembre", "El 12 de septiembre", "El 12 de octubre"], ok: 1 },
      { p: "¿Qué película vamos a ir a ver este mes?", op: ["Hunger Games: Amanecer en la cosecha 🏹", "Spider-Man: Brand New Day 🕷️", "Avengers: Doomsday 🦸"], ok: 2 },
    ],
    vale: { titulo: "Vale por un abrazo de 5 minutos", texto: "sin soltarte, aunque se nos duerman los brazos." } },
  // Día 6: la sorpresa la tengo yo. En la chaqueta hay una notita que lleva al juego de frío o caliente en su casa
  { tipo: "fisico",  titulo: "Te toca buscar", texto: "Hoy tu sorpresa no está en esta página…\nEstá más cerca de lo que crees 👀\nPista: alguien que está contigo trae puesta una chaqueta." },
  // Día 7: uno contra uno de basket. Tiene que pasar mi récord antes de que se acabe el tiempo y gana la revancha
  { tipo: "basket", titulo: "Uno contra uno", record: 8, segundos: 40,
    // frases que salen en el marcador según cuántas canastas lleva
    frases: { 1: "¡Eso, mi amor! 🔥", 3: "Ufff, qué puntería 😳", 5: "Ya me estás asustando…", 7: "Ya casi me alcanzas 😬", 8: "¡Empate! Una más y me ganas…" },
    vale: { emoji: "🏀", titulo: "Revancha en tiros de basket", texto: "Quiero mi revancha de basket. Esta vez no me vas a ganar 😤🏀 (y si me ganas otra vez, me debes un beso).",
      valido: "VÁLIDO: CUANDO TÚ QUIERAS", firma: "Con amor, tu novio" } },
  // Día 8: cumplimos 4 años y 5 meses. Pide un deseo y sopla las velitas (una grande por año, una chiquita por mes)
  { tipo: "pastel", titulo: "Hoy cumplimos 4 años y 5 meses", desde: "2022-07-08", letrero: "53 meses",
    carta: {
      titulo: "Feliz aniversario, mi amor",
      parrafos: [
        "Wow, hoy ya son 4 añitos y 5 meses mi amor, ¿puedes creerlo? ¡¡Qué emoción en serio!! 😁",
        "A veces me pongo a pensar en todo lo que hemos vivido juntos preciosa, en cómo ha pasado el tiempo y en todas las cosas que hemos compartido. Hemos tenido momentos preciosos, días difíciles, risas, momentos de solo nosotros, aprendizajes y experiencias que poco a poco han ido construyendo nuestra historia. Y si hay algo que tengo claro, es que no cambiaría nada porque te amo un poquito mucho y quiero seguir contigo mi amor, quiero que sigas siendo tú, quiero que sepas que sigo eligiéndote, que sigo enamorándome de ti y que, incluso después de todo este tiempo, todavía me pongo nervioso a veces 😅 por un beso, un abrazo, una caricia, una mirada.",
        "Gracias por permitirme formar parte de tu vida, por cada abrazo, cada beso, cada sonrisa y hasta por cada momento que contigo lo haces todo increíble, especial. Me encanta saber, pensar en lo afortunado que soy, que entre tantas personas en el mundo, tengo la suerte de caminar de tu mano y tú de la mía con la ayuda de Diosito.",
        "Quiero seguir creciendo a tu lado, aprendiendo a amarte mejor, cuidándote, apoyándote y recordándote todos los días lo importante que eres para mí.",
        "¡Felices 4 añitos y 5 meses mi amor!",
        "Te amo un poquito mucho, ¡te amo con todo mi corazón mi princesa hermosa! 😘❤️",
      ],
      firma: "Con todo mi amor,\nIgnacio",
    } },
  // Día 9: la máquina de la garra. Saca cápsulas con cosas que amo de ella y al final la dorada con el vale
  { tipo: "garra", titulo: "La máquina de los te amo",
    capsulas: [
      { em: "😊", c: "#5b95ff", tag: "UNA COSA QUE AMO DE TI", txt: "Tu risa, que me arregla cualquier día" },
      { em: "🍀", c: "#5ee0a0", tag: "UNA COSA QUE AMO DE TI", txt: "Que me cuidas, me apoyas y contigo me siento siempre muy afortunado" },
      { em: "🌙", c: "#b48bff", tag: "UNA COSA QUE AMO DE TI", txt: "Que eres lo último en lo que pienso antes de dormir" },
      { em: "📅", c: "#ff8fa3", tag: "UN RECUERDO",            txt: "8 de julio de 2022: el día que dijiste que sí 💙" },
      { em: "🪙", c: "#ffb35b", tag: "FICHA EXTRA",            txt: "Esta no sirve para nada, solo quería decirte que te amo" },
      { em: "🧸", c: "#c98b5e", tag: "GARANTÍA",               txt: "Si la garra no te da un peluche, el peluche soy yo" },
    ],
    // {n} = cuántas veces soltó la garra hasta ganar
    vale: { emoji: "😘", titulo: "Vale por {n} besos", texto: "Uno por cada intento que te costó sacar los premios de la máquina. Se cobran todos juntos o de a poquito, como tú quieras 😏",
      valido: "VÁLIDO: CUANDO TÚ QUIERAS", firma: "Con amor, tu novio" } },
  // Día 10: nuestras fotos se revelan como polaroid; al final falta la de hoy (la suben desde el calendario).
  // Las fotos van en privado/fotos. Tiene una segunda pestaña con la ruleta de pelis.
  { tipo: "album", titulo: "Nuestros recuerdos 📸", texto: "Cada foto tiene algo que quiero decirte",
    fotos: [
      { archivo: "dia10-1.jpg", txt: "Esa sonrisa hermosa me tenía loco desde el principio", fecha: "NOV 2022" },
      { archivo: "dia10-2.jpg", txt: "Mi lugar favorito: a tu lado ||(o encima de ti 😏)||", fecha: "MAY 2023" },
      { archivo: "dia10-3.jpg", txt: "Un día tan importante, y tú conmigo 🎓", fecha: "AGO 2023" },
      { archivo: "dia10-4.jpg", txt: "Qué hermosa estabas esa noche ✨ No podía dejar de verte: la más linda de todo el lugar, parecías una princesa… porque lo eres 💙", fecha: "OCT 2023" },
      { archivo: "dia10-5.jpg", txt: "Quiero mil viajes más contigo 🌊", fecha: "ABR 2025" },
      { archivo: "dia10-6.jpg", txt: "Frío afuera, pero contigo siempre calientito", fecha: "DIC 2025" },
      { archivo: "dia10-7.jpg", txt: "Mis caras favoritas del mundo 😜", fecha: "AGO 2026" },
    ],
    tituloMuro: "Todos nuestros recuerdos 💙", textoMuro: "…pero todavía falta uno",
    // El espacio vacío del final: la foto que se toman hoy (máximo 3)
    pendiente: { etiqueta: "10 DIC · PENDIENTE", txt: "Nuestra historia sigue… hay que agregar más, ¿quieres poner una hoy? 💙", otra: "¿Una más? 😏", leyenda: "10 de diciembre 💙", max: 3 },
    // Pestaña "🍿 Ruleta de pelis" dentro del día, para usarla cuando quieran
    ruleta: true },
  // Día 11: qué tan lejos estamos. Con la ubicación de los dos celulares se ven dos corazoncitos que se acercan (cerca.html).
  { tipo: "cerca", titulo: "¿Qué tan lejos estamos?", texto: "Hoy nos vemos… mira cómo me voy acercando 💙" },
  // Día 12: un abrazo de 12 segundos. La pantalla late, el teléfono vibra y al final sale la tarjeta.
  { tipo: "abrazo", titulo: "Un abrazo", texto: "Pon el dedo y no lo sueltes",
    finalTitulo: "12 segundos", finalSub: "uno por cada día que falta para Navidad",
    finalTexto: "Ese latido no era del teléfono: era el mío. Los 12 segundos fueron la muestra; el abrazo de verdad te lo debo. Cobra cuando me veas.",
    finalFirma: "Con todo mi amor, Ignacio" },
  // Día 13 · Operación Doomsday, capítulo 1: una intro de cine revela la invitación y deja una cuenta regresiva.
  { tipo: "doomsday", parte: 1, titulo: "La invitación", texto: "Una señal, una invitación y una cuenta regresiva.",
    agente: "mi niña hermosa", objetivo: "2026-12-16T13:00:00-06:00" },
  // Día 14 · capítulo 2: test de reclutamiento + credencial de agente.
  { tipo: "doomsday", parte: 2, titulo: "Protocolo Vengador", texto: "Cinco preguntas para saber qué heroína llevas dentro.",
    agente: "mi niña hermosa" },
  // Día 15 · capítulo 3: el guantelete. Gana la prueba final y se lleva un vale por una hamburguesa Doomsday.
  { tipo: "doomsday", parte: 3, titulo: "La prueba final", texto: "Seis gemas, una secuencia y una hamburguesa en juego.",
    agente: "mi niña hermosa", objetivo: "2026-12-16T13:00:00-06:00",
    vale: {
      titulo: "Hamburguesa Doomsday",
      detalle: "Válido el miércoles 16 de diciembre, antes de la función.",
      incluye: "Incluye papas y bebida. Canjeable con Ignacio.",
      codigo: "DD-0316-BURGER",
    } },
  // Día 16 · capítulo 4: el día de la función. Tiquete, cuenta regresiva, checklist y carta.
  { tipo: "doomsday", parte: 4, titulo: "El día de la función", texto: "Hoy se abre el portal. Y esta vez no hay plan B: hay palomitas.",
    agente: "mi niña hermosa",
    funcion: {
      pelicula: "Avengers: Doomsday", cine: "Cinemark City Mall", sala: "Sala 3",
      fecha: "Miércoles 16 de diciembre", hora: "1:00 p.m.",
      fechaISO: "2026-12-16T13:00:00-06:00",
      fila: "J", asientos: "11 y 12", acompanante: "Ignacio",
    },
    carta: {
      titulo: "Para mi niña hermosa",
      parrafos: [
        "Hoy no te voy a dar un discurso épico. Bueno, sí, pero corto.",
        "Desde que empezó diciembre te he estado guardando esta sorpresa: un calendario, una transmisión, un test, un guantelete, una hamburguesa… todo para llegar a este momento, verte sentada a mi lado con palomitas, esperando que empiece la película.",
        "El universo se va a salvar otra vez (eso espero). Pero mi misión favorita sigue siendo hacerte feliz: en esta realidad, en las otras y en todas las que inventemos.",
        "Gracias por ser mi persona favorita, mi niña hermosa. Ahora silencio, que empieza lo bueno.",
      ],
      firma: "Te amo un poquito mucho,\nIgnacio",
    } },
  // Día 17: bola de nieve. La agita con el dedo (o sacudiendo el celular), la nieve se asienta y aparece el mensaje + vale.
  { tipo: "nieve", titulo: "Nuestra bola de nieve ❄️",
    texto: "Agítala con el dedo… cuando la nieve se asiente, aparecerá mi mensaje. 💙",
    mensaje: "Te amo un poquito mucho,\nmi niña hermosa. ❄️💙",
    vale: { emoji: "🧸", titulo: "Una tarde de solo nosotros", texto: "Media hora de abrazo, charla y cero celulares. Con mantita obligatoria.",
      valido: "VÁLIDO: CUANDO TÚ QUIERAS", firma: "Con amor, tu novio" } },

  // Día 18: helado. Toca cada bola 3 veces para lamerla; cuando se derrite aparece el mensaje + el premio (se ganó un helado de verdad).
  { tipo: "helado", titulo: "Un helado para ti 🍦",
    texto: "Lame el helado tocando cada bola… cuando se derrita, aparecerá mi mensaje. 💙",
    mensaje: "Te amo un poquito mucho,\nmi niña hermosa. 🍦💙",
    premio: { emoji: "🍦", etiqueta: "¡PREMIO DESBLOQUEADO!", titulo: "Te ganaste un helado 🍦",
      texto: "Uno de verdad, de los que se comen: te lo voy a llevar yo",
      pie: "Con amor, tu novio" } },

  // Día 19: búsqueda del tesoro. El regalo está escondido en la casa; abre las pistas una por una.
  { tipo: "buscar", titulo: "Busca tu regalo",
    texto: "Hoy tu regalo no cabe en la pantalla… está escondido en algún lugar de la casa. Abre las pistas una por una. 🔍",
    pistas: [
      "Está dentro de la casa, en un lugar seguro 🙈",
      "No está en la cocina ni en la sala… está cerca de tus recuerdos 💙",
      "Está donde guardas las fotos de nosotros 📸",
    ],
    final: { etiqueta: "¡TU REGALO ESTÁ AHÍ!", titulo: "Donde guardas las fotos de nosotros 📸",
      texto: "Ahí te espera tu sorpresa de hoy. Búscala con calma… y cuando la encuentres, cuéntame qué te parece" },
    boton: "¡Ya lo encontré! 🎁",
    despues: "¡Eso es mi niña hermosa! Espero que te guste y te funcione mi amor 💙" },
  { tipo: "vale",    titulo: "Vale por hornear galletas", texto: "Prometo lavar los platos después.", pausado: true },
  { tipo: "fisico",  titulo: "Un detalle para llevar", texto: "Busca el paquete número 21. Pista: en el árbol de Navidad.", pausado: true },
  { tipo: "digital", titulo: "Gracias", texto: "Gracias por...", pausado: true },
  { tipo: "vale",    titulo: "Vale por una cita sorpresa", texto: "Tú solo ponte linda, yo me encargo del resto.", pausado: true },
  { tipo: "fisico",  titulo: "¡Feliz Nochebuena!", texto: "Tu regalo principal te está esperando. Y esta vez te lo doy yo en persona.", pausado: true },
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
