# Newen — inventario de jefes para la renovación 3D

Corte: 27/12/2026, candidata privada .613; catálogo runtime inspeccionado en Godot 4.8.

- **131 especies/identidades** en 169 ubicaciones del atlas. **74 trabajadas individualmente** (arte y/o combate, incluyendo pilotos y revisiones; no equivale a aprobación ni a cobertura de todas las variantes), **57 por revisar individualmente**. Existen también los 3 guardianes dinámicos de cofres, fuera de este recuento del atlas.
- Cada tanda propone hasta 5 tipos. Revisar malla/anatomía, materiales PBR, silueta, animaciones, ataques y movimientos inspirados en su propia leyenda (o historia y personalidad de Newen si es original), aviso/esquiva, fase II, recompensas, guardado y variante de ruta. Entregar vídeo real y registrar aprobación o corrección. Mantener .463 y evitar sustitución de modelos ya aprobados. Referencia adicional aprobada: Kraken .587, mallas 3D anatómicas de verdad, materiales PBR detallados, no formas primitivas ni rostros caricaturescos; cuando convenga integrar modelos con licencia gratuita verificable, optimizados y riggeados sin degradar el estilo, con origen/IA indicados. Priorizar movimientos diferenciados por ataque, no solo FX.
- Para nuevos jefes, preparar un relato obligatorio en pantalla antes del combate, registrar origen de la leyenda (o historia original de Newen) en los siete idiomas y verificar que el combate comience después del texto. Mantener la bitácora como fuente de aprobaciones y pruebas.

Última revisión .611: terrenos .610 en 43 ubicaciones probadas y tres jefes adicionales integrados (Señor infernal, Héroe élite púrpura y Guerrero oscuro). Quince poderes, relatos obligatorios 7 idiomas, pausa y pruebas de oleadas. Armaduras de los tres rediseñadas en .612 con mallas CC0 adaptadas a anatomía y rig nativo; cascos y armas ajustados .613; pendiente aprobación visual .613. Guerrera infernal .609, Custodio .605, Pastora .606 y escenarios .607 aprobados por Erik.

## Trabajados (74)

| ID de especie | Nombre representativo | Encuentros en atlas | Primera ruta |
|---|---|---:|---|
| `cerdo` | Cerdo Gigante | 1 | `america/best-cerdo` |
| `mercia` | Elda, Capitana del Estuario | 1 | `europe/best-mercia` |
| `machi_oscura` | Machí Oscura | 1 | `selva/best-machi_oscura` |
| `titan` | Titán de Roca | 1 | `subsoil-0/jefe` |
| `lord` | Señor de la Lava | 2 | `subsoil-1/jefe` |
| `n319_pig_boss` | Cuchivilu ancestral | 3 | `america/best-n319_pig_boss` |
| `pirata_capitan` | Capitán Odrán, el Esqueleto de la Bodega | 1 | `pirate-cove/pirate-captain` |
| `hidra-coronada` | Hidra Coronada | 1 | `europe-fosas/encuentro-hidra-coronada` |
| `cuero` | El Cuero de Ribera | 1 | `america/best-cuero` |
| `leshy` | Leshy, Guardián de las Lindes | 1 | `europe/best-leshy` |
| `cecaelia` | Cecaelia · Señora de los Tentáculos | 3 | `america/best-cecaelia` |
| `nguru` | Nguruvilu | 1 | `america/best-nguru` |
| `king` | Rey de Cristal Abisal | 1 | `subsoil-3/jefe` |
| `vitral` | Demonio del Vitral Roto | 1 | `subsoil-4/jefe` |
| `forjador` | Forjador Infernal | 1 | `subsoil-5/jefe` |
| `sombra` | Sombra del Umbral | 2 | `subsoil-5/best-sombra` |
| `asmodeo` | Asmodeo del Sello | 2 | `subsoil-4/best-asmodeo` |
| `abismo` | Centinela del Abismo | 2 | `subsoil-4/best-abismo` |
| `chalo` | Chalo | 1 | `subsoil-0/best-chalo` |
| `cerb_rider` | Rincón de ceniza | 4 | `subsoil-0/jinete-cerbero-1` |
| `cadejo` | Cadejo | 1 | `america/best-cadejo` |
| `chupa` | Chupacabras | 1 | `america/best-chupa` |
| `trauco` | El Trauco | 1 | `america/best-trauco` |
| `pincoya` | La Pincoya | 7 | `america/best-pincoya` |
| `caleu` | Caleuche | 1 | `america/best-caleu` |
| `elemental` | Elemental del Mar | 3 | `america/best-elemental` |
| `caicai` | Caicai Vilú | 1 | `maule/boss` |
| `tenten` | Ten‑Ten Vilú | 1 | `pukara/boss` |
| `quetz` | Altar de Quetzalcóatl | 1 | `cordillera/quetz` |
| `mapin` | Mapinguarí | 1 | `selva/best-mapin` |
| `patasola` | La Patasola | 1 | `selva/best-patasola` |
| `silbon` | El Silbón | 1 | `selva/best-silbon` |

