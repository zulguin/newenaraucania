# Newen Survival — bitácora de arte 3D y jugabilidad

**Actualizada:** 26 de diciembre de 2026 (Chile). Este archivo es el registro liviano de continuidad. No es anuncio de publicación. Complementa [AGENTS.md](../AGENTS.md) y [el plan de ejecución](NEWEN_EXECUTION_PLAYBOOK.md).

## Cómo usar esta bitácora
- Al iniciar trabajo, leer primero las reglas y el último estado. Registrar aquí cada cambio aprobado, evidencia, versión, resultado y pendiente; no confundir una propuesta con algo incorporado al juego.
- Conservar la última candidata probada y un parche reproducible de cada mejora importante. Limpiar cachés y renders rechazados, no guardados ni activos aprobados. Preferir parches pequeños y notas en GitHub; evitar duplicar paquetes pesados en el repositorio.
- Capturas y vídeos de Godot real, no conceptos como evidencia. Si falta una prueba, marcarla como pendiente.

## Reglas que no deben revertirse
- Motor Godot 4 (candidatas actuales hechas en 4.8 stable). Dirección 3D semirrealista aprobada desde .463: mallas reales detalladas, PBR diferenciado para cuero, metal, tela, piel y pelaje, armaduras integradas y efectos elementales. Usar LOD y texturas ligeras, sin cambiar de motor ni degradar el estilo sin aprobación.
- Conservar identidad y proporciones de los personajes aprobados. Colonos conservan sus cuerpos y tocados aprobados; no cambiar la Princesa Victoria ni aplicar diseños de adultos a ella.
- Los hombres originarios pueden elegir físico Original / Atlético / Robusto. Es puramente visual, no modifica estadísticas, armas ni colisiones; el original es el valor por defecto. Pantalones, no faldones exteriores en Atacameño y Cacu masculinos.
- Pelo visible y cintas de tela/lana con nudo trasero, opcionales, diferenciadas por clase; no volver a gorros redondos que tapan el cabello. Los peinados incompatibles con cinta quedan libres. No cambiar elecciones guardadas de pelo, barba, rostro, color u otros cosméticos.
- Capas físicas sujetas a hombros/torso con cintas, ribetes y broches; movimiento de tela desde las sujeciones. Nada de capas flotantes. Aros mágicos sí pueden flotar. Alas, aros, capas y otros espaldares siguen siendo ranura visual excluyente.
- Skins se muestran encima del equipo, ocultándolo visualmente sin borrar propiedad. Nuevas armaduras/armas conservarán geometría, identidad de clase y propiedades del equipo original; no desbloquearlas gratuitamente al crear personaje. La montura inicial se gana con misión de reputación/mentor y es sólo la de la clase/raza; personajes existentes conservan sus monturas.
- El tutorial debe ser entretenido sin salto excesivo de experiencia. Recompensa de primera misión: 450 XP, en vez de 710; alrededor del nivel 5, conservando sus monturas y desbloqueos. Guardados ya iniciados conservan su regla anterior.
- Todos los builds Android/Windows conservan icono N dorada y opción visible «Buscar actualizaciones» con enlace primero a [página oficial](https://zulguin.github.io/newenaraucania/). Antes de publicar verificar la firma/aplicación, sobreinstalación y conservación de personajes y partidas. Web debe recargar versión sin borrar guardados.

## Cambios y estado comprobado

| Revisión | Resultado |
|---|---|
| .484 candidata privada | 22 adultos, 43 monturas existentes y 132 combinaciones de equipo/skins cargadas en Godot. Monturas PBR, armas ajustadas, personalización inicial y poblados renovados. Migración web sintética .395→.484 conservó inventario/progreso y recarga. Fuente respaldada en [rama de pruebas](https://github.com/zulguin/newenaraucania/tree/qa-484-integracion/qa-484). |
| .485 privada | Balance inicial: 2 maquis de 30, dos enemigos 55 cada uno, mentor 280 = 450 XP; ataques con avisos diferenciados y esquivas. Mapuche/colonial comprobados, guardados antiguos y a mitad de combate preservados. Físico opcional de seis adultos masculinos originarios; Atacameño/Cacu sin faldón. |
| .486 integrada privada | Seis originarios con peinados visibles y cintas textiles; opción sin tocado. Capas sujetas mediante broches y tiras, conserva shader/movimiento, incluidas capa de Subsuelo y skins. Se añadieron hombrera y brazales de cobre/cuero CC0 a las dos guerreras (Tehuelche y Atacameña) en equipo básico. Pruebas combinadas: físico/cinta/capa, exclusión alas/aro, partidas nuevas y antiguas, 450 XP/Nv5. No publicación. |
| Propuestas aprobadas/revisadas, aún no todas integradas | Cinco armas de fantasía CC0 de Grab3D/Mint, particularmente bastones lunar y cristal; preservar armas principales originales. Botas/grebas articuladas CC0 de Atacameño y Cacu con correas, hebillas, color cobre/violeta; probado en combate robusto. No sustituir modelos aprobados sin prueba de compatibilidad. |
| Poblados .486, módulos privados | **Aprobados por Erik el 26/12.** Pasto natural en vez de verde fluorescente, mallas PBR de exhibición del establo; dos rutas de inicio comprobadas, colisiones y propiedad de monturas sin cambios. Pendiente integrar al candidato combinado y seguir enriqueciendo arquitectura/objetos. |
| .487 personalización integrada privada | 13 peinados por género adulto (6 anteriores + 7 nuevos; 9 mallas Mint CC0), anteriores/siguientes, color e IDs preservados. 157 comprobaciones incluyendo reapertura y combate, capturas reales con equipo. Barbas: original + 8 estilos, malla ajustada a superficie facial, cejas naturales, color personalizado preservado; prueba de menú y guardado. Fusión privada aprobada por pruebas combinadas: pelo largo y cinta compatible o fallback sin cinta, barba/ceja/color elegidos, capa y robusto, casco colonial, guardado y reapertura. 132 combinaciones de ropa heredadas; selecciones nuevas 6/7 dejan pelo libre, 8–12 conservan cinta cuando corresponde. Reconstrucción independiente idéntica, capturas frente/perfil de la combinación. Revisión de clipping más extensa y Android físico pendientes. |
| Siguiente pasada | Mostrar y revisar efectos de poderes y ultis en combate real con la gráfica aprobada; integrar sólo después de validar las mejoras. |

**Pendiente antes de publicación:** exportación y firma de APK compatible, verificación de sobreinstalación en Android físico con guardado anterior, rendimiento físico Android/Web, revisión de clipping en animaciones/equipos y test de todos los contenidos de arena/mazmorra. La última versión pública previamente verificada no debe reemplazarse por una candidata sin pasar esas pruebas. Las pruebas de software/llvmpipe no son medición de FPS del teléfono.

## Cadena de restauración ligera (sin duplicar modelos)
Los ZIP de respaldo privado incluyen los archivos binarios de los modelos; el archivo de GitHub de .484 por sí solo no basta. Conservarlos hasta verificar una recuperación limpia. Cada parche contiene instrucciones; para esta cadena utilizar el [script determinista comprobado](restore_484_486.py), que conserva las fechas ZIP originales y valida los SHA-256 de todas las entradas y salidas. Restauración limpia de .485 y .486 **verificada byte a byte** el 26/12. Ejecutar `python docs/restore_484_486.py BASE.zip PATCH485.zip PATCH486.zip CARPETA_SALIDA`.

1. Base `Newen484_Candidato_versionado.zip`: SHA-256 `015e0c2230d073bc04a47a671d1133e113406c2909e9b08399ac80b4d31776bf`.
2. `Newen485_Parche_Final.zip` (SHA-256 `d7d0b2369576deefe46302802e933716084d4e48a7279f3f9298b95436eb1a26`), reconstruye .485 final con SHA-256 `469501fa4c6115aac119a844232fb99f7df1b1a1c14428fd6179efcc3d5e93eb`.
3. `Newen486_Parche_Integrado.zip` (SHA-256 `26c4eb64d408a5eb94ff20c8ef26d11f72e463a491c6a7814c6520128cd49646`), reconstruye .486 integrada con SHA-256 `7bc718361cecd7512efa0caa50eb270d443f4bc571bbdd637afa410afda61146`.
4. `Newen487_Parche_Aspecto_Integrado.zip` (2.2 MB, SHA-256 `2b597c44f759f4aa42671e09bafaa3bec8e20deafa18e74c22a28baeb5e17f01`) reconstruye desde la base .486 exacta el candidato `Newen487_Aspecto_Integrado_Privado.zip`, SHA-256 `3f756c3a81025acdea49bcd38e4bf2bc233d7bed29e3848637b285f347146650`. Ejecutar su build.py como indica su README. Verificado en reconstrucción independiente.
5. Las mejoras separadas de terreno/establo y botas requieren integración sobre esta cadena (no sobrescribir Main/Hud directamente).
