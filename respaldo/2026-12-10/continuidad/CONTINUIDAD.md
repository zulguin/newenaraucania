# Continuidad de Newen Survival

Actualizado: 10 de diciembre de 2026. Este documento vive junto al código. Los estados se cambian con pruebas, no por haber visto un nombre o una imagen en un catálogo.

**Versión pública de referencia:** v317.18.360. **Candidata de trabajo:** 317.18.364, vista 2.5D fija, Android APK y Windows como instaladores; iPhone juega desde la web. El respaldo y GitHub Actions no son una publicación. Mantener un canal por plataforma y el mismo contenido.

## Qué hay que conservar

| Contenido | Prueba actual o condición pendiente |
|---|---|
| Mapas y rutas | El catálogo privado enumera 24 mapas, 142 cadenas de misión y 442 tramos internos; no certifica los siete mundos europeos del clásico ni los pasos completos. Probar cada camino, puerta, requisito y salida, incluidos ríos, canales y entradas ocultas. |
| Personajes, equipo y monturas | 22 personajes y 36 monturas en el catálogo. Conservar origen, clase, poderes, poses, armas y capas de piel, armadura, espalda y alas; guardar también la forma de desbloquear cada recompensa. El Puma y el Corcel del Biobío son distintos del Corcel del Castillo. |
| Jefes secretos y eventos | Mantener rastreo separado de Chalo y Mochila Camping, Conejo Lunar, Maite/Küyen, Cérbero, Quetzalcóatl y su montura secreta, Cipactli/Pincoya, guardianes del bosque y Onimai. Estos dos últimos aún requieren identificar el encuentro exacto. No reponer un jefe con otro homónimo. |
| Mazmorras probadas en candidata | Rosa del Alba, Pachamama/Inti, Umbral del Biobío en ambas rutas, Castillo en Normal/Difícil/Infierno. El evento secreto de Quetzalcóatl es independiente de Pachamama. Preservar también piratas, Caicai, Ten-Ten, Castillo, pruebas de retorno y cada botín. Consultar las pruebas individuales. |
| Memorias y partidas | Conservar datos de personajes, nivel/XP, inventario, monedas, memorias de historia, misiones activas y completadas, jefes vencidos, títulos, marcas, desbloqueos y ranuras de mochila. Hay recuperación clásica parcial en copia: clase, nivel, XP compatible, monedas, materiales y mochilas compatibles; parte de equipo/misiones sigue como archivo, no se da por migrada. No guardar partidas reales en GitHub ni desinstalar para actualizar. |
| Arenas y servidor | Separar arena con bots, multijugador real, clasificación, lista de amigos, intercambio y party. Los ensayos locales no prueban ranking verificable ni control de la Vigilia del Biobío por servidor. Mantener el botín único de jefe fuera del comercio. |
| Identidad y materiales | N dorada de Newen, pantallas de carga/entrada/salida/victoria/derrota, banda sonora, arte original, fuentes y licencia de recursos externos. Mantener backups independientes de los perfiles de jugador. |

## Colecciones, eventos y recompensas

Esta ampliación registra **13 mascotas**, **10 apariencias cosméticas**, **39 definiciones de eventos**, **49 enlaces declarados entre mapas** y **140 vínculos evento–recompensa**. Son definiciones detectadas de la candidata, no una certificación de todos los eventos ni de que cada mascota se pueda invocar.

**Mascotas declaradas:** Cérbero, Baba Yagá, Black Shuck, Draug, Kraken, Leshy, Melusina, Cuervo de Maite, Conejo Lunar, Espíritu del Elemental del Mar, Cría de Cipactli, Espíritu de Pincoya, Escila.

**Mochilas:** Morral de cuero +6, Bolsa de viajero +10, Mochila de explorador +14, Mochila del guardián +18, Mochila ancestral +24, Mochila Camping +30. Capacidad base 24 y seis ranuras para mochilas. Preservar botín pendiente por desborde, equipar/quitar y premios de Chalo.

**Skins y piezas:** Vestimenta ancestral, Atuendo de la Marea Hueca, Sable del Último Fondeo, Garfio de Amarra Negra, Espalda ancestral, Capa de viaje, Aro de Agua, Aro de Lava, Aro de Viento, Luz de Küyen. No confundir apariencias de menú con el conjunto de atlas, skins equipables de botín ni las capas de cada clase. Las recompensas equipables identificadas de Biobío, piratas y Castillo se registran por separado.