| `llorona` | La Llorona | 1 | `selva/best-llorona` |
| `carm` | Carmázoz, Heraldo del Ocaso | 1 | `selva/best-carm` |
| `kong` | Kongamato, Sombra de la Selva | 1 | `selva/best-kong` |
| `kuyen` | Küyen · Guardiana lunar | 1 | `selva/best-kuyen` |
| `maite` | Hechicera Maite | 1 | `selva/best-maite` |

| `millalobo` | Santuario de la Marea · Millalobo | 1 | `selva/marea` |
| `jefa_feria` | Guardiana de la Feria | 1 | `selva/feria-original` |
| `jefa_mercado` | Hechicera del Mercado | 1 | `selva/mercado-original` |
| `cipactli` | Cipactli, Fauces de la Laguna | 6 | `selva/laguna-1-cipactli` |
| `brujo-hiedra` | Brujo de la Hiedra · Nv. 22 | 1 | `selva/encuentro-mundo-brujo-hiedra` |

| `cuero_pantano` | El Cuero del Pantano | 1 | `selva/cuero-pantano` |
| `pihuy` | Pihuychén | 1 | `cordillera/best-pihuy` |
| `anchi` | Anchimayén | 1 | `cordillera/best-anchi` |
| `centinela-astros` | Centinela de los Astros · Nv. 41 | 1 | `cordillera/encuentro-mundo-centinela-astros` |
| `circe` | Cira, Herbolaria de la Marea | 1 | `europe/best-circe` |
| `kraken` | Kraken del Canal Hundido | 1 | `marcha/best-kraken` |

| `principe` | Aldren, Heredero sin Trono | 1 | `europe/best-principe` |
| `alfredo` | Alfred de las Hogueras | 1 | `europe/best-alfredo` |
| `eduardo` | Edric, Vigía de los Juramentos | 1 | `europe/best-eduardo` |
| `scylla` | Escila, Centinela de los Farallones | 1 | `europe/best-scylla` |
| `nuckelavee` | Nuckelavee, Jinete de la Sal | 1 | `europe/best-nuckelavee` |

| `draug` | Draug del Barco Sepultado | 1 | `europe/best-draug` |
| `caribdis` | Caribdis, Boca de la Marea | 1 | `europe/best-caribdis` |
| `cuelebre` | Cuélebre, Custodio del Acebo | 1 | `europe/best-cuelebre` |
| `baba` | Baba Yagá, Guardiana del Claro | 1 | `europe/best-baba` |
| `tarasca` | Tarasca del Ródano | 1 | `europe/best-tarasca` |

| `kelpie` | Kelpie del Molino | 1 | `europe/best-kelpie` |
| `pastora-niebla` | Pastora de la Niebla · Nv. 16 | 1 | `europe/encuentro-mundo-pastora-niebla` |
| `jinete-marea` | Jinete de la Marea · Nv. 34 | 1 | `frontier/encuentro-mundo-jinete-marea` |
| `stone` | Gólem de Piedra · Oeste | 3 | `subsoil-0/mini-oeste` |
| `lava` | Gólem de Lava · Oeste | 2 | `subsoil-1/mini-oeste` |
| `crystal` | Vigía de Cristal · Oeste | 3 | `subsoil-2/mini-oeste` |
| `devoto-brasa` | Devoto de la Brasa · Nv. 28 | 1 | `subsoil-2/encuentro-mundo-devoto-brasa` |

