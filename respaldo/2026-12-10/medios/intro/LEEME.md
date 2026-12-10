# Intro de Newen · prueba visual

13 segundos, 1280×720, MP4 H.264 + AAC, aproximadamente 2,8 MB. Es un adelanto privado, no un archivo incorporado a un instalador ni un video publicado. Para la futura versión adjunta, usar intro saltable y reproducir después de una acción del usuario; el juego debe abrir también sin audio y sin el video.

Referencia creativa: [Lemo-Opuscar de LemoLab](https://github.com/lemomo-ai/lemo-opuscar), visto en LuaTech. Se adapta la idea de animar por código y renderizar a video fuera del juego; no se instaló su plugin ni se copiaron demos, estilos, guías ni narración. Este clip solo usa arte original de Newen (Valle, Puerto y Volcán), el ícono N y el tema de camino de colonos.

Reproducir con el HTML privado del juego SHA ecd21908bfe3285a7321d28fab14c81fa46ff250db40689c80fbd669bf40f456 y el original newen-icon.png.b64 de tools/newen361 en el repo. Correr `python extraer_medios_newen.py HTML ARCHIVO_ICONO`, después `python render_intro.py`. Requiere Pillow, FFmpeg, tipos Playfair Display y DejaVu Sans. Las ilustraciones y la música se extraen localmente; no mantener una segunda copia de medios en el repo. El video pasó decodificación y revisión de cuatro fotogramas.
