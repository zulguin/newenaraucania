# Aros de espalda flotantes

Anclaje detrás de los hombros en lugar de la cintura. Sigue el movimiento del rig, se refleja con el giro y conserva separación del torso; a pie y montado. Vista trasera más ancha y centrada; en diagonal cambia la perspectiva. Lava, Agua y Luna se dibujan por detrás del cuerpo, con oscilación leve y sin añadir texturas. Se mantiene la regla de un elemento de espalda.

Sobre el HTML `f45f2ab2f187992402dfe8319f6d3f6a3b4503cba7015d9b6b5fe17ee0bcf9f3` (corrección del Draco incluida): `python ajustar_aros.py <base HTML> <HTML nuevo>`. Resultado validado `f406d7a9cf06c6f173f42ea4b28dfc6402a1fc34caff85c330f065b46135fe91`.

Prueba `node qa.cjs <HTML nuevo> <ejecutable Chromium>`: 264 combinaciones en 22 personajes, 3 aros, dos lados y poses a pie/montada, y 18 renders de ángulos. Regresión privada con instrumentación separada: 34 monturas, 102 ejecuciones de habilidades a bordo y 34 impactos de poderes de montura. No certifica el lanzamiento público, Android ni las recompensas Biobío aún no reintegradas.