| `sello` | Sabueso Rompesellos · Oeste | 3 | `subsoil-4/mini-oeste` |
| `dama-marfil` | Dama del Marfil · Nv. 26 | 1 | `subsoil-4/encuentro-mundo-dama-marfil` |
| `ceniza` | Custodio de Ceniza · Oeste | 1 | `subsoil-5/mini-oeste` |

| `infernal_warrior` | Guerrero infernal | 2 | `dungeon-submundo/n332-0-0` |
| `infernal_maiden` | Guerrera infernal | 1 | `dungeon-submundo/n332-1-0` |
| `abyss_knight` | Caballero esquelético abisal | 1 | `dungeon-submundo/n332-1-1` |

| `infernal_lord` | Señor infernal | 1 | `dungeon-submundo/n332-2-1` |
| `purple_elite` | Héroe élite púrpura | 1 | `dungeon-elite/n332-0-0` |
| `dark_warrior` | Guerrero oscuro | 1 | `dungeon-elite/n332-1-0` |

## Pendientes (57)

Tanda 1 realizada en candidata privada .581, aprobada por Erik el 27/12 a las 18:11 Chile. Tanda 2 realizada en .582; Erik aprobó los demás diseños con reservas el 27/12, 18:27 Chile. Millalobo: pulir rostro y color amarillo, barba y detalles dorados antes de darlo por finalizado. Tanda 3 integrada .585 (Cuero del Pantano, Pihuychén, Anchimayén, Centinela de Astros y Cira); aprobada por Erik el 27/12 a las 18:54 Chile. Kraken .586 no aprobado: reemplazado por malla nueva Grab3D CC0 en .587, con rig y pruebas; aprobado por Erik el 27/12 a las 19:00 Chile. Mantener este modelo. Conservar mecánicas y todos los demás modelos aprobados. Tanda 4 terminada en .588, pendiente revisión de Erik. Cuero del Pantano: malla Mint .588 rechazada por Erik a las 19:10 Chile; reemplazado en .589 por forma de piel viva, y .590 según foto de Erik (boca grande, ojos rojos, manto negro y espinas). Ataques .585 intactos; siete victorias integradas. Erik aprobó explícitamente el diseño .590 a las 19:45 Chile y pidió mejorar animación; .591 mantiene la malla y añade ondulación, mandíbula expresiva y cinco poses con anticipación e impacto. Pendiente revisión de animación. Kraken .587 aprobado conserva modelo y añade cinco ataques .588. Tanda 5 integrada .591: Erik aprobó Caribdis y Baba Yagá a las 19:52 Chile. Cuélebre revisado: +35% tamaño, cuatro patas, 23 articulaciones y barridos de alas. Tarasca revisada: cuerpo delantero de león con dos patas reales y melena, caparazón trasero, cuatro patas de tortuga, cola de escorpión. Nueva instrucción de Erik a las 19:59 Chile: dos patas de león y dos de tortuga (cuatro en total); mitad leonina más grande y dominante que la tortuga. Implementado en .592, conservando los ataques restantes. Erik aprobó todos los demás diseños a las 20:00 Chile, incluidos Cuélebre y Draug. Tarasca .592 implementada, verificada y aprobada explícitamente por Erik el 27/12 a las 20:16 Chile: veneno sale de cola de escorpión, coletazo, rugido que acelera temporalmente ataques, pisotón y giro rodante dentro del caparazón con aviso y daño de área. Conservar mecánicas de leyenda e identidad de todos los demás. Cinco jefes y dos regresiones de Kraken/Cuero vencidos en prueba integrada. Tanda 6 iniciada en paralelo el 27/12 a las 20:16 Chile; los gólems son minijefes distintos de los titanes ya aprobados y reutilizarán su base visual a menor escala sin alterar a los originales. Erik pidió siete en la tanda .593 (20:20 Chile), incluyendo Vigía de Cristal y Devoto de la Brasa. Integrados: los siete, 12 sitios, 3 regresiones de jefes aprobados, 15 victorias reales en prueba del motor, más siete idiomas. Los gólems pequeños tienen solo tres poderes como solicitó Erik. Pendientes aprobación visual de la tanda .593. Erik pidió corregir a Jinete y Pastora a las 20:35 Chile: .594 integra costa con mar/oleaje y colinas verdes con neblina, respectivamente; Pastora viste falda corta con shorts opacos, piernas visibles y botas. Cuatro victorias integradas y dos migraciones aprobadas técnicamente. Pendientes revisión visual de Erik. Pastora .595: corsé rosa/falda celeste a cuadros, cabello oscuro, campana de aturdimiento esquivable, dos ovejas negras gigantes CC0 articuladas. Siete ataques con hit/miss, guardado, cuatro victorias integradas, sin publicación. .596 ajusta falda corta, gasa decorativa, rebote y cobertura opaca con mecánicas intactas; pendiente revisión visual de Erik. Continuar con los tres restantes de tanda 7 y los primeros de tanda 8. No cuenta como calendario ni como aprobación.

