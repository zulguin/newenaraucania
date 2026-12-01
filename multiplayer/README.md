# Newen — beta de presencia multijugador
Servidor experimental, separado del juego y sin almacenamiento persistente. Cada sala agrupa hasta seis jugadores (incluido el propio) del mismo mapa; se crea otra cuando está llena. Límite inicial total de 24 participantes y 32 conexiones, pendiente de prueba de carga.

## Render
Crear Web Service desde esta rama/repositorio, root directory `multiplayer`, build command `npm install --no-audit --no-fund`, start command `npm start`, instance type Free, health check `/health`. No habilitar servicios de pago ni introducir medio de pago para esta prueba. La URL HTTPS asignada se transforma en WSS con ruta `/play`.

## Protocolo v1
- Conectar WebSocket a /play. Recibir hello.
- Enviar JSON {"type":"join","map":"world1","name":"Viajero","x":0,"y":0,"level":1,"appearance":"warrior"}. El cliente debe usar identificadores de mapa consistentes (también para subsuelos).
- Recibir joined con id y sala, y state con hasta 6 jugadores incluyendo el propio. Dibujar solo ids distintos del propio.
- Enviar {"type":"move","x":10,"y":20} hasta 8 veces/segundo. El servidor limita frecuencia y tamaño. Los clientes deben interpolar posiciones y tratar nombres y apariencia como datos, nunca HTML.
- En cambio de mapa, enviar otro join (al menos un segundo entre solicitudes); al perder conexión, reconectar con espera incremental y volver a ingresar.

No incluye autenticación, chat, combate, transacciones, validación de inventario ni persistencia. Los niveles y apariencia son informativos y declarados por el cliente. No usar para economía ni progreso compartido. Faltan integración en el juego y pruebas con dispositivos reales. El modo individual permanece intacto.
