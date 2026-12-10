# Newen Survival | Inventario y respaldo de continuidad

Corte: 10 de diciembre de 2026. El inventario no reemplaza una copia de los archivos ni de las partidas. Las versiones de respaldo se conservan separadas del paquete que se instala: **un solo juego 2.5D para jugar, varias referencias históricas para recuperar trabajo**.

## Fuentes y recuperación

- [Beta 2.5D .360](https://github.com/zulguin/newenaraucania/releases/tag/v317.18.360) · `Newen_Survival_317.18.360_Web.zip`, SHA-256 `259d670937148b10de97aa56b5234dcc36161c7bc95b4eb9e4dac6e035720798`. La APK figura en ese mismo release (78.647.264 bytes). Esto no garantiza paridad con el clásico.
- [Versión clásica .355](https://github.com/zulguin/newenaraucania/releases/tag/v317.18.355) · APK histórica `Newen-Araucania-317.18.355-beta-debug.apk`, SHA-256 `3bba42fdf6bcb7809e68fdcaeca3f1cdc97c0bd13fbb8af292d7868fbcbc58f6`. Se contrastaron archivos dentro de la copia web histórica `Newen_18.355_GitHub_Web.zip` (SHA-256 `177d7907e06b201a805a7f2d5ab161ef7133f5eb3754ee93162c57ea7b74a7d2`). El ZIP web clásico no figura entre los adjuntos de ese release: la APK no se debe confundir con el respaldo editable. Los nombres `assets/…` de abajo son rutas **dentro** del paquete clásico.
- No guardar partidas, claves de firma, tokens, credenciales ni configuraciones privadas en un repositorio público. Conservar los recursos con su licencia o atribución. Ante cambios de motor, respaldar entrada, código, reglas y datos, arte, audio, IDs, mapas y conexiones, interfaces, pruebas y manifiestos de los paquetes.

## Verificado en la beta 2.5D .360

Se abrieron 20 zonas sin errores registrados; se enumeraron 136 rutas, 22 personajes base y 34 monturas. Es una prueba de carga y presencia; **no** prueba que todas las rutas, desbloqueos, botines o pantallas estén completos. Se entró a la mazmorra pirata después de activar su portal. Se recorrieron los santuarios de Caicai y Ten-Ten y se comprobó que ambos combates, transformaciones y sellos funcionaban.

| Región/zona | Rutas listadas |
|---|---:|
| Chile · Valle Ancestral | 15 |
| Mundo 2 · Selva Nocturna | 17 |
| Mundo 3 · Cordillera del Eclipse | 9 |
| Mundo 4 · Costa de la Resistencia | 7 |
| Europa · Camino de la Rosa | 24 |
| Europa II · La Marca del Pacto | 25 |
| Subsuelo · Galerías de la Raíz | 3 |
| Subsuelo · Bosque de Hongos | 3 |
| Subsuelo · Forjas del Eclipse | 2 |
| Subsuelo · Abismo de Cristal | 2 |
| Subsuelo · Galerías de la Rosa | 4 |
| Subsuelo · Minas de la Campana | 3 |
| Camino al submundo | 6 |
| Soldados élites | 6 |
| Aljibe de la Media Luna | 3 |
| Ciudadela del Viento | 3 |
| Cascada del Maule | 1 |
| Volcán del Pukará | 1 |
| Santuario de los Dos Alientos | 1 |
| La Bodega de la Marea Hueca | 1 |

### Personajes y monturas

- **Personajes**: 12 variantes originarias (IDs `m/k/s/n/b/c`, dos por origen) y 10 colonas (España, Inglaterra, Francia, Países Bajos e Italia, dos por origen). No se certifican personajes ocultos no listados.
- **Monturas** (catálogo, no todos los premios): Cadejo, Cérbero, Llama ceremonial, Cocatriz, Cipactli; Cartujano de Castilla, Corcel de Uffington, Corcel de Bayardo, Macho cabrío de Limburgo, Corcel del Palio y Corcel de la Corona; Nguruvilu, Cisne de Elal, Ballena Selk’nam, Caballomarino del Cacu, Alas del Ocaso, Quetzalcóatl, Camahueto, Tiburón de las Mareas, Elemental del Mar y Canoa mágica; Tarasca, Kelpie, Nuckelavee, Dragón de Wawel, Cuélebre, Lindwurm, Zlatorog, Tatzelwurm, Corcel de la Cacería Salvaje, Black Shuck, Bravakar, Averna y Draco de la Espuma (arte provisional). Resguardar **la manera de ganarlas**, no solo sprites y nombres.

## Eventos, secretos y progresión

| Contenido | Estado comprobado y requisito que se debe conservar |
|---|---|
| Conejo Lunar | Hay santuario y ruta en Valle Ancestral, Selva y Cordillera. Se confirmó el acceso de Selva. Por probar: ritual, reaparición y premio mascota en todos los casos. Clásico: `assets/newen314_santuarios.js`. |
| Subterráneos | Cargaron los seis subsuelos y los accesos separados de submundo/élites. Se vieron rutas de jefes y de los Topos del Abismo, entre otros; no se da por probado cada jefe, generación, botín ni salida. Clásico: `assets/newen1875_subsoil.js`, `assets/newen234_caves.js` y `assets/newen321_cave_biomes.js`. |
| Cérbero/Cerberus | Su montura está listada en .360. No se comprobó paridad de su Jinete de Cérbero: cuatro etapas de botín con mascota, montura, Alas/Aro y Látigo de Lava. Mecánica clásica: `assets/newen1877_cerberus.js`. |
| Chalo y mochilas | La .360 contiene una variante de Chalo listada en Galerías de la Raíz; no equivale a su secreto clásico completo. Resguardar su aparición por visita/bioma, división en dos, Camping +30, título, premios al repetir, seis ranuras de mochila, capacidades, equipar/quitar y estado del inventario y sus desbordes. Clásico: `assets/newen244_chalo_camping.js`, `assets/newen243_bags_controls.js`, `assets/newen244_chalo_{main,split}.webp`, `assets/newen244_bag_camping.webp` y `assets/newen3174_chalo_16.webp`. Una restauración en pruebas no modifica .360. |
| Hechicera Maite y encuentros del bosque | Maite aparece en Selva junto a la ruta separada de Küyen; también figuran Guardiana de la Feria y Hechicera del Mercado. No se comprobó que formen una pelea simultánea ni que «Baite» sea un personaje distinto. Maite clásica: `assets/newen314_santuarios.js`; conservar sus cuervos, danza y mascota Cuervo de Maite. |
| Guardianes del Bosque y Onimai | No identificados con certeza. «Guardianes de las lagunas», los encuentros del bosque y la mención estética «Guardián del bosque» **no** son pruebas de esa mazmorra. Buscar ID, nombre alternativo o captura antes de crear sustitutos. |
| Portales, senderos, ríos y canales | Presencia confirmada de Bosque de los Canales, Villa del Río Azul, Paso del Río Alto, Puerto del Molino, Bajada de la Rosa y Bajada de la Campana. Se comprobó activación de Marea Hueca y acceso al interior. Mantener dirección de ida/vuelta, requisito de nivel/misión, señal del sendero, navegación y destino. No se probó la conectividad de todas las rutas a pie o a bordo. |
| Eventos especiales | Rutas de Cecaelia, Elemental del Mar, guardianes de las lagunas (Cipactli/Pincoya), altares con ticket, Vigilia de la Costa, Santuario de los Dos Alientos y piratas. Respaldar temporizadores, requisitos, encuentros, repetición y premios. Clásico: `assets/newen18144_events.js`, `assets/newen297_hidden_mounts_guardians.js`, `assets/newen303_lakes_pincoya_cipactli.js`, `assets/newen18259_dragon_monturas.js`, `assets/newen348_colonial_mounts.js`. No se probaron todos los eventos de principio a fin. |
| Victoria: Templo de la Rosa | **Clásico; no verificado en 2.5D.** Desde nivel 10 (10–15 recomendado), Victoria y su farol, Padre Elías, sellos demoníacos y purificación. No es la Bajada de la Rosa. Fuente: `assets/newen18212_rose_dungeon.js`. |
| Victoria: Invasión al Castillo | **Clásico; falta cotejar/trasladar.** Nueve encuentros, Rey y Reina de España, dificultades de nivel 60/80/100, Bendición de Victoria y Corcel de la Corona de la dificultad Infierno. Una montura en catálogo no demuestra que el asedio se pueda jugar. Fuente: `assets/newen18267_castillo.js`. |
| Reyes de España y Europa | Europa y La Marca están presentes con rutas y subsuelos, pero la auditoría **no** acredita siete mundos europeos completos. Respaldar por separado «El saludo de la Corona» y la Capa del Pacto (Rey, Reina y Victoria), rutas de las cinco villas, historia y salidas de grutas. Clásico: `assets/newen18218_europe_story.js`, `assets/newen18213_europe.js`, `assets/newen18213_spain.js`, `assets/newen18218_europe_caves.js`, `assets/newen18253_europa_misiones.js`, `assets/newen18254_marcha_{mapa,historia,mazmorras}.js`. |
| Guardado, inventario y memorias | .360 tiene inventario de equipo y su propio guardado. Una partida clásica de prueba quedó intacta pero no se importó ni cargó automáticamente. No tratarla como migración. Antes de cambiar de motor, probar recuperación y conservar datos de equipo, progreso, recompensas, memorias, misiones activas y monturas desbloqueadas. |
| Ranking, arenas y juego en grupo | .360 tiene duelo 1v1 **local** y no incluye ranking clásico, salas, intercambio, party y teletransporte a mazmorras. El clásico tenía ranking, códigos de sala y comercio; no asumir que sus servidores o premios funcionan en 2.5D. Meta: 1v1/3v3/5v5, 3 canchas por modo, participantes online con reemplazo CPU, clasificación sin mezclar entrenamientos, ingreso/salida y desconexiones. No dar por terminadas las pruebas privadas hasta verificar dos jugadores reales. |

## Regla de respaldo para futuras entregas

1. Antes de actualizar el juego o cambiar de motor, anotar revisión Git y página de descarga, huella SHA-256, archivos recuperables y cambios. Los experimentos se guardan en rama de respaldo, no sobre la beta publicada.
2. Preservar claves estables de zonas, personajes, misiones, monturas e ítems y adaptar el guardado por migración **no destructiva**. Probar que una partida anterior conserve su inventario y progreso.
3. En cada candidato repetir el recorrido Puerto/Castilla ↔ rutas europeas, valle y canales ↔ Río Azul ↔ cordillera ↔ Maule/Pukará, y las seis bajadas. Probar entrada, premio, repetición y salida en cada mazmorra, con pantallas correctas.
4. Para concursos, separar «jugable y probado», «clásico recuperable», «prueba privada» y «por reproducir». No presentar un número de mapas, un catálogo o arte provisional como prueba de paridad. Mantener una hoja de faltantes hasta confirmar cada punto.