### Tanda 7 — trabajada en .603 y aprobada por Erik; revisiones Custodio .605 y Pastora .606 aprobadas

### Tanda 8

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|

### Tanda 9

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `abyss_king` | Rey abisal nigromante | 1 | `dungeon-elite/n332-2-0` |
| `purple_dragon` | Guerrero dragón púrpura | 1 | `dungeon-elite/n332-2-1` |
| `elite_maiden` | Valquiria Élite | 1 | `dungeon-elite/n332-2-2` |
| `abu` | Abu, Tejedor de Espejismos | 1 | `marcha/best-abu` |

### Tanda 10

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `dario` | Darío, Guardián Dorado | 1 | `marcha/best-dario` |
| `saladin` | Saladino, Custodio del Pacto | 1 | `marcha/best-saladin` |
| `harald` | Harald, Guardabosque del Norte | 1 | `marcha/best-harald` |
| `balduino` | Baldren, Custodio del Aljibe | 1 | `marcha/best-balduino` |
| `paladin` | Paladín del Puente Claro | 1 | `marcha/best-paladin` |

### Tanda 11

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `tigernas` | Tigernas, Eco del Túmulo | 1 | `marcha/best-tigernas` |
| `vengador` | Vigía de la Última Brasa | 1 | `marcha/best-vengador` |
| `wawel` | Dragón de Wawel, Brasa de la Cumbre | 1 | `marcha/best-wawel` |
| `lindwurm` | Lindwurm, Sierpe de la Cantera | 1 | `marcha/best-lindwurm` |

### Tanda 12

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `zlatorog` | Zlatorog, Cuernos del Alba | 1 | `marcha/best-zlatorog` |
| `tatzelwurm` | Tatzelwurm de las Peñas Bajas | 1 | `marcha/best-tatzelwurm` |
| `caceria` | Cabalgata de la Cacería Salvaje | 1 | `marcha/best-caceria` |
| `erlkonig` | Erlkönig, Rey de los Alisos | 1 | `marcha/best-erlkonig` |
| `blackshuck` | Black Shuck, Perro del Linde | 1 | `marcha/best-blackshuck` |

### Tanda 13

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `melusina` | Melusina de la Fuente | 1 | `marcha/best-melusina` |
| `regente-grifo` | Regente del Grifo · Nv. 48 | 1 | `marcha/encuentro-mundo-regente-grifo` |
| `duquesa-escarlata` | Duquesa Escarlata · Nv. 36 | 1 | `marcha/encuentro-mundo-duquesa-escarlata` |
| `samira` | Samira al-Qamar, Custodia del Agua | 1 | `marcha-aljibe/best-samira` |
| `idris` | Idris ibn Rih, Señor del Cierzo | 1 | `marcha-ciudadela/best-idris` |

