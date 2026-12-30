# ManuLand v0.4.0-preview.5

Prototipo educativo bilingüe creado para Manuelito. Aplicación web estática, sin backend, cuentas, publicidad ni dependencias de producción. Esta versión previa integra nombres de colores, formas, números 1–20 y letras con voces Beatriz y Belle B de ElevenLabs.

## Publicar en GitHub y Vercel

1. Extraer el ZIP.
2. Crear un repositorio GitHub (por ejemplo, `manuland`).
3. Subir **el contenido extraído a la raíz** del repositorio (index.html, css, js, data, assets, etc.). No introducir una carpeta adicional.
4. En Vercel, New Project → importar el repositorio.
5. Seleccionar Framework Preset: Other. Root Directory: raíz del repositorio. No escribir comando de build ni de instalación; no definir carpeta de salida personalizada.
6. Deploy. Abrir la URL HTTPS proporcionada.

Para pruebas locales, desde la carpeta extraída:
```sh
python3 -m http.server 8000
```
Abrir http://localhost:8000. No abrir index.html mediante doble clic: los módulos y JSON requieren un servidor. Para probar desde otros dispositivos, usar la URL HTTPS de Vercel.

Instalar en iPhone/iPad: Safari → Compartir → Añadir a pantalla de inicio. En Android/Chrome: menú → Instalar aplicación (si está disponible) o Añadir a pantalla de inicio. El botón de instalación del juego muestra indicaciones o usa el evento de instalación del navegador. Antes de desconectar la red, abrir una vez la PWA online y esperar a que el Service Worker termine su instalación.

## Juego

- 13 colores, 10 figuras, abecedario y números 1–20 por defecto. El panel parental permite 1–10, 20, 30, 40, 50 y 100.
- Aprender: tocar tarjetas y escuchar palabras; páginas de seis elementos.
- Practicar: identificar un color, figura o numeral; respuestas aleatorias sin pistas textuales sobre los botones.
- Abecedario: 27 letras en español/bilingüe y 26 en inglés. Aprender presenta mayúsculas y minúsculas juntas; Practicar pide identificar la mayúscula; Desafío pide identificar la minúscula. En bilingüe, Ñ se pronuncia solo en español. La Ñ no aparece como pregunta ni distractor en modalidad solo inglés.
- Desafío: seleccionar una combinación de color + figura, o el grupo de figuras con la cantidad solicitada. El mundo mixto alterna los tipos de preguntas.
- Idioma: botón 🌎 ES + EN / ES / EN (cambia entre los tres). El modo bilingüe dice primero español y después inglés mediante grabaciones naturales donde están disponibles (síntesis del dispositivo opcional y desactivada por defecto). El idioma se fija durante una pregunta para preservar la interpretación estadística. Se cambia desde el menú o panel parental.
- Altavoz junto a la pregunta: repetir; altavoz de cabecera: activar/desactivar voz.
- Errores sin pérdida de estrellas ni tiempo límite. Se puede elegir de nuevo. Un acierto concede una estrella, terminar una ronda añade cinco estrellas. Continuar manualmente o esperar el siguiente ejercicio; ritmo de 1, 3 (predeterminado), 5 segundos o manual, después de la felicitación.
- El panel parental se abre con ⚙ y una comprobación simple (7 + 8 = 15). No es autenticación ni seguridad real. Ajusta idioma, rango numérico, opciones (2–6), longitud de ronda (5/10/15), voz, adaptación y ritmo de avance.

## Mundo: Partes del cuerpo (previsualización)
- Disponible exclusivamente en Aprender. 22 conceptos, nombres en español, inglés o ambos.
- Avatar ilustrado con cuatro vistas, botones de giro y gesto horizontal sobre la figura. No es un modelo 3D continuo; son imágenes de cuatro perspectivas.
- Cuatro encuadres de aprendizaje: cuerpo entero, rostro, manos y pies ampliados. Al seleccionar manos, dedos, pies o dedos de los pies se activa automáticamente la vista ampliada. Seleccionar un punto o nombre resalta la ubicación; algunos conceptos requieren cambiar de orientación automáticamente. El ombligo y las zonas íntimas se indican de manera aproximada sobre la ropa, sin exhibir anatomía íntima.
- Sin nuevos audios, sin síntesis automática ni puntuación en este mundo. Las 139 grabaciones y la música previa se conservan.
- Ilustración basada en las fotografías facilitadas para uso familiar. Revisar antes de distribuir públicamente la aplicación.
- Archivo de contenido y coordenadas: `js/body.js`; arte: `assets/art/body/manu-turnaround.png`.

