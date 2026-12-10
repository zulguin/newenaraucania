# Continuidad de Newen Survival

Actualizado: 10 de diciembre de 2026. Este documento vive junto al código. Los estados se cambian con pruebas, no por haber visto un nombre o una imagen en un catálogo.

**Versión pública de referencia:** v317.18.360. **Candidata de trabajo:** 317.18.363, vista 2.5D fija, Android APK y Windows como instaladores; iPhone juega desde la web. El respaldo y GitHub Actions no son una publicación. Mantener un canal por plataforma y el mismo contenido.

## Qué hay que conservar

| Contenido | Prueba actual o condición pendiente |
|---|---|
| Mapas y rutas | El catálogo privado enumera 24 mapas, 142 cadenas de misión y 438 tramos internos; no certifica los siete mundos europeos del clásico ni los pasos completos. Probar cada camino, puerta, requisito y salida, incluidos ríos, canales y entradas ocultas. |
| Personajes, equipo y monturas | 22 personajes y 36 monturas en el catálogo. Conservar origen, clase, poderes, poses, armas y capas de piel, armadura, espalda y alas; guardar también la forma de desbloquear cada recompensa. El Puma y el Corcel del Biobío son distintos del Corcel del Castillo. |
| Jefes secretos y eventos | Mantener rastreo separado de Chalo y Mochila Camping, Conejo Lunar, Maite/Küyen, Cérbero, Quetzalcóatl y su montura secreta, Cipactli/Pincoya, guardianes del bosque y Onimai. Estos dos últimos aún requieren identificar el encuentro exacto. No reponer un jefe con otro homónimo. |
| Mazmorras probadas en candidata | Rosa del Alba, Pachamama/Inti, Umbral del Biobío en ambas rutas, Castillo en Normal/Difícil/Infierno. El evento secreto de Quetzalcóatl es independiente de Pachamama. Preservar también piratas, Caicai, Ten-Ten, Castillo, pruebas de retorno y cada botín. Consultar las pruebas individuales. |
| Memorias y partidas | Conservar datos de personajes, nivel/XP, inventario, monedas, memorias de historia, misiones activas y completadas, jefes vencidos, títulos, marcas, desbloqueos y ranuras de mochila. Hay recuperación clásica parcial en copia: clase, nivel, XP compatible, monedas, materiales y mochilas compatibles; parte de equipo/misiones sigue como archivo, no se da por migrada. No guardar partidas reales en GitHub ni desinstalar para actualizar. |
| Arenas y servidor | Separar arena con bots, multijugador real, clasificación, lista de amigos, intercambio y party. Los ensayos locales no prueban ranking verificable ni control de la Vigilia del Biobío por servidor. Mantener el botín único de jefe fuera del comercio. |
| Identidad y materiales | N dorada de Newen, pantallas de carga/entrada/salida/victoria/derrota, banda sonora, arte original, fuentes y licencia de recursos externos. Mantener backups independientes de los perfiles de jugador. |

## Mapa por mapa (catálogo de la candidata)

| ID estable | Nombre visible | Cadenas | Tramos |
|---|---|---:|---:|
| `america` | Chile · Valle Ancestral | 15 | 54 |
| `selva` | Mundo 2 · Selva Nocturna | 17 | 70 |
| `cordillera` | Mundo 3 · Cordillera del Eclipse | 9 | 26 |
| `europe` | Europa · Camino de la Rosa | 24 | 60 |
| `frontier` | Mundo 4 · Costa de la Resistencia | 9 | 29 |
| `subsoil-0` | Subsuelo · Galerías de la Raíz | 3 | 15 |
| `subsoil-1` | Subsuelo · Bosque de Hongos | 3 | 16 |
| `subsoil-2` | Subsuelo · Forjas del Eclipse | 2 | 14 |
| `subsoil-3` | Subsuelo · Abismo de Cristal | 2 | 14 |
| `subsoil-4` | Subsuelo · Galerías de la Rosa | 4 | 16 |
| `subsoil-5` | Subsuelo · Minas de la Campana | 3 | 15 |
| `dungeon-submundo` | Camino al submundo | 6 | 8 |
| `dungeon-elite` | Soldados élites | 6 | 8 |
| `marcha` | Europa II · La Marca del Pacto | 25 | 35 |
| `marcha-aljibe` | Aljibe de la Media Luna | 3 | 6 |
| `marcha-ciudadela` | Ciudadela del Viento | 3 | 6 |
| `maule` | Cascada del Maule | 1 | 4 |
| `pukara` | Volcán del Pukará | 1 | 4 |
| `draconario` | Santuario de los Dos Alientos | 1 | 3 |
| `pirate-cove` | La Bodega de la Marea Hueca | 1 | 10 |
| `pachamama` | Rescate de Pachamama | 1 | 6 |
| `umbral-biobio` | Umbral del Biobío | 1 | 1 |
| `templo-rosa-alba` | Templo de la Rosa del Alba | 1 | 7 |
| `castillo-corona` | Invasión al Castillo de la Corona | 1 | 11 |

## Procedimiento de cambio

1. Antes de editar o cambiar motor, leer [este inventario histórico](../INVENTARIO_NEWEN.md), [control de salida](../CONTROL_DE_SALIDA.md), y los últimos commits en el respaldo y el repo principal. Registrar alcance, motivo, SHA, entradas/salidas, y fuente del arte y del audio.
2. [Reconstruir la candidata](../control/ci-nativa/reconstruir_candidata.sh) con dos referencias oficiales verificadas. Generar el catálogo nuevo con `node inventariar_newen.cjs HTML CHROMIUM > catalogo-nuevo.json`. Compararlo con `python colacionar_catalogo.py catalogo-base.json catalogo-nuevo.json`. Si marca pérdidas, restaurar el material o anotar y aprobar explícitamente la sustitución y su migración antes de cambiar la base. No sobrescribir la base sin explicar el cambio.
3. Pasar pruebas de rutas, combate, botín, menús, audio, guardados y servidor según lo que se modifica. Apuntar **probado**, **presente sin probar**, **clásico recuperable** o **pendiente**. El comparador detecta IDs y pasos perdidos; no detecta por sí solo comportamientos rotos, rutas entre mundos, pérdidas de materiales no catalogados, ni alteraciones de guardado.
4. Publicar los paquetes sincronizados únicamente después de instalar sobre la anterior sin perder el guardado de prueba, verificar la firma Android y el ícono original, y cotejar Windows, web/iPhone e itch.io. Guardar huellas, fecha, resultados y enlace de salida. Registrar también los hallazgos negativos.

Catálogo base: el fichero `catalogo-base.json` conserva nombres e IDs de mapas, clases, monturas, jefes, anclas, misiones y tramos. No contiene coordenadas, condiciones secretas ni datos de jugadores.
