# ManuLand v0.2.0

Prototipo educativo bilingüe creado para Manuelito. Aplicación web estática, sin backend, cuentas, publicidad ni dependencias de producción. Esta versión incorpora las voces naturales aprobadas: juguetona en español y narradora en inglés.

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
- Abecedario: 27 letras en español/bilingüe y 26 en inglés. Aprender presenta mayúsculas y minúsculas juntas; Practicar pide identificar la mayúscula; Desafío pide identificar la minúscula. En bilingüe, Ñ se pronuncia en español y se explica en inglés que pertenece al abecedario español. La Ñ no aparece como pregunta ni distractor en modalidad solo inglés.
- Desafío: seleccionar una combinación de color + figura, o el grupo de figuras con la cantidad solicitada. El mundo mixto alterna los tipos de preguntas.
- Idioma: botón 🌎 ES + EN / ES / EN (cambia entre los tres). El modo bilingüe dice primero español y después inglés mediante grabaciones naturales precargadas (síntesis del dispositivo solo como respaldo). El idioma se fija durante una pregunta para preservar la interpretación estadística. Se cambia desde el menú o panel parental.
- Altavoz junto a la pregunta: repetir; altavoz de cabecera: activar/desactivar voz.
- Errores sin pérdida de estrellas ni tiempo límite. Se puede elegir de nuevo. Un acierto concede una estrella, terminar una ronda añade cinco estrellas. Continuar manualmente o esperar el siguiente ejercicio.
- El panel parental se abre con ⚙ y una comprobación simple (7 + 8 = 15). No es autenticación ni seguridad real. Ajusta idioma, rango numérico, opciones (2–6), longitud de ronda (5/10/15), voz y adaptación.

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

## Arquitectura

```
index.html                  Entrada
manifest.webmanifest        Nombre, íconos e instalación
sw.js                       Caché offline versionada
css/styles.css              Diseño responsive
data/colors.json            Colores: id, nombres y hex
data/shapes.json            Formas: id, traducciones y género
data/numbers.json           Rangos configurables
data/letters.json           Letras y nombres bilingües
js/content.js               Catálogo, traducciones y nombres numéricos
js/engine.js                Generador y tipos de preguntas
js/progress.js              Persistencia, métricas y selección adaptativa
js/audio.js                 Reproducción secuencial, resolución de grabaciones y respaldo TTS
js/voice-bank.js            Índice de grabaciones por idioma
assets/audio/es/            Banco de grabaciones en español (MP3)
assets/audio/en/            Banco de grabaciones en inglés (MP3)
js/app.js                   Navegación, interfaz y eventos
assets/icons/               Íconos PWA provisionales
tests/                      Pruebas unitarias e integración
```

Los archivos de datos se pueden ampliar sin sustituir el motor. Las palabras nuevas sin grabación se leen mediante síntesis hasta agregar su recurso natural. Conservar IDs de conceptos existentes para no desconectar el historial. Para agregar colores, editar colors.json; para figuras nuevas, añadir el registro y su estilo CSS. Para una nueva categoría, registrar la categoría y su catálogo, definir su renderizado y, si necesita una mecánica especial, añadir su generador; el sistema de intentos y adaptación es común. Los números se generan dinámicamente hasta 100; para superar 100 será necesario ampliar numberWords y los límites en data/numbers.json. Subir el número máximo no requiere editar código si es <= 100. Para cada versión, modificar CACHE en sw.js y el texto de versión y revisar ASSETS si se incorporan recursos. Para los bancos de voz: scripts/plan.mjs organiza textos, scripts/pack-bank.py corta las grabaciones maestras, nivela los clips y los empaqueta en dos bancos MP3 y scripts/update-cache.mjs actualiza el precaché cuando se añade audio. El archivo AUDIO-RESULTS.json registra los cortes aceptados y omitidos; las grabaciones maestras no se incluyen en el ZIP de producción.

## Voces de ManuLand v0.2.0

