# Calce y visibilidad del equipo en 2.5D

- Con skin activa se puede retirar de forma independiente armadura y espalda. El estado del botón refleja el equipo que se dibuja; alas, capa y aro usan la misma ranura y no se apilan.
- Aro de lava ahora tiene un contorno animado en modo ligero, no solo partículas. Su brillo baja al montar. Sin nuevas texturas ni cambios a estadísticas.
- La Machi puede usar y quitar el bastón de su clase con su sprite HD. Se conserva el kultrún de su traje ceremonial.
- QA Chromium: 22 personajes, 88 combinaciones de pose a pie/montada y giro izquierda/derecha. En cada combinación se contrastó el render real de alas, capa, aro animado, armadura y arma; se confirmó que quitar alas o armadura funciona con skin. Dos ciclos de montar y desmontar dentro del mapa con Cadejo, uno por bando.
- Esto no certifica todos los sets históricos, las 18 nuevas recompensas del Biobío, todos los tipos de monturas ni calce de cada cuadro. Falta probar eso sobre la misma compilación final y validar Android. Se probó la recuperación privada de Pachamama más este parche, SHA-256 `bb132bdc4a4ca6caa4b9324b2e37ae4fbad1cade0a126e9db400d856d2cf181d`.

`python ajustar_capas.py <base verificada .362-walk o recuperación Pachamama> <index.html nuevo>`  
`node qa.cjs <index.html nuevo> <ejecutable chromium>`

No crea otra distribución ni publica una versión.