### Tanda 14

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `carcelero-sol` | Carcelero del Sol · Nv. 39 | 1 | `marcha-ciudadela/encuentro-mundo-carcelero-sol` |
| `tirana-caldera` | Tirana de la Caldera · Nv. 44 | 1 | `pukara/encuentro-mundo-tirana-caldera` |
| `cuero_ceniza` | El Cuero de Ceniza | 1 | `pukara/cuero-ceniza` |
| `rabbit_temple` | Altar del Conejo Lunar | 3 | `templo-conejo-america/conejo` |
| `dragonA` | Bravakar, Dragón de Magma | 1 | `draconario/best-dragonA` |

### Tanda 15

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `dragonB` | Averna, Dragona de la Escarcha | 1 | `draconario/best-dragonB` |
| `pirata_sable` | Capitana Vela Ferrada | 1 | `pirate-cove/pirate-sable` |
| `pirata_artillera` | Artillera Brasa Salobre | 1 | `pirate-cove/pirate-artillery` |
| `pirata_bruja` | Bruja de la Aguja de Sal | 1 | `pirate-cove/pirate-witch` |
| `best_pacha_kuyen` | Küyen, la Luna Cómplice | 1 | `pachamama/pacha-kuyen` |

### Tanda 16

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `best_pacha_epunamun` | Epunamun, Ser de la Guerra | 1 | `pachamama/pacha-epunamun` |
| `best_pacha_inti` | Inti, Señor del Sol | 1 | `pachamama/pacha-inti` |
| `rose_demons` | Demonio del Atrio | 5 | `templo-rosa-alba/rosa-atrio` |
| `castle_alarico` | Alarico del Bastión | 1 | `castillo-corona/castillo-alarico` |
| `castle_azrak` | Azrak del Velo | 1 | `castillo-corona/castillo-azrak` |

### Tanda 17

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `castle_wulfar` | Wulfar Tormenta Roja | 1 | `castillo-corona/castillo-wulfar` |
| `castle_gwydion` | Galdren del Bosque | 1 | `castillo-corona/castillo-gwydion` |
| `castle_urien` | Urdan del Trueno | 1 | `castillo-corona/castillo-urien` |
| `castle_jacques` | Jarek del Sello Carmesí | 1 | `castillo-corona/castillo-jacques` |
| `castle_heinrich` | Hendrik Rompedragones | 1 | `castillo-corona/castillo-heinrich` |

### Tanda 18

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `castle_naotora` | Nayara del Hierro Negro | 1 | `castillo-corona/castillo-naotora` |
| `castle_solcorona` | Aldar de la Corona Rota | 1 | `castillo-corona/castillo-solcorona` |
| `guardiana-eclipse` | Guardiana del Eclipse | 1 | `europe-velos/encuentro-guardiana-eclipse` |
| `sierpe-velo` | Sierpe del Velo | 1 | `europe-velos/encuentro-sierpe-velo` |
| `hechicera-espino` | Hechicera del Espino | 1 | `europe-velos/encuentro-hechicera-espino` |

### Tanda 19

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `sierpe-kala` | Sierpe de Obsidiana | 1 | `europe-fosas/encuentro-sierpe-kala` |
| `leviatan-fosas` | Leviatán de las Fosas | 1 | `europe-fosas/encuentro-leviatan-fosas` |
| `espectro-asta` | Espectro de la Asta Rota | 1 | `europe-caceria/encuentro-espectro-asta` |
| `krampus` | Krampus del Paso Helado | 1 | `europe-caceria/encuentro-krampus` |
| `bestia-gevaudan` | Bestia de Gévaudan | 1 | `marcha-bosque-ecos/encuentro-bestia-gevaudan` |

### Tanda 20

| ID | Nombre representativo | Encuentros | Primera ruta |
|---|---|---:|---|
| `mohan` | Mohán de Aguas Quietas | 1 | `marcha-bosque-ecos/encuentro-mohan` |
| `yowie` | Yowie de la Cañada | 1 | `marcha-vigilia-bruma/encuentro-yowie` |
| `dullahan` | Dullahan del Camino Gris | 1 | `marcha-vigilia-bruma/encuentro-dullahan` |
| `astro-nexo` | El Nexo de las Estrellas | 1 | `anomalia-costera/nexo` |
