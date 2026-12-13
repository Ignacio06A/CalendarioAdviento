# Ideas para el calendario · día 12

Notas para no perder las ideas. Casi nada de esto está implementado todavía.
Las guardadas pueden servir para el día 12 o para otro día.

## Guardadas (le gustaron)

### 1. La piñata 🪅
Una piñata que ella golpea tocando la pantalla. Al romperse caen 12 dulces y cada uno trae un mensaje corto; uno dorado esconde el vale. Juego puro, sin fotos ni audio, se siente "de fiesta". Rápida de hacer.

- Necesita: 12 mensajes cortos + el vale.
- Mecánica: toques para golpear, rotura, dulces que caen, uno dorado.

### 2. Nuestra bola de nieve ❄️
Una bola de nieve con ustedes adentro. La agita (o arrastra el dedo) y nieva de verdad; cuando la nieve se asienta aparece el mensaje. Usa el sensor del teléfono, se siente física.

- Necesita: una foto (opcional) y el texto.
- Mecánica: `DeviceMotion` / arrastre + nieve en canvas + revelado al asentarse.

### 3. El árbol que se decora 🎄
Un árbol vacío y adornos regados. Ella los arrastra (o toca) para colgarlos y cada uno suelta una frase; al poner la estrella, el árbol se enciende y aparece el vale. Festivo y táctil. Sin fotos.

- Necesita: una frase por adorno + el vale.
- Mecánica: arrastrar/soltar adornos, estrella final, luces.

### 4. Adivina la canción 🎵
Suenan 4 melodías cortas (sintetizadas, sin archivos) y ella elige cuál es "la de ustedes". Cada acierto destapa una línea de la carta.

- Necesita: 3–4 canciones (título/artista) para sacar la melodía.
- Mecánica: Web Audio con notas, opción múltiple, líneas que se revelan.

### 5. La nota de voz 📞
Pantalla de "llamada perdida de Mi amor 💙"; al darle play suena su voz (grabada con el celular) y va apareciendo la transcripción mientras habla. Muy íntimo.

- Necesita: un audio de 20–30 s grabado por él.
- Mecánica: pantalla de llamada, reproductor, transcripción sincronizada.

### 6. El piano de nuestra melodía 🎹
Un pianito donde tiene que repetir una secuencia de notas; cada ronda correcta descubre una palabra y al final se arma el mensaje. Juego de memoria musical, sin archivos.

- Necesita: la frase final (se parte en palabras).
- Mecánica: tipo Simon, teclas de colores, rondas.

### 7. El abrazo que vibra 🤍
**Ya está en el calendario como día 12** (`tipo: "abrazo"`, dentro de `public/index.html`). Boceto original: `bocetos/abrazo.html`. Mantener el dedo en el corazón 12 segundos; la pantalla late, el teléfono vibra y suena un latido suave; al completar aparece una tarjeta con el mensaje.

- Texto elegido: "Ese latido no era del teléfono: era el mío. Los 12 segundos fueron la muestra; el abrazo de verdad te lo debo. Cobra cuando me veas."
- Título: "12 segundos" con subtítulo "uno por cada día que falta para Navidad".
- Firma: "Con todo mi amor, Ignacio".
- Mecánica: mantener presionado, anillo de progreso, vibración + sonido, final con tarjeta.
- Ojo: la vibración existe en Android; en iPhone solo se ve (y se oye) el latido.

## Candidatas (sin decidir)

- **El rompecabezas de nosotros**: una foto en 12 piezas deslizables; al armarla se revela la foto y la frase.
- **La lámpara del genio**: frotar y elegir 1 de 3 deseos/vales.
- **Un cuento con decisiones**: historia corta con opciones que termina en un plan real.
- **El hilo rojo**: arrastrar un hilo hasta unir dos corazones; late y aparece la frase.
- **El faro**: girar el haz de luz en la noche para iluminar el mensaje.
- **El tarot de nosotros**: pasado, presente y futuro en tres cartas.
- **El dado de los 12 planes**: rodar y quedarse con un plan.
- **El ahorcado**: adivinar la frase letra por letra.
- **La casa de nosotros**: tocar objetos de un cuarto para encontrar notas.
- **El mensaje en la botella**: sacar el corcho y desenrollar el papel.
- **El reloj de los recuerdos**: mover las manecillas y ver momentos.
