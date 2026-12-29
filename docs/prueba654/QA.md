# Newen .654 · vista previa integral de control de calidad

Compilación Godot 4.8. PCK SHA-256: `53dbf4a3fe5779e49f330ab6003f0ee9a38a48f189571105f9152ecd65028da4`, 478.407.128 bytes. Esta vista previa independiente no cambia las descargas oficiales ni el juego estable.

- Conserva las correcciones .647–.650 de terreno, guardado, menú y personalización, con apertura animada .654.
- La apertura es un vídeo 2D de 8,2 segundos; el navegador lo reproduce durante la carga existente y lo entrega al motor sin duplicarlo.
- El juego verifica la huella de los 478 MB reconstruidos antes de abrir.
- Para las pruebas de esta vista previa se utilizan perfiles sintéticos aislados. No es una medición de FPS ni una prueba física en Android.

Conserva una copia de tu partida antes de probar. Cierra cualquier otra pestaña de Newen: las páginas del mismo sitio comparten el guardado. Si regresas a una versión anterior, conserva primero tu copia de seguridad anterior.

Comprobación antes de publicación: el navegador Chromium con WebGL2 por software reconstruyó el paquete exacto desde los 14 bloques base y los dos fragmentos de actualización, abrió el menú .654 y conservó byte por byte un perfil sintético .420. La apertura se reprodujo una sola vez y llegó a su duración completa de 8,2 segundos. Los dos fragmentos publicados devuelven HTTP 200 con CORS y su concatenación coincide con SHA-256 `da4fff7ee9492a20a37e764c218a2eb4941284ce93b9b9d6d149e93e4ce5ec5b`.

Transporte del vídeo: se descarga la misma copia MP4 de calidad completa desde el commit inmutable de esta compilación, sin duplicarla en el sitio. Se comprueban su tamaño (1.896.071 bytes) y SHA-256 `6f0054f661ce5a3f26ce30fed6eba9b985dcfbb4d4e3c2ffb616c3ae24647108` antes de reproducirla. Si la carga termina antes de que llegue el vídeo, Godot conserva la apertura nativa OGV como respaldo.