## Mundo Animal (Aprender)
- 40 animales con nombres en español, inglés y bilingüe, seis por página (última página: cuatro).
- Cinco atlas de ocho ilustraciones originales tipo caricatura 3D; perro golden retriever neutro. 
- Al tocar una tarjeta se resalta. No se añaden audios ni se usa síntesis del dispositivo para estos animales por ahora. No cambia el progreso ni la puntuación. Practicar y Desafío se incorporarán más adelante.
- Catálogo estable y render independiente en `js/animals.js`; imágenes en `assets/art/animals/`.
- Para ampliar, mantener IDs y posiciones de atlas, agregar una nueva hoja y actualizar el precaché.

## Mundo Frutas (Aprender)
- 20 frutas, seis tarjetas por página (última página: dos), tres atlas de ilustraciones 3D. Cada tarjeta presenta una fruta entera y una vista de su interior.
- Nombres en español, inglés y bilingüe. Melocotón y durazno se enseñan como sinónimos de peach.
- Se resaltan las tarjetas al tocarlas; sin audio nuevo, síntesis de voz ni puntuación hasta una futura etapa.
- Mundo Animales conserva su botón rojo; Frutas usa amarillo. El progreso previo se conserva.
- Para ampliar, usar IDs estables y añadir referencias de atlas a `js/fruits.js` y al script de caché.

## Mundo Transportes (Aprender)
- 24 vehículos terrestres, aéreos, acuáticos y de emergencia, cuatro páginas de seis tarjetas.
- Tres atlas 3D de ocho vehículos; nombres bilingües, resaltado al tocar, sin voces ni puntos por ahora.
- Botón verde, menú de ocho mundos en dos filas de cuatro en pantallas horizontales amplias; en vertical, cuadrícula original.
- IDs y grupos de hábitat/transporte estables en `js/transport.js`, preparados para futuros escenarios de práctica. No se han implementado los escenarios ni el modo de práctica de este mundo.

## Seguimiento

- Cada selección, correcta o incorrecta, es un intento. Precisión = aciertos / intentos.
- Precisión al primer intento = preguntas acertadas al primer intento / preguntas con al menos un intento. Una pregunta abandonada tras fallar permanece contabilizada como incompleta. Las preguntas sin ningún intento no se guardan.
- Ejemplo: 3 errores + 1 acierto = 1/4 = 25% de precisión, 0/1 al primer intento y 1/1 completadas.
- Los datos de Practicar y Desafío se pueden filtrar por idioma, modalidad y categoría. Las preguntas bilingües tienen un registro propio.
- En desafíos combinados, se registra un único resultado global, asociado a ambos conceptos. Los aciertos e intentos del concepto se atribuyen a cada componente: no es posible determinar cuál causó una equivocación. El filtro global de categoría considera la categoría primaria de la pregunta; el detalle por concepto incluye asociaciones secundarias.
- Estado orientativo por concepto: menos de 5 preguntas = por evaluar; de 5 en adelante, menos de 60% = necesita refuerzo; 60–79% = en aprendizaje; 80–89% = buen progreso; 90–100% = dominado. No es una evaluación del desarrollo infantil.
- Selección adaptativa: se analizan las últimas 20 preguntas del concepto en ese idioma y modo. Menos de 3 preguntas: peso 4; precisión menor a 60%: peso 6; menor a 80%: peso 3; menor a 90%: peso 2; resto: peso 1. Así, a mayor dificultad, más probabilidad de aparición sin excluir lo ya aprendido. Se evita repetir el concepto primario inmediatamente si hay alternativas.
- localStorage conserva ajustes, estrellas e historial. El panel permite exportar una copia JSON y borrar el progreso. No hay sincronización entre dispositivos ni importación en esta versión. Si se borran los datos del navegador se pierde el historial. No se transmite ningún dato a servidores.
- Aprender no afecta las estadísticas.

## Arquitectura y audio modular

- `data/voice-manifest.json`: diccionario de textos canónicos por idioma y archivo.
- `js/voice-bank.js`: índice generado desde el manifiesto.
- `js/audio.js`: reproducción íntegra de MP3, precarga bajo demanda, cancelación al cambiar de pantalla y pausa de 900 ms entre idiomas. Busca frases completas; no recorta ni concatena palabras.
- `assets/audio/es/colors/` y `assets/audio/en/colors/`: 13 MP3 por idioma.
- `assets/audio/es/shapes/` y `assets/audio/en/shapes/`: 10 MP3 por idioma.
- `assets/audio/es/numbers/` y `assets/audio/en/numbers/`: 20 MP3 por idioma.
- Agregar nuevas grabaciones en `assets/audio/{es,en}/{numbers,letters,phrases}/` y actualizar el manifiesto con la frase exacta que solicita el juego (minúsculas, sin puntuación, guiones convertidos a espacios).
- Ejecutar `node scripts/update-cache.mjs`: valida rutas, regenera banco y caché offline a partir de la versión en package.json. Cambiar también la etiqueta de versión en app.js al publicar.
- Conservar IDs de conceptos y la clave localStorage `manuland.v1` para mantener el historial. Números son ampliables hasta 100 con los límites actuales; nuevas categorías deben registrar catálogo, representación y generación de preguntas.

