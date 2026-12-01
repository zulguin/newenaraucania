# Newen Survival — servidor multijugador beta (protocolo 2)

## Beta 18.86: configuración y límites

- **100 jugadores máximo por instancia de servidor** (`LIMIT=100`).
- **112 WebSockets simultáneos máximo** (incluye conexiones aún sin jugador).
- Máximo 6 personajes visibles por cliente, incluyendo el propio.
- Grupos voluntarios de hasta 4 jugadores; sin salas fijas. Los grupos son efímeros y se pierden al reiniciar o desconectar.
- Presencia, chat global y de grupo, movimiento validado contra saltos evidentes, seguidores, faros temporales y reloj de poblados.
- PvP autoritativo en el servidor en 1v1, 3v3 y 5v5; beta sin clasificación persistente.
- HTTP `GET /health` indica `serverLimit`, `players` y `partyMax`. WebSocket en `/play`. `GET /test` es laboratorio de prueba, no el juego.

## Pruebas y alcance

`npm --prefix multiplayer test` realiza pruebas de presencia, mundo/luz, 100 clientes WebSocket locales (el 101 recibe `server_full`), máximo 6 visibles y PvP.
`npm --prefix multiplayer start` ejecuta `prestart` con esas pruebas antes de iniciar el servidor.

**Importante:** estas pruebas son locales y automatizadas. NO certifican 100 jugadores reales sobre Render Free, móviles, redes lentas ni rendimiento bajo estrés prolongado. Para eso hacen falta pruebas de carga y telemetría.

El servidor sigue usando memoria del proceso: no hay base de datos ni persistencia de grupos, cuentas, inventario, progreso ni resultados de PvP. No enlazar recompensas a valores enviados por el cliente.

## Despliegue

Repositorio: `zulguin/newenaraucania`, rama `beta-multijugador-seis`.
Servicio Render: `newen-presence-beta`, plan Free, despliegue automático desactivado.
Se despliega manualmente después de actualizar la rama, verificar las pruebas y revisar los registros.

Este directorio corresponde al servidor, no sustituye la compilación completa del juego ni las publicaciones en itch.io.
