# Sonido 2.5D, candidato no publicado
Base: control/android-370 → overlays hasta himno-estereo.
Receta: `python mezclar.py ../newen-himno-estereo/index.html` requiere NumPy, SciPy y FFmpeg con LAME.
Genera las 15 pistas determinísticamente (en la misma versión de dependencias) conservando la composición e incorporando capas de foley originales. Luego `python parche.py BASE INDEX`.
Cada bioma tiene su mezcla propia. Bosque: hojas, pequeñas bandadas y crujido de madera. No se reutilizan grabaciones de terceros en estas capas.
Efectos: se mantiene el ataque directo con su posición original y se añade una cola corta de dos canales. No cambia el reloj, la detección de un golpe, la información PvP, los guardados ni los controles de volumen.
Mediciones adjuntas: las 15 pistas ya no son el mismo canal duplicado; pico decodificado < 0 dBFS. Chromium decodificó las 15, aunque solo se ejercieron directamente bosque, sur y agua, además de volver de las tres arenas al puerto. Motor offline del mismo juego verificó 16 familias de efectos a paneo central. No hubo prueba en un teléfono físico.
