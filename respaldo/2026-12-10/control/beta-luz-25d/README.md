# Piloto 2.5D luminoso sobre 317.18.371

Se aplica a la copia de la beta web que tiene SHA256 `6b02d3592dd57b7e2a30f4e2564474475802f59a2514027443260a5c550d3c9b` (HTML autocontenido de .371 usado en QA). Es una receta optativa y no una actualización publicada. Usar entrada y salida separadas.

```sh
python3 patch.py beta-371.html beta-candidata.html
python3 patch.py beta-371.html candidate.html --qa
NEWEN_CHROME=/ruta/al/chromium NODE_PATH=/ruta/a/node_modules node test.cjs
python3 placa.py
```

El modo normal no expone el interruptor de diagnóstico ni pausa la simulación. Se retocan el material de la plaza y las casas existentes de Villa de la Corona; las ocho sombras se dibujan como una sola malla no interactiva sin texturas extra. No hay filtro de pantalla, ni pasada de desenfoque, ni iluminación dinámica de sombras, ni HDR de salida. La cámara, el terreno transitable, colisiones, misión, combate, talentos y guardados no cambian. Nada se activa en otros pueblos.

## QA
Capturas en el mismo tiempo y punto de cámara, a 844×390 con agente Android y a 1200×660 de escritorio, ambas en Chromium. En móvil la resolución interna fue 1139×526 en los dos modos. Las llamadas de dibujo pasaron de 69 a 70 en móvil y de 65 a 66 en escritorio; +448 triángulos, sin errores de JavaScript/compilación WebGL y con el mismo contenido de almacenamiento al alternar. La prueba no mide temperatura, cadencia real de cuadros ni FPS de un teléfono o de la aplicación Windows. Los tiempos sincronizados de esta máquina no deben usarse como certificación de rendimiento.

Véase `REFERENCIAS.md` para criterios de movimiento, combate, calidad visual y plataforma.
