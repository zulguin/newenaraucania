# Benchmark de desarrollo: Kaldrath vs Newen Survival
**Fecha:** 27 de diciembre de 2026. Análisis de material público y capturas proporcionadas, no evaluación de código privado ni comparación de FPS en el mismo dispositivo.

## 1. Hechos comprobados
Kaldrath es un MMORPG independiente mexicano desarrollado por Daniel para LATAM. Su página de proyecto conserva el texto de preparación de una beta, pero la portada y las notas más recientes confirman distribuciones PC Windows y Android y correcciones publicadas el 21/12/2026. Su juego se ambienta en Valdra; publica cuatro vocaciones (Guardián, Druida, Brujo y Rastreador), cacerías cooperativas, progresión y maestrías. La portada indica grupos de hasta cuatro; la nota del 29/11 anuncia una expansión a seis, sin que aquí se verifique su activación efectiva. El sistema de experiencia premia diversidad de roles, proximidad y elegibilidad; su calculadora web ayuda a formar grupos. La clasificación web muestra 100 personajes y seis categorías, no cantidad de usuarios únicos ni conectados simultáneamente.

### Tecnología y requisitos
- Motor gráfico exacto y versión: **no confirmados públicamente**. DirectX 11 es una API de gráficos, no identifica un motor. No inferir Unity, Unreal, Godot, raytracing o proveedores de assets por apariencia.
- PC: procesadores i5-6500/Ryzen 5 1400, GTX 1050 Ti/RX 570 de 4 GB, 16 GB de RAM y 40 GB libres en SSD.
- Android: 8+ ARM64; la web cifra el APK 29 en aproximadamente 4,3 GB, mientras las notas mencionan Android 37. Peso de la última versión no comprobado. POCO F5 / Snapdragon 7+ Gen 2 como referencia de perfil Rendimiento; los propios autores indican que el mínimo de fluidez está en pruebas.
- Capturas: 18–34 FPS, 39–56 ms (no etiquetar esta segunda cifra como frame time o ping sin conocer qué mide el HUD). Son fotogramas de una transmisión vista en teléfono; no identifican el dispositivo de ejecución. No equivalen a una prueba controlada.
- Launchers y actualizaciones: la nota del 21/12 describe reutilización de archivos para actualizar con menor descarga; existe comprobación SHA-256 del instalador. Se trabaja en rendimiento de grupos y castillo.
- Fundadores: página presenta paquetes propuestos de 199/399/699 MXN, dirigidos a servidor y cosméticos; no confundir conceptos con recompensas ya integradas, ni la propuesta con ventas verificadas. Las notas hablan de ventajas Premium durante preapertura, que no son necesariamente iguales a los paquetes propuestos.

