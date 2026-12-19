# Recuperar partidas clásicas si la primera lectura no estuvo disponible

En la APK .066 de prueba, el selector Android ocultaba “Partidas clásicas” si el arreglo inicial estaba vacío. El adaptador también devolvía una lista vacía indistinguible de un almacenamiento temporalmente bloqueado. Eso podía impedir un segundo intento desde el juego, aunque el guardado clásico siguiera intacto. No prueba que este problema causara el timeout de un emulador ni que el teléfono de Erik lo haya sufrido.

- En el shell local Android verificado, el botón sigue visible y el jugador puede volver a leer el catálogo. Un reescaneo no importa nada: la partida se copia solo al elegirla y confirmar.
- El estado distingue bloqueo del almacenamiento, falta de partidas pendientes y partidas reconocidas ya recuperadas. Las nuevas instrucciones usan los siete idiomas existentes del juego.
- Un marcador antiguo solo oculta una partida como ya recuperada si coincide con la fuente registrada en el guardado 3D de esa clase y hay respaldo local. Si hay otro 3D de esa clase o no es legible, el importador existente lo protege y no lo reemplaza.
- No se alteró la selección automática, la validación de clase, la política de archivo/recibo ni la conversión de progreso. Nunca se borra ni escribe en las claves clásicas y no hay nuevo acceso web, permisos, publicación, aviso ni APK para el usuario.

## Preflight reproducible

1. Reconstruir en una copia temporal la fuente .066 exacta con `qa-inplace/layer_066.py` y el helper tal como en el flujo privado anterior. Incluir el JS del wrapper original en una carpeta temporal (el script exige las cuatro huellas de entrada).
2. `python3 qa-recovery-066/apply_retry.py /tmp/prueba/game /tmp/prueba/wrapper/classic-upgrade.js`
3. `node qa-recovery-066/bridge.test.cjs /tmp/prueba/wrapper /tmp/prueba/fixture.json`
4. Exportar localmente con Godot oficial 4.8, preset Web sin hilos, a `/tmp/prueba/site/index.html`; no firmar ni ejecutar workflow. Copiar el fixture **ficticio** generado por la UI .378 a `/tmp/prueba/fixture.json`, y `classic-378-exporter.js` a `/tmp/prueba/wrapper/`.
5. `python3 qa-recovery-066/mocked_recovery.py /tmp/prueba /ruta/a/chromium`. Requiere Playwright. El navegador intercepta el origen local completo y simula solamente la bandera de Capacitor Android y el primer bloqueo de lectura. Usa la interfaz real de Godot: pulsa reescaneo, confirma y comprueba las claves convertidas y sus respaldos exactos tras reiniciar. La segunda prueba introduce un guardado 3D independiente y un marcador clásico obsoleto; no deben modificarse ni agregar otro archivo.

Estas son pruebas de software sobre ejemplo sintético, no de teléfono físico, emulador Android, partidas de jugadores ni paridad de misiones. No cambia la APK de la Biblioteca.
