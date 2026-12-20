# Newen · verificación de respaldo para el próximo candidato Android

**Esta rama no publica una APK, no crea tags y no activa la actualización del juego.**

## Cambio preparado

`Newen_383_Backup_Integridad.patch` valida tamaño e integridad del respaldo antes de ocultar un personaje ya recuperado. Si la copia auxiliar quedó truncada, permite repararla; no sobrescribe la partida clásica ni la partida 3D vigente. Aplicar al proyecto Godot antes de exportar el candidato, después de validar el origen con `git apply --check --directory=game`. El candidato firmado .383 existente todavía no incluye este cambio.

## Resultados

- Android .378 oficial y .383 de prueba: misma app (`cl.zulguin.newenaraucania`), mismo certificado oficial y código de versión ascendente. La .383 conserva la N dorada y Buscar actualizaciones.
- `check_archive.gd` pasa siete comprobaciones de integridad contra las dependencias exactas de la carga Android .383. Es una prueba local de código, no de actualización en teléfono.
- Prueba visual aparte con el paquete exacto de web .078: primer encargo de Cacu, montura y desplazamiento, Guardiana del Eclipse y El Cuero de Ribera reciben daño, nueve arenas se instancian. Son pruebas representativas, no certificación de todos los niveles ni de las animaciones de todas las monturas.
- Las 42 monturas cargan. El Draco de la Espuma todavía usa una malla de respaldo idéntica a la de Averna; falta revisar su apariencia final.

## Puerta de publicación

1. Compilar el candidato corregido, firmado con el certificado oficial, con código superior al de .378 y sin crear una release pública.
2. En otro Android, instalar .378 oficial, crear partidas de prueba de ambos bandos y registrar personajes, equipo, recursos y posiciones. Instalar el candidato encima, **sin desinstalar ni borrar datos**.
3. Recuperar ambos personajes, verificar estado y reapertura, comprobar respaldo dañado y la recuperación en un pueblo seguro, además de Buscar actualizaciones. Sólo tras pasar estas pruebas, publicar la APK de actualización y verificar descarga.
