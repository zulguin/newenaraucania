# Ritmo de monturas en exteriores
Parche sobre el candidato de movimientos espectrales, no modifica la beta .370.

El paso, trote, galope y frenada se calculan con la distancia realmente recorrida después de colisiones. El caballo tiene ciclo de patas delanteras/traseras de galope; el puma usa apoyo y salto más bajos. Se conserva la lógica de movimiento y la carga utiliza los límites normales de la ruta. No hay monturas dentro de arena o interiores restringidos.

Cinco diseños alados: Dragón Espectral, Bravakar, Averna, Draco de la Espuma y Cuélebre. Los cuatro primeros recorren su atlas de alas al avanzar y vuelven a la postura de alas en reposo al frenar. Cuélebre mueve solo las regiones de sus alas en su sprite original, sin el efecto sobre la cabeza o la silla. Wawel y Lindwurm conservan locomoción terrestre porque no tienen alas en sus sprites. Los atlas de combate y los anclajes de jinete siguen operando.

Pruebas dirigidas en Chromium con perfiles de prueba y zonas reales: el código elige tramos a partir del camino real, monta, camina, acelera, invierte dirección y se detiene. Combates PvE con enemigos nativos colocados por la prueba. No hay validación sobre todos los mapas, APK físico ni partidas de red. El video es captura del juego ejecutado, no una animación aparte.
