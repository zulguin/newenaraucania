# Newen 317.18.484 — candidata de integración, no publicación

Godot 4, dirección artística semirrealista .463, ajustes de personajes .479–.482 y recorrido .483. El canal oficial para jugadores no cambia en esta rama. La fuente de los ajustes se conserva en ocho partes verificadas; los modelos/texturas binarios requieren el respaldo completo de la candidata.

## Fuente y paquete

```bash
cat runtime-source-484.*.b64 | base64 -d > runtime-source-484.zip
sha256sum runtime-source-484.zip
```

SHA256 de la fuente: `7aac65f1941512c76b86c8192521bd3075f105372dd50e36de059b7dbd604ed5`. Contiene los scripts, shaders y manifiesto de archivos. No es un instalador ni contiene los modelos binarios.

PCK candidato 329437544 bytes, SHA256 `cb5adb0ab3c5dde9dc51aa1cffcd3d04c0b6ccce7ae82bff3a6fedad7ad228ca`; 1087 miembros comprobados byte por byte. Respaldo completo privado, no descargar desde la rama.

## Verificaciones

- 132 combinaciones de personajes: 22 × seis estados de equipo/skin en pruebas Godot aisladas. Normalización de perfil inicial esperada; sin cambios en los perfiles establecidos. El renderizador dummy emitió avisos de material nulo al liberar actores, no se certifica rendimiento en dispositivo.
- Carga y asiento de las 43 monturas del catálogo existente, sin cambios de propiedad. Las tres monturas espectrales nuevas siguen siendo previsualizaciones; no se han habilitado recompensas.
- Prueba Web real .395 → PCK .484 versionado en el mismo origen con partida sintética avanzada: identidad, experiencia, equipo, arma, skin, montura, inventario y progreso conservados tras continuar y recargar.
- No se probó rendimiento físico Web/Móvil ni sobreinstalación Android/Windows. No se ha creado una APK .484 firmada.

## Bloqueo de publicación

No activar canal público hasta producir instalador compatible firmado, probar instalación sobre versión anterior y conservar personajes/partidas. Mantener N dorada y «Buscar actualizaciones» con enlace oficial. Web conserva origen y guardados; revisar peso y rendimiento antes de desplegar. No otorgar monturas/skins sin desbloqueo. No modificar Victoria.