## Estado de esta versión previa

**Este ZIP es una prueba de integración, no la versión v0.3.0 final.**
Incluye 13 colores, 10 figuras, números 1–20 en ambos idiomas y 53 nombres de letras (139 grabaciones). Los números mayores de 20 mantienen su funcionalidad visual, pero sus voces naturales están pendientes. El resto de vocabulario, instrucciones completas para los modos de preguntas y mensajes de ánimo todavía no tienen archivos naturales.
- En modo Aprender > Colores, Formas, Números (1–20) y Abecedario se reproduce Beatriz (ES) y Belle B (EN) según el idioma seleccionado.
- En Practicar y Desafío de letras se escucha el nombre de la letra objetivo mientras la instrucción completa permanece escrita. Los demás modos conservan sus funciones visuales y estadísticas.
- Por defecto no se habla cuando no existe MP3; para jugar usando instrucciones habladas mientras se completan las grabaciones, activar el respaldo del dispositivo en el panel parental. Puede sonar robótico.
- No usa ElevenLabs durante el juego ni requiere clave API; solo reproduce los archivos locales precargados por el Service Worker.
- Créditos de las voces: elevenlabs.io. Audios generados bajo plan gratuito, destinados a uso no comercial y sujetos a condiciones de atribución; el título del documento incluye elevenlabs.io.
- Tras publicar sobre una versión anterior, abrir online, esperar la actualización del Service Worker y recargar. Si sigue mostrando la versión antigua, cerrar y volver a abrir antes de borrar datos. No borrar datos del sitio salvo que se acepte perder progreso.

## Pruebas

`npm test` ejecuta pruebas del catálogo, estadísticas, UI simulada, reproducibilidad de rutas, orden de audio, pausa/cancelación, respaldo y precaché.
Los 53 MP3 nuevos se decodificaron íntegramente mediante FFmpeg; esto no valida auditivamente cada pronunciación. El entorno no pudo iniciar Chromium (falta el ejecutable), así que las pruebas reales de navegador, audio perceptivo, instalación y offline en dispositivos quedan pendientes.

### Preview 4: abecedario más legible

- Tarjetas de letras con mayúscula y minúscula grandes, en colores distintos.
- Tamaño adaptado a pantallas verticales y horizontales; no cambia las demás categorías.
- CSS y módulo principal con URL de versión para evitar reutilizar el caché anterior.
- Se conservan los 86 MP3. Las grabaciones del abecedario siguen pendientes.

### Próximas etapas propuestas

1. Instrucciones y refuerzos de Practicar y Desafío con audio.
2. Animales, partes del cuerpo, medios de transporte.
3. Objetos cotidianos, alimentos, acciones, opuestos y combinaciones de conceptos.

Estas etapas todavía no están implementadas.

### Preview 5
- 53 grabaciones nuevas, 27 ES / 26 EN; costaron 1.789 créditos según el proveedor.
- Flechas mayores, con color y relieve.
- Felicitaciones y mensajes aleatorios sin nombres, texto y voz del dispositivo si se activa el respaldo; todavía no hay nuevos MP3 de felicitaciones.
- Ritmo de avance configurable en el panel parental (1, 3, 5 s o manual).
- Los 86 MP3 originales se conservan sin cambios.
- Archivos actualizados: index.html, css/styles.css, js/app.js, js/audio.js, js/progress.js, js/voice-bank.js, data/voice-manifest.json, sw.js, package.json; carpetas nuevas assets/audio/es/letters y assets/audio/en/letters.


### Preview 6: música de fondo
- Pista instrumental original generada con Sound, 48 segundos, en bucle.
- Volumen independiente desde el panel parental: 0, 6, 12 (predeterminado), 20 %.
- El volumen se reduce al 20% del nivel elegido durante voces (incluida la pausa entre idiomas); vuelve suavemente después.
- Comienza con la primera interacción del usuario por las restricciones de reproducción automática; se detiene al ocultar la página. No usa ElevenLabs durante el juego.
- El MP3 se almacena con los otros activos offline. Las 139 voces anteriores no se modificaron.
- Verificar escucha y mezcla en el dispositivo real. Las instrucciones y felicitaciones grabadas siguen pendientes.

### v0.4.0-preview.5: instrumentos musicales y deportes
- 18 instrumentos y 18 deportes, tres páginas de seis tarjetas por mundo.
- Ilustraciones 3D originales organizadas en seis atlas de 3 × 2, con módulo de galería común y nombres ES/EN.
- Disponibles en Aprender; tocarlas selecciona la tarjeta sin reproducir grabaciones nuevas. Practicar y Desafío quedan para una etapa posterior.
- Botones índigo y terracota; diez mundos, distribución adaptable. Conserva audios, estrellas y progreso anteriores.
- Actualización incremental: extraer sobre v0.4.0-preview.4, conservando todos los archivos que no aparecen en el ZIP.