- 136 clips en español y 127 en inglés, 263 en total, agrupados por idioma en dos sprites MP3 con índice de offsets. No es necesario subir cientos de archivos.
- AudioContext decodifica los bancos y reproduce solo el segmento solicitado. Se priorizan frases completas y se construyen preguntas dinámicas con una secuencia de clips (números compuestos, color + forma, letras).
- Las 100 cifras se cubren con unidades, 1–30, decenas y cien. Los números del 31 en adelante se pueden componer con clips naturales.
- Cuatro felicitaciones y dos mensajes de ánimo; se espera la finalización de la locución antes de avanzar, con un tiempo máximo de respaldo.
- Las pruebas verifican el mapeo y la reproducción simulada, no la pronunciación audible. Confirmar en iPhone/tablet que las voces y frases coinciden, especialmente el inglés.
- El archivo scripts/voice-plan.json contiene el guion con marcas de tiempo, incluyendo los bloques correctivos. No contiene IDs privados ni rutas de grabaciones maestras.

## Actualización desde 0.1.0 o 0.1.1

Sustituir todos los archivos de la raíz y desplegar en el mismo proyecto/dominio. Se mantiene la clave localStorage, por lo que el progreso anterior se conserva en el mismo navegador/origen si no se borran los datos. Tras desplegar, cerrar y volver a abrir la PWA, o recargar nuevamente si aún aparece una versión anterior.

## Pruebas y limitaciones

Se añade prueba de resolución de audio natural, cobertura de números y preguntas, reproducción bilingüe y cancelación simuladas.

Ejecutar `npm test` (Node 18+). No es necesario instalar dependencias para esas pruebas.
- Pruebas de catálogo y traducciones, generación aleatoria, intentos/duplicados, pesos, estadísticas y persistencia.
- Prueba de interfaz con DOM simulado: navegación, aprendizaje, orden de voz bilingüe simulado, ronda, errores y estrellas, panel y rango ampliable.
- Prueba simulada de Service Worker: recursos existentes, caché, limpieza y fallback offline.
- Incluye prueba E2E opcional `tests/browser.cjs` con Playwright y Chromium. Para ejecutarla, tener Playwright y Chromium instalados, levantar servidor en puerto 8765, ejecutar `node tests/browser.cjs` (CHROMIUM_PATH para configurar ejecutable). **No se pudo ejecutar en el entorno de creación** porque el binario Chromium faltaba. Por tanto, no se verificó en un navegador real la apariencia, instalación, audio audible ni PWA offline en dispositivos; esas comprobaciones siguen pendientes.

### Prueba manual recomendada en la tablet/iPhone
1. Abrir desde Vercel, instalar y verificar icono.
2. Cambiar ES/EN/bilingüe, tocar una tarjeta y confirmar que las voces suenan claramente. Confirmar el orden de idiomas en Practicar y Desafío.
3. Fallar tres veces y acertar la cuarta; verificar que el panel registra 25%.
4. Cambiar el rango a 50, confirmar tarjetas y preguntas nuevas.
5. Rotar dispositivo, verificar que los controles se ven y se pueden tocar.
6. Cerrar/reabrir, confirmar progreso. Después de la carga inicial, activar modo avión y comprobar navegación y sonido.
7. Probar con Manuelito y ajustar dificultad, colores, tamaño, voces y ritmo.

### Alcance del prototipo
- Las voces naturales se reproducen desde MP3 incluidos en la caché offline. Se priorizan frases completas y se combinan fragmentos para preguntas dinámicas (por ejemplo, números compuestos y color + figura). Si falta algún fragmento o hay un error de reproducción, la pregunta completa se lee mediante las voces del dispositivo. La síntesis de respaldo puede requerir internet.
- Se validaron técnicamente los cortes y niveles; el entorno no permite escuchar los masters, por lo que la comprobación auditiva y de pronunciación debe hacerse en la tablet. Esta versión sigue siendo un prototipo.
- Gráficos temporales en CSS con sombreado, emojis e icono provisional. No incluye avatar personalizado, mascotas, música, habitación virtual, medallas ni ilustraciones 3D finales.
- No incluye arrastrar/ordenar/emparejar, solo exploración y selección de respuestas, con desafíos combinados y de conteo. Cantidades altas pueden resultar difíciles de distinguir en pantallas pequeñas.
- La selección y configuración son locales; los porcentajes se calculan sobre los intentos guardados, no diagnósticos. Se recomienda supervisión adulta.
