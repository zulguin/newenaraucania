# Arenas con centros y coberturas distintas · candidato sobre 317.18.371

- 1v1: monumento (Osario), fuente de la Guardiana (Cueva), obelisco (Volcán).
- 3v3: ancla (Muelle), tridente (Ruinas Bajo el Mar), yunque (Forja).
- 5v5: estandarte (Bastión), agujas de escarcha (Anillo), sello (Santuario).

En la Cueva, la fuente y la guardiana se integran en una sola pieza central con cuatro columnas fijas, jarrones bajos en los costados y espacio de flanqueo. La Campana del Espejo se mueve hacia el fondo pero mantiene alcance, demora, daño y recarga. La fuente y las columnas tienen colisión y bloquean ataques; los jarrones son solo decoración. Los pasos del Espejo siguen en los mismos cuatro puntos. Los otros centros funcionan como cobertura estática; mantienen ubicación original de activadores y mecanismos, con geometría y posiciones deterministas.

Una sola malla por campo para los nuevos elementos, sin texturas nuevas ni mapas duplicados. Cueva: 3740 triángulos de arquitectura nueva, sustituyendo los dos pilares separados. Agua con cambio leve de color en la misma pasada, fijo si hay movimiento reducido, efectos desactivados o calidad baja. No afirmar FPS de Android a partir de esta prueba.

## Reproducir
Base web de .371 SHA-256 `547949c3455db7a9056ded818373c3b9559e08e3b0753505448e42f8e3907a57`.

```sh
python3 parche.py ruta/al/zip-web/index.html qa.html --qa
NEWEN_WEB=/ruta/al/zip-web NEWEN_CHROME=/ruta/a/chromium node probar.cjs
python3 placas.py
```

Omitir `--qa` para generar el candidato sin API de diagnóstico. El motor, la interfaz, las reglas de 120 s y guardados no se reemplazan. No se publicó; la beta pública permanece intacta.

## Verificación
Nueve arenas iniciadas y cerradas en Chromium con CPU, cero errores JS o de shaders. Cada conjunto deja libres los puntos de aparición, paso e interacción; una cuadrícula de 0,25 unidades mostró tránsito conectado en todos los puntos transitables muestreados. Cobertura central tapa la línea y frena al caminar. En Cueva: línea cubierta mantuvo 100 HP; rodeando la fuente bajó a 90 por la misma clase de golpe. Campana aplicada al rival y no al activador, paso del espejo llegó al destino, límite configurado a 120 s y salida por fin de tiempo. Rayo neutral en el 5v5 dio 11 de daño a ambos equipos. No se prueba red real ni APK/Windows nativos. Si se promueve a release, verificar el protocolo/compatibilidad de salas contra .371 ya que cambia la geometría.
