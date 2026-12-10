# Recuperación de partidas clásicas (privada)

Generar con `python integrar_recuperacion.py HTML_JINETE HTML_NUEVO`. El HTML de salida verificado tiene SHA-256 `37140c0f82d1ef20ceb6ce24f8893277d667eb9f8278e06a058a3ccde3844c12`.

Ejecutar `node qa-recuperacion.cjs DIR_WEB_360 DIR_DEL_HTML_NUEVO CHROMIUM`. Abre el menú real, restaura dos personajes sintéticos, vuelve al guardado 2.5D anterior y verifica que los guardados fuente siguen idénticos. La copia conserva la clase equivalente, el nivel hasta 100 y la XP que cabe en la nueva escala. Conserva el JSON completo en el respaldo; monedas, inventario y misiones clásicos no se transfieren a la partida jugable. Los datos de una clase no reconocida pueden respaldarse, no se remapean a otra clase automáticamente.

Aún pendiente: probar APK con firma oficial sobre una instalación clásica y comprobar que se conserva el origen de WebView entre versiones. No publicar como migración total.
