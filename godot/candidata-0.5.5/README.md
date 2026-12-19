# Newen 3D 0.5.5 · control previo a reemplazar la beta

**Resultado: conservar la beta .378.** Esta candidata sigue siendo de prueba, aunque incorpora arreglos jugables. No se ha cambiado la versión pública, subido una APK ni validado una actualización en teléfono.

## Correcciones y evidencia
- Conserva el guardado por héroe de 0.5.4. Verificó migración, 22 inicios de héroes, inventarios, posición, recuperación y ambos bandos.
- Dos cámaras de sello permitían entrar pero bloqueaban el regreso para héroes sin acceso a las alas internas. Añadida una salida visible desde el Atrio de Rosa Alba y la cámara de Alarico hacia sus caminos originales; no se alteraron nivel, facción ni acceso al resto.
- Al elegir recuperarse tras una derrota se vuelve a un pueblo accesible por los caminos actuales, no necesariamente al de origen. Coincide con cerrar en derrota y reabrir. La validación de destino cubrió 603 sectores × 2 bandos.
- Cai Cai y Ten-Ten comienzan humanoides y cambian a serpiente al 50 % de vida; la forma y la vida restante se recuperan al reabrir. Probado daño en ambos sentidos. Conserva el comportamiento previo de avisar antes del golpe y no cambia la huella de un aviso activo.
- Se recorrieron las seis regiones de superficie con entradas automatizadas de movimiento e interacción (34 cruces con Guerrero Mapuche y 29 con Español, personajes preparados). No es una campaña de una persona de nivel 1 al final. Las pruebas de escenas son además una pasada sistémica separada.
- Mundo verificado: 603 sectores, seis regiones de superficie, 20 mazmorras, seis subsuelos, 32 interiores cargados y 26 rutas a sellos accesibles para ambos bandos. El barrido de escenas abrió 315 encuentros, probó 39 monturas y ejecutó 220 lanzamientos en 22 héroes. No equivale a aprobar el balance, la calidad visual o la paridad de cada encuentro.

## Bloqueos antes del lanzamiento completo

| Prioridad | Falta | Cómo se aprueba |
|---|---|---|
| P0 | APK Android firmada y actualización segura | Compilar la candidata exacta, instalar en un teléfono compatible, jugar ambos inicios, probar controles y medir fluidez; cerrar durante pelea/derrota, reabrir y actualizar sobre una versión admisible sin perder partidas. El identificador 3D de prueba es distinto al de .378. |
| P0 | Navegador y Windows en condiciones reales | Arranque, controles, audio, guardado y reapertura; comprobar que Windows funciona en un equipo real. No basta exportar. |
| P0 | Recorrido de principio a fin | Jugar ambas facciones sin experiencia preparada ni salto por el Atlas; verificar hitos de niveles, poderes, montura, economía, mazmorra, jefe y recompensas. Definir un cierre de campaña que se pueda ganar, no solo una lista de sellos. |
| P1 | Paridad de jefes y modelos | 114 de los 168 sectores de jefe/minijefe del inventario anterior usaban la misma base compartida. Sustituir por identidad propia donde corresponda; comprobar rituales, botín y animaciones contra .378, aparte de los cinco modelos ya aprobados. En Cai Cai/Ten-Ten aún faltan sus ataques originales (Marea ancestral / Erupción de dos pulsos) y cotejar aros/rituales. |
| P1 | Las arenas y el mundo acordados | Queda una sola arena de oleadas; completar las ocho restantes del plan, reglas y premios 1v1/3v3/5v5. Hay seis regiones de superficie, no las siete planteadas; identificar la región faltante antes de rellenar huecos con mapas genéricos. |
| P1 | Multidioma fuera del arranque | Verificar los siete idiomas de inicio a fin (misiones tardías, equipo, mundo, jefes, avisos), y el filtro de contenido para menores. |
| P1 | Contenido, equilibrio y compatibilidad | Verificar progresión 1–100 (10 habilidades, 5 equipables, 2 ultis), armas y monturas/skins modulares, rendimiento móvil y pruebas de guardados. Revisar licencias de activos y seguridad por separado; no hubo auditoría exhaustiva. |

Subir los cambios de código y notas en rama separada de GitHub. No mezclar esta candidata con los automatismos de publicación de .378. Una candidata exige pruebas, no reemplazo automático de web, APK ni descargas.

## Instalación del parche de Esta candidata para desarrollo
1. Conserva tu proyecto de Godot 0.5.4 sin modificar como copia. Descomprime `Newen_3D_0.5.5_Parche_Godot.zip` encima de una copia de 0.5.4: las carpetas `game/` y `tools/` deben quedar al mismo nivel.
2. Abre `game/project.godot` con Godot 4.8 y espera a que termine la importación. Los ZIP del repositorio público antiguo y las APK no sirven de base para este parche.
3. Los siete idiomas ya tienen objetivos/avisos y primer poder en el arranque probado. No todos los menús ni la campaña tardía están traducidos. Las familias de fuentes para el arranque de japonés y chino simplificado conservan su licencia OFL (véase `game/Licencia_CJK.txt` y `game/CREDITOS_Inicio_CJK.txt`).
