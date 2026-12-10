# Respaldo de Newen Survival · 10-12-2026

Esta rama no cambia la beta ni se despliega. Conserva las referencias del clásico, los módulos editables auditados y una previa privada 2.5D reproducible en forma de delta compacto. No contiene otro juego instalado, guardados de jugadores, claves de firma ni datos de cuentas.

**Para retomar desde otro chat: empezar por [Continuidad y catálogo verificable](continuidad/CONTINUIDAD.md).** Consultar la marca de versión y el estado por plataforma antes de dar algo por terminado.

1. [Inventario y faltantes](INVENTARIO_NEWEN.md): mapas, jefes, Victoria, Chalo, eventos, monturas, misiones y portales. Si el contenido no se identificó o probó, el inventario lo dice.
2. [Control de salida](CONTROL_DE_SALIDA.md): N dorada original y pantallas de carga correctas son requisitos, no cambios opcionales.
3. [Recuperación del clásico](RECUPERAR_CLASICO.md): artefactos históricos separados y fuentes recuperables.
4. Previa 2.5D: ejecutar python previa/recuperar_previa.py con Python 3.11+ y Zstandard. Parte del ZIP web oficial .359, comprueba su huella y genera un solo index.html editable y jugable. Con --base-zip usa una copia descargada. Bots sin conexión; salas y ranking requieren Internet. No es un instalador Android o Windows.

**Estado de la previa:** arenas 1v1/3v3/5v5 (tres canchas por tamaño), Chalo y mochilas, ranking histórico de lectura y transporte por sala privada. No hay cotejo de paridad total ni migración del guardado clásico; no recomendar reemplazarlo. Los resultados en control/ especifican de qué modo se probó cada función. No incluye intercambio de campaña, teletransporte de party, premios competitivos ni publicación a Google Play.

## Caminata · segunda revisión de la previa

Referencia: SpriteCast (github.com/Sunghwan0112/spritecast), puente artístico de poses a sprites. Newen adapta la idea, no instala su motor ni genera arte extra: contacto alternado de los pies, brazos en contramovimiento y menos rebote. La prueba reprodujo el mismo recorrido y giro de 69 cuadros a cada lado de la comparación y conservó sprites, cámara y respuesta de combate. Son 517 bytes adicionales sin comprimir frente a la previa anterior. Se conserva el código y la prueba en codigo/walk y control/caminata.json.

El transporte de arenas está respaldado con pruebas simuladas de sala. Las pruebas WebRTC no acreditaron tráfico real entre invitados (consulta control/qa-peerjs.json y control/qa-peerjs-local.json). La versión no se debe anunciar como multijugador confirmado.
