# Retocar la Francesa arquera sin rehacer su animación

Se usa el atlas del cuerpo original de 1280×1000 con 40 cuadros. Solo se ajusta color y separaciones dentro de la pluma, el tejido azul y el rostro; se mantienen alfa exacto, silueta, equipo y poses. Mantener separados el atlas de trabajo y el de distribución.

Para reproducir desde el ZIP web 317.18.371:

```sh
WEB=/ruta/al/zip/web/descomprimido
ORIG="$WEB/newen-media/f662fe2a0c22b471de74fa2b5d1bd8dcdb153c4c8bb8756d38e38823879d6b64.webp"
python3 retocar_francesa.py recurso "$ORIG" francesa-master.webp
python3 optimizar.py "$ORIG" francesa-master.webp compresion
NEWEN_QA_WEB="$WEB" NEWEN_QA_SPRITE="$PWD/compresion/francesa-q90.webp" NEWEN_CHROME=/ruta/a/chromium node probar.cjs
```

Recomendado WebP q90: 339.196 bytes, 5.680 menos que el recurso anterior, con el alfa intacto y 2,53 unidades RGB de error promedio (escala 0 a 255, ponderado por cobertura) frente al máster. La hoja original muestra el máster; las diferencias de compresión se evalúan por separado. El máster de 920.140 bytes no se embarca. Para empaquetar, reemplazar sólo el recurso del atlas (mantener un nombre de archivo basado en el hash actualizado); no duplicar el original dentro del juego. Para plataformas autocontenidas, usar la receta de retoque como base y empaquetar el mismo q90. No publicar desde este respaldo sin volver a generar y verificar los paquetes de la beta.

La QA de la arena verifica carga, posición, escala y animación con arco. No certifica red, daño ni FPS de un teléfono.