Fuentes: [Sitio oficial](https://kaldrath.com/), [Proyecto](https://kaldrath.com/proyecto), [Descargas](https://kaldrath.com/descargar), [Actualizaciones](https://kaldrath.com/actualizaciones), [Vocaciones](https://kaldrath.com/codice/vocaciones-sistemas), [Controles](https://kaldrath.com/codice/controles), [High Scores](https://kaldrath.com/highscores), [Calculadora XP](https://kaldrath.com/calculadora-xp), [Capturas reales](https://kaldrath.com/capturas).

## 2. Comparativa razonada
| Área | Kaldrath (material público) | Newen (dirección actual y prioridad) |
|---|---|---|
| Mundo | Poblado medieval coherente, escalones, adoquín, madera y nieve localizada; calles con utilería y NPCs. | Historia de Chile, Araucanía y leyendas; elevar continuidad visual/relieve y densidad de detalles de una ruta inicial antes de expandir. |
| Cámara | Tercera persona cercana y minimapa de orientación; PC con accesos de teclado. | Preservar perspectiva ARPG; ofrecer zoom cercano/exploración y cámara inteligente sin afectar combate, visibilidad de avisos ni controles móviles. |
| Materiales | Texturas con relieve y sombras creíbles, transiciones naturales; aspecto más realista de entorno en las capturas. | Godot 4, estética semirrealista estilizada aprobada. Agregar mallas biseladas, materiales PBR limpios, desgaste selectivo y sombras de contacto, no hiperrealismo ruidoso. |
| Personajes | Panel de equipamiento con avatar en 3D; alas y atuendos en desarrollo. | Mantener 22 héroes, ropas y skins separadas; mostrar panel rotatorio de equipo, capas/armas ancladas, expresiones y pelo pulidos. |
| MMO | Comunidad visible, chat por canal, clasificación pública, vocaciones con sinergia; evento mundial anunciado en la captura. | Validar partidas cooperativas reales, roles, invitación/reconexión, privacidad y autoridad del servidor antes de publicar una clasificación competitiva. No confundir presencia online con MMO productivo. |
| Combate | Notas describen selección, amenaza, animaciones/sonidos sincronizados y jefes con varios ataques. | Conservar acción, esquiva, ultis cinematográficas, mecánicas propias de cada leyenda y relatos educativos. Pulir reacción al impacto, sonido y animación, no sólo efectos. |
| Distribución | Instalador Windows + APK pesado, parches que reutilizan archivos. | .393 pública Android tiene APK de 72 MB (versión del 22/12, no tamaño de una futura actualización); conservar offline, web y móvil como metas; no prometer tamaño ni rendimiento del nuevo paquete hasta medir. |

Fuente Newen pública: [release .393](https://github.com/zulguin/newenaraucania/releases/tag/v317.18.393), [tamaño del APK](https://github.com/zulguin/newenaraucania/releases/expanded_assets/v317.18.393).

## 3. Plan propuesto para elevar la calidad sin cambiar de motor
### P0: una muestra de diez minutos que se pueda jugar
- Piloto: **Castilla + un tramo de camino + batalla de jefe**, después equivalente originario Mapuche; usar hogares, muelles y mercados coherentes, props con propósito, bordes de sendero, vegetación y agua según bioma. No obligar nieve en pueblos originarios fuera de biomas nevados.
- Adoquín/madera/piedra con mapas base/normal/ORM, desgaste por máscaras de humedad, musgo, altura/cara superior, mezcla de caminos y césped, biseles selectivos. Sombras de contacto pintadas/baked y sol direccional; iluminación ambiental cálida/fría moderada. No añadir geometría fina en masa.
- Tres perfiles: rendimiento (Compatibility/web), móvil Vulkan opcional y calidad PC Forward+; probar cada uno, no presumir paridad de efectos. Usar HLOD/LOD, MultiMesh para vegetación, reutilización de atlas y carga por sectores; evitar transparencias masivas.
- Ayudas gratuitas: [Quaternius Medieval Village MegaKit CC0](https://quaternius.com/packs/medievalvillagemegakit.html), [Poly Haven adoquines CC0](https://polyhaven.com/a/cobblestone_05), [muro de piedra CC0](https://polyhaven.com/a/stone_wall_04). Reducir fuentes a 512/1024 para web y móviles, conservar detalle mayor sólo cuando justificado. [Terrain3D MIT](https://github.com/TokisanGames/Terrain3D) como experimento aislado; las [notas de versión](https://github.com/TokisanGames/Terrain3D/releases/) describen soporte de Godot 4.8 y mejoras web/móvil aún a verificar en la plataforma concreta. No reemplazar mapas ni navegación actuales hasta validar.
- Medición: dispositivo Android real modesto y potente, misma ruta/ajustes, FPS sostenido objetivo 30 (60 opcional), p95 tiempos de cuadro objetivo ~33,3 ms, memoria, temperatura, batería, carga, tamaño y rendimiento web. Evitar reclamar superioridad sin pruebas.

### P1: legibilidad y comunidad
- HUD/minimapa con brújula y señalética por cultura, panel de personaje con vista previa equipar/skin y comparar nivel de poder. Botón de recarga/actualización, tutorial rápido.
- Raid comunitaria semanal con jefe ya probado, temporizador visible, reglas claras de grupo, contribución/curación y botín. Validar primero servidor, latencia, reconexión, duplicación, guardado y modo offline; una tabla web de logros sólo con privacidad y pruebas de integridad.
- Changelog público comprensible, clips de gameplay real, guía inicial, feedback de PC/Android. Parches diferenciales sólo con integridad/firma y fallback al instalador completo; respetar partidas existentes.

### P2: presentación competitiva
Una muestra jugable bien terminada vale más que una lista enorme sin pulir: inicio → pueblo → ruta → combate de Caicai/Tentén o jefe coherente → recompensa → guardar/reabrir. Edición de 60–90 s de vídeo con capturas reales, créditos claros y etiquetas de IA/assets, diferenciar jugabilidad real de conceptos. Identidad cultural de Chile y relatos localizados es la diferencia de Newen.
No encontré evidencia pública verificable de participación de Kaldrath en Tripothon, GameBCN, BIG/gamescom latam, Fresh, Indie X u otros concursos de Newen. Una búsqueda negativa no descarta postulaciones privadas. Verificar convocatoria y elegibilidad individualmente antes de inscribir.

Documentación Godot: [renderizadores](https://docs.godotengine.org/en/stable/tutorials/rendering/renderers.html), [optimización 3D](https://docs.godotengine.org/en/stable/tutorials/performance/optimizing_3d_performance.html), [HLOD](https://docs.godotengine.org/en/stable/tutorials/3d/visibility_ranges.html), [lightmaps](https://docs.godotengine.org/en/stable/tutorials/3d/global_illumination/using_lightmap_gi.html). Cada mejora propuesta queda sujeta a pruebas y aprobación; no afirmar que ya se ha implementado.
