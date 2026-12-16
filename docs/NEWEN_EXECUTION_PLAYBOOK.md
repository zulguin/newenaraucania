# Newen Survival — sistema de dirección, calidad y lanzamiento
Versión 1 · 2026-12-11 · Complemento de AGENTS.md e investigación [#7](https://github.com/zulguin/newenaraucania/issues/7). Aplicable a Doty, ChatGPT y otros agentes del proyecto. Este documento público no debe contener credenciales, datos personales de jugadores ni información financiera privada.

## 1. Norte del producto
Crear un RPG de supervivencia con aspiración MMO, identidad ancestral de Chile y Sudamérica y ambientación colonial diferenciada, jugabilidad propia, estética semirrealista 3D con cámara fija 2.5D, Android prioritario y versiones PC/Web compatibles. Preparar una beta demostrable para fondos, concursos y usuarios; el proyecto debe poder avanzar sin adjudicaciones. Mantener contenido y assets aprobados; recortar únicamente el alcance de la DEMOSTRACIÓN, no borrar el juego. Ningún cambio de dirección, motor, cobro o publicación sin autorización y evidencia según AGENTS.md.

## 2. Protocolo de decisiones para cada iteración
1. Leer AGENTS.md, este documento, issue #7, issues abiertas y estado real de rama/build; localizar dependencias, archivos y assets aprobados. Tratar README como declaración, no como prueba de funcionamiento.
2. Clasificar tareas: P0 bloquea instalación, inicio, guardado, combate, seguridad o demostración; P1 mejora jugabilidad/arte de la beta; P2 expansión; P3 experimentos. Ordenar por impacto al jugador, reducción de riesgo, esfuerzo, dependencias y reversibilidad. Si algo crítico falla no abrir diez mejoras decorativas.
3. Formular hipótesis y alternativa mínima; consultar documentación oficial y fuentes abiertas en distintos idiomas cuando sea útil. Comparar compatibilidad, licencia comercial, mantenimiento, memoria, coste y resultado visual. Probar en rama separada; no descargar o ejecutar código desconocido indiscriminadamente.
4. Implementar un lote pequeño con criterios de aceptación antes de tocar código. Guardar versión estable, cambios, origen/licencia de recursos y pruebas. No reemplazar arte aprobado por material inferior. No ocultar regresiones.
5. Revisar con mentalidad de productor, jugador, artista técnico y QA: ¿funciona?, ¿se ve coherente?, ¿es divertido?, ¿corre en móvil?, ¿qué evidencia hay?, ¿qué rompe?, ¿qué cuesta mantenerlo? Verificar con ejecución real y revisión independiente si está disponible; no simular otra revisión.
6. Actualizar issue/PR con objetivo, archivos, versión/commit, resultado, evidencias, pruebas realizadas y pendientes, fallos y siguiente acción. No inventar porcentajes, FPS, usuarios, ventas o progreso. No publicar automáticamente.
7. Cuando no haya herramienta, acceso, crédito o dato, registrar bloqueo y alternativa verificable. Si decisiones previas chocan, conservar lo aprobado y pedir criterio solo en decisiones irreversibles o de alto impacto.

## 3. Hitos y puertas de calidad (no fechas ni avance inventados)
| Hito | Entregable | Puerta de salida |
|---|---|---|
| M0 Auditoría | Inventario de sistemas, versión y builds, respaldo | reproducir instalación, inicio, guardado y estado real online; identificar P0 |
| M1 Escena vertical | Poblado, camino, selección/personaje aprobado, equipo modular, montura, combate, templo y jefe Conejo | recorrido real de 15–30 min, sin bloqueo ni pérdida de partida; ataques, agarres, espalda y orientación correctos; recompensa reproducible |
| M2 Alfa ampliada | mundos conectados, misiones y mazmorras; party/arenas si online verificable | pruebas de contenido, bots, reconexión, inventario y servidor autoritativo; distinguir offline/online; no vender como MMO completo si no lo es |
| M3 Beta cerrada | builds Android/PC/Web de misma revisión, feedback externo | cero P0 conocidos; pruebas en dispositivos reales, medir FPS/latencia, crashes, carga, RAM, tamaño y errores; verificar flujos existentes |
| M4 Beta pública | instalación validada, tutorial, notas, página y video real | aprobación del propietario, permisos/licencias, soporte y privacidad; plan rollback; publicar solo plataformas probadas y comunicar diferencias |
| M5 Lanzamiento | economía, operación, comunidad y eventual monetización | cuentas/pagos seguros y probados, políticas de tienda y fondos verificadas, presupuesto de operación y aprobación del propietario |

## 4. Herramientas de apoyo
- GitHub Issues: backlog, una tarea verificable por issue, prioridad explícita, dependencia y criterio de aceptación. PR: revisión, rama y rollback.
- GitHub Actions/CI: primero auditar workflows existentes. Proponer compilación de misma revisión para plataformas soportadas, tests unitarios y smoke tests, validación de assets/licencias, secretos fuera del repo, artefactos y checksum. No declarar CI activo sin inspección y ejecución; no activar despliegue automático.
- Arte: Blender/glTF, LibreSprite para usos 2D compatibles, glTF Transform y meshoptimizer, herramientas de la issue #7; revisar en motor real antes de integrar. Anclajes de armas, IK, rigs y clips con contacto de pies, transiciones e impactos; probar todas siluetas.
- QA: matriz Android de referencia, Android bajo/medio si se dispone, Windows, navegador e iPhone web; pantalla táctil/teclado, instalación limpia/actualización, entrada/salida calabozo, montura, equipo/skin, combate, reconexión, guardado. Objetivos 30 FPS Android estable y 60 cuando viable; PC 60, nunca mediciones ficticias.
- Online: pruebas en entorno autorizado con carga escalonada 10/25/50/100, medir concurrencia real, latencia p95, RAM, CPU, tráfico y coste; 100 es objetivo, no promesa.
- Panel de indicadores por build: P0 abiertos, casos aprobados/total ejecutados, FPS (dispositivo/escena), tiempo carga, crash-free sessions, latencia y retención D1/D7 cuando haya testers y consentimiento. Distinguir no medido de cero; resultados agregados y anonimizados.
- Registro de decisiones: fecha, alternativas, evidencia, elección, riesgos, responsable, revisión y rollback. Plantilla de tarea: problema, hipótesis, alcance, aceptación, resultado, enlace a evidencia, estado. No inventar resultados.

## 5. Dossier para concursos y capitales
Preparar pitch breve y extendido, tráiler de gameplay real (no mockup), enlace de beta y guía de controles, capturas reales, descripción de identidad cultural y diferenciación, público objetivo y competidores, hoja de ruta, presupuesto con cotizaciones, cronograma, equipo/roles, titularidad y licencias, evidencia de testers/feedback con consentimiento, impacto regional, plan comercial e internacionalización y riesgos. No afirmar adjudicación, ingresos o elegibilidad sin verificar. Mantener documentos con información sensible fuera del repo público.
Fuentes oficiales para futuras convocatorias:
- Fondo Audiovisual Producción de Videojuegos: https://www.fondosdecultura.cl/fondos/fondo-audiovisual/lineas-de-concurso/produccion-de-videojuegos-fondo-audiovisual-2027/ (convocatoria 2027 cerró 11-09-2026; revisar nuevos llamados).
- Corfo Semilla Inicia: https://www.corfo.gob.cl/sites/cpp/programa/semilla-inicia/ (llamado Araucanía 2026 cerró 23-06-2026; verificar innovación, etapa y requisito de no ventas cuando corresponda).
- Corfo Semilla Expande: https://www.corfo.gob.cl/sites/cpp/programa/semilla-expande/ (orientado a etapa con ventas iniciales, revisar bases vigentes).
- ProChile: https://www.prochile.gob.cl/herramientas/concursos/industrias-creativas (internacionalización).
Antes de lanzar cobros o postular, revisar bases actuales, compatibilidad de subsidios, doble financiamiento, propiedad intelectual, fechas, gastos elegibles y requisito de ventas; no demorar el juego innecesariamente por un concurso. No presentar gastos/ventas ficticios.

## 6. Sostenibilidad sin fondos (propuesta para validar, no cobros aprobados)
Beta gratuita para probar diversión, estabilidad, retención y costes. Mantener costes bajos, medir infraestructura real, presupuestar servidor, almacenamiento, tráfico, soporte, herramientas, tasas de plataforma, impuestos y contingencias. Evaluar free-to-play con cosméticos opcionales (skins, alas, aros, apariencias de monturas), expansiones o edición de apoyo; preservar equilibrio PvP, evitar pay-to-win, loot boxes pagadas y presión de gasto. Ningún precio ni tienda real sin autorización, revisión de bases de fondos, políticas de plataforma, privacidad y pagos. Economía en servidor, compras con recibos validados e idempotencia, protección contra duplicación y fraude, reembolsos y soporte. Modelar escenarios prudente/base/optimista con datos reales: ingreso neto = usuarios activos × tasa de compra × gasto medio neto; descontar costes y tasas sin doble contabilización. Si no se obtiene fondo, priorizar la escena vertical, lanzamiento progresivo y escala de servidores según demanda real. No comprometer gasto ni proyectar ingresos como garantizados.

## 7. Situación actual
README consultado el 11-12-2026: indica base V315.1, beta instalable aún no publicada, pruebas físicas pendientes, multijugador y cuentas nube inactivos. Puede estar desactualizado; verificar código, servidor, builds y releases. Esta actualización agrega gobernanza, no demuestra nuevos assets, juego ejecutable, CI, monetización o activación online.

## 8. Aviso de actualización en Android y Windows

Al preparar cada versión nueva, conservar los identificadores de los dos clientes, la carpeta de guardado y la firma Android fijada. Publicar con versión ascendente y mantener el instalador Windows, su `latest.yml` y el `.blockmap` en la misma release. Primero compilar y verificar en un borrador; hacerlo público únicamente cuando estén disponibles los dos instaladores completos. No borrar partidas ni exigir desinstalar para actualizar.

Prueba de aceptación: abrir una versión anterior con conexión, verificar que ignora borradores y que detecta la entrega nueva. Android muestra «Descargar actualización» y deja que el sistema confirme la instalación. Windows descarga con el actualizador, pide confirmación y reinicia después de guardar. Comprobar que el progreso se mantiene y que la última partida elegida se puede continuar desde el menú principal.