**Secretos y contenido dinámico:** Chalo, Conejo, Quetzalcóatl, Küyen/Maite, Cipactli/Pincoya, los jefes de subterráneo y las oleadas de ambos bandos se conservan tanto por su ID cuando está identificado como por su recorrido y premio. Los comportamientos de equipar, seguir, invocar y combatir de cada mascota, las misiones variables del clásico y la paridad de Guardianes del Bosque/Onimai siguen siendo pruebas aparte. No se guarda ningún dato de partidas reales.

El comparador bloquea también la pérdida de un jefe o mascota, una skin, un portal, una recompensa de su evento o una reducción de capacidad de mochilas/ranuras. Los cambios de balance o sustituciones intencionales requieren una nota de decisión y su prueba de migración, no saltarse el control.
## Cérbero y submundos: requisito que bloquea la salida

- **No se eliminó contenido del juego.** La prueba de pérdidas modifica un manifiesto ficticio, nunca el juego ni las partidas de jugadores.
- **Clásico comprobado:** el Jinete oculto de Cérbero en cuatro etapas entrega, en ese orden: mascota Cérbero de tres estrellas, montura Cérbero, Alas de Lava y Aro de Lava. Cada etapa da además su Látigo de Lava (I, II, III o Mítico). La mascota, la montura y el jefe son tres cosas distintas. La [auditoría](verificacion-cerbero.json) conserva las huellas de los 11 archivos fuente/arte de la APK oficial .355. Los niveles clásicos 50/85/105/120 no se deben copiar a ciegas sobre un nuevo juego con tope 100: hay que comprobar que las cuatro etapas sean alcanzables sin quitar los premios.
- **Candidata comprobada en navegador:** restauradas las cuatro apariciones, los cuatro premios y Látigos de Lava, la mascota de tres estrellas y la recuperación parcial de recompensas del clásico. El cotejo con semilla 424242 no perdió entradas del catálogo. [Código y pruebas](../codigo/recuperacion-cerbero/LEEME.md). Sigue pendiente verificar esta misma candidata en Android/PC y cotejar todos los demás jefes subterráneos.
- **Jefes del subsuelo:** conservar su recorrido por tramo y el borrador editable de la .355. La lista clásica distingue al Rey Topo del Abismo, Titán de Roca, Señor de la Lava y Rey de Cristal Abisal, además del Jinete. La portada de un subsuelo o un sprite decorativo no demuestra que su ruta, misión y botín estén activos. Validar por encuentro y por salida.

## Hombres topo y cámaras de los seis subsuelos

Probados los seis jefes, sus avisos y la salida de vuelta. **Separación aprobada:** hombres topo y sus tres aliados en los cuatro subsuelos de los originarios; demonios y aliados humanos de refugio en los dos de los colonos. Probadas las interacciones, la minería, el intercambio y la curación en Galerías de la Raíz. En Europa se conservaron los tres encuentros demoníacos secretos ya existentes. Los demás encuentros menores y el sistema histórico de gemas/prestigio no se dan por verificados. [Código y pruebas de subsuelo](../codigo/recuperacion-subsuelo/LEEME.md).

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
2. [Reconstruir la candidata con Cérbero y submundos](../control/ci-nativa/reconstruir_candidata_topo.sh) con dos referencias oficiales verificadas. Generar el catálogo nuevo con `node inventariar_newen.cjs HTML CHROMIUM > catalogo-nuevo.json`. Compararlo con `python colacionar_catalogo.py catalogo-base.json catalogo-nuevo.json`. Si marca pérdidas, restaurar el material o anotar y aprobar explícitamente la sustitución y su migración antes de cambiar la base. No sobrescribir la base sin explicar el cambio.
3. Pasar pruebas de rutas, combate, botín, menús, audio, guardados y servidor según lo que se modifica. Apuntar **probado**, **presente sin probar**, **clásico recuperable** o **pendiente**. El comparador detecta IDs y pasos perdidos; no detecta por sí solo comportamientos rotos, rutas entre mundos, pérdidas de materiales no catalogados, ni alteraciones de guardado.
4. Publicar los paquetes sincronizados únicamente después de instalar sobre la anterior sin perder el guardado de prueba, verificar la firma Android y el ícono original, y cotejar Windows, web/iPhone e itch.io. Guardar huellas, fecha, resultados y enlace de salida. Registrar también los hallazgos negativos.

Catálogo base: el fichero `catalogo-base.json` conserva nombres e IDs de mapas, clases, monturas, jefes, anclas, misiones y tramos. No contiene coordenadas, condiciones secretas ni datos de jugadores.
