# Pulido de escenarios HD · prototipo

Sobre la variante anterior con ambientes (990339066873688d2583e559e891c142caad56ec), añadir `parche.py`, `desgaste/parche.py` y `mar-hd/parche.py` en ese orden. Aplicar después `cadenas-forja/aplicar.py` si se pinta un candidato conjunto. No activar `--qa` en un paquete normal.

- Perímetro: dos variantes pintadas por arena, luces de cristal, vetas, piedra, tela y metales. Se preparan sin sprites descargados. Escritorio 222×249, Android 148×166 para mantener la memoria del recurso. No cambia la cámara ni se rehacen los personajes.
- Osario y Bastión: hierro abollado, remaches, corrosión y corazas dentro de las huellas de cobertura existentes. Misma malla y cantidad de llamadas en la prueba propia. Sin gore ni dependencias.
- Ruinas Bajo el Mar: conchas y ventanal con tiburón en movimiento. La grieta por cercanía vuelve a desaparecer. Es un evento escénico, sin daño, sin colisión nueva y sin disparos. Conserva las cáusticas, peces y burbujas del ambiente anterior. Probado también con emulación de móvil y movimiento reducido.
- Cueva: se mantiene la fuente anterior, sin retocar la estatua ni las cuatro columnas. Texturas de perímetro son independientes.

Nueve arenas con CPU abrieron en Chromium sobre una compilación conjunta de estos visuales, sin errores JS o WebGL; conservan rutas y colisiones de los monumentos y la Campana/Paso del Espejo. Las mallas y el cristal son presupuestos de prueba; no constituyen medida de FPS de Android físico ni de red. Publicación no realizada.
