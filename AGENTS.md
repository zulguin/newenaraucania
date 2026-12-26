# Instrucciones permanentes de desarrollo — Newen Survival

Aprobadas por el propietario del proyecto el 8 de diciembre de 2026. Aplican a ChatGPT, Doti/Dotty y cualquier agente que trabaje en este repositorio.

## 1. Nombre oficial
- El juego se llama **Newen Survival**. Usar este nombre en títulos, interfaz, archivos nuevos, builds, informes y comunicaciones.
- Newen Araucanía es el nombre anterior; el nombre del repositorio y sus enlaces existentes se mantienen hasta que el propietario autorice una migración. No romper enlaces ni publicaciones.

## 2. Prohibición de bocetos como evidencia de avance
- No crear ni entregar conceptos, ilustraciones generadas por IA, pósteres, hojas de poses ficticias, sprites recortados de ilustraciones ni HUD simulados para responder a solicitudes de avances, pruebas jugables, modelos reales o resultados gráficos. No generar conceptos salvo petición expresa distinta del propietario.
- Una imagen que parece una captura de juego NO constituye una captura real.
- Nunca afirmar que algo está aplicado, integrado, animado, optimizado, jugable, publicado o validado sin evidencia verificable de ese estado.
- Si existe un bloqueo de descarga, generación, acceso, créditos, compilación o ejecución, explicarlo y entregar únicamente lo comprobado; no sustituirlo por una imagen conceptual.

## 3. Entregables y validación
- Crear y modificar mallas 3D reales editables (GLB/glTF/FBX/BLEND según compatibilidad), texturas, materiales, rigs, animaciones, escenarios y código del motor. No sustituir la migración 3D por sprites planos.
- Mostrar directamente en el chat capturas o vídeos de los archivos realmente creados o del juego ejecutándose. Para modelos, mostrar frente, perfil y espalda o rotación real. Para animaciones, reproducir clips desde la malla articulada; para gameplay, grabar el cliente ejecutándose.
- Distinguir explícitamente: recurso importado, modelo modificado, render independiente, escena integrada, prueba jugable y build publicada. Un render independiente no es gameplay.
- Comparar antes/después con encuadre, iluminación y escala comparables. Identificar versión, archivos y cambios, limitaciones y pruebas realizadas. Entregar ZIP con modelos, texturas, clips, licencias y configuración cuando corresponda. No declarar FPS sin medición.
- Validar con Doti mediante evidencias reales y conservar el último build estable. No reemplazar assets buenos por prototipos inferiores.

## 4. Dirección gráfica y rendimiento
- 3D semirrealista ligero y nítido de estilo MMORPG asiático, con Black Desert Mobile y Dungeon Hunter 6 como referencias de acabado y fluidez, no como fuentes de recursos propietarios.
- Android primero, PC después. Evitar personajes rígidos, rostros planos, árboles de bolas, arquitectura de bloques y materiales sin detalle. Buscar recursos chinos, japoneses, coreanos y de otras regiones con licencias compatibles; conservar identidad propia y respetar las culturas representadas.
- Priorizar anatomía, siluetas, cabello, piel, tela, cuero, metal, escamas, plumas, iluminación, sombras, vegetación, terrenos, poblados y mazmorras. Usar normales, AO, PBR ligero, texturas comprimidas, LOD, instancing y carga por sectores según compatibilidad.
- Mantener equipamiento modular visible (armas, escudos, armaduras, alas, aros, skins y monturas), rigs y clips de animación. Afinar caminar/correr, ataques, casteo, impactos, transiciones, contacto de pies, agarres, alas, cola y movimiento del jinete.
- Objetivo de rendimiento: 30 FPS estables en Android de referencia y 60 FPS cuando sea viable; medir en dispositivo real. PC: objetivo 60 FPS o superior. No garantizar resultados no medidos.

## 5. Criterio de aceptación
El propietario debe poder ver qué cambió realmente en el juego o en los modelos editables. Si no existe una evidencia verificable, la tarea sigue pendiente. Estas instrucciones prevalecen sobre solicitudes anteriores de presentar conceptos como pruebas.

## 6. Dirección de producto, decisiones y beta
- Leer y aplicar [docs/NEWEN_EXECUTION_PLAYBOOK.md](docs/NEWEN_EXECUTION_PLAYBOOK.md) en cada iteración y consultar la [investigación técnica #7](https://github.com/zulguin/newenaraucania/issues/7) para decidir herramientas y recursos. Mantener estas instrucciones originales y la evidencia real como condiciones de aceptación.
- Priorizar P0 y los hitos M0–M5: auditoría, escena vertical, alfa ampliada, beta cerrada, beta pública y lanzamiento. Probar primero en un lote pequeño y rama de trabajo; preservar contenido aprobado, versión estable y rollback. No sacrificar jugabilidad por apariencia ni aumentar alcance sin resolver bloqueos.
- Cada cambio debe registrar problema, evidencia, hipótesis, aceptación, pruebas, resultado real y pendientes en GitHub. Verificar compatibilidad y licencias; medir resultados en vez de inventar avance. Si no se puede verificar, indicar bloqueo.
- Preparar dossier y gameplay real para financiamiento, pero planificar sostenibilidad incluso sin adjudicación. Antes de activar monetización, revisar requisitos de convocatorias y plataformas, seguridad, equilibrio PvP y aprobación del propietario. La estrategia de ingresos del playbook es una propuesta, no permiso para cobrar.

## 7. Motor y estándar gráfico fijo (aprobado el 25 de diciembre de 2026)
- Godot 4 es el motor gráfico de Newen Survival. Mantener el estilo 3D semirrealista aprobado en la revisión privada .463 como estándar para trasladar progresivamente todo el catálogo de monturas, personajes adultos, objetos y entornos: anatomía detallada, PBR, armaduras integradas y efectos elementales, con identidad propia.
- Conservar y adaptar las animaciones, personalización, equipamiento modular y colocación del jinete. Verificar cada resultado dentro de Godot; no confundir un modelo estático de selección con un modelo jugable. Conservar los modelos previamente aprobados (incluida Victoria).
- Priorizar fluidez en Android y web, optimizar LOD, texturas, materiales y draw calls, y medir en dispositivos reales. No cambiar de motor ni degradar la dirección visual sin aprobación del propietario. No publicar sin verificar actualización compatible, guardado y canal oficial.

## 8. Bitácora de continuidad (26 de diciembre de 2026)
- Leer y mantener [docs/BITACORA_3D.md](docs/BITACORA_3D.md) al comenzar una iteración y después de cada cambio aprobado o prueba relevante. Registrar versión, estado real, decisiones del propietario y pendientes; evitar duplicado de paquetes pesados y conservar la candidata anterior, los activos aprobados y los guardados.
