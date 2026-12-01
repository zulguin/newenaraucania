# Newen Online — protocolo 2 (18.78 experimental)
Mundo compartido, sin salas fijas. Hasta 24 conexiones activas de jugadores (límite experimental, no capacidad certificada), 32 sockets, 6 personajes visibles incluyendo al propio, con prioridad a compañeros próximos. Party voluntaria hasta 4. El mapa es un identificador, no una sala. El servidor no modifica la posición del seguidor: entrega un objetivo del líder, y el cliente decide cómo caminar respetando colisiones y cancela al mover manualmente. No hay teletransporte ni cambio de mapa forzado.

- GET /health: estado y límites. GET /test: laboratorio visual (móvil/PC, no es el juego).
- WebSocket /play: hello protocol 2; join {map,name,x,y,appearance,level}; state {map,players,follow,online}; move {x,y} hasta 8/s; interpolación del lado cliente.
- party_create, party_invite {to}, party_reply {id,accept}, party_leave, party_kick {to}, party_transfer {to}, follow {enabled}; mensajes party, invite.
- chat {channel:"global"|"party",text}, longitud 180, límite 1 cada 1,5 s. Sin historial persistente; invitados anónimos. No enviar datos personales.
- npm test ejecuta prueba con 10 conexiones locales; prestart la ejecuta antes de iniciar Render. No es una prueba de carga real de 100 jugadores.
- No hay cuentas, clanes persistentes, economía, combate sincronizado ni validación de logros. No conectar recompensas al estado declarado por el cliente. Los grupos desaparecen al desconectar o reiniciar. Falta integrar con el juego 18.81 y probar colisiones y animaciones reales.
- Render Free existente, sin servicios de pago, autoDeploy desactivado; despliegue manual desde esta rama.
