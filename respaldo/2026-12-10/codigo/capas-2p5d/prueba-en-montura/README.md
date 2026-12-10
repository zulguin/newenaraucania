# Prueba con todas las monturas del 2.5D recuperado

Base: recuperación de Pachamama más capas de equipo, SHA-256 `bb132bdc4a4ca6caa4b9324b2e37ae4fbad1cade0a126e9db400d856d2cf181d`. Se encontró un bloqueo en el Draco de la Espuma: faltaba su poder propio. Se añadió Aliento de espuma, anclado a la boca, y estela liviana sin nuevas texturas. HTML corregido sin ganchos de prueba nuevos SHA-256 `f45f2ab2f187992402dfe8319f6d3f6a3b4503cba7015d9b6b5fe17ee0bcf9f3`. No se usa como publicación.

1. `python ajustar_poder_draco.py <base HTML> <HTML corregido>`
2. `python instrumentar.py <HTML corregido> <HTML para la QA privada>`
3. `node qa.cjs <HTML para la QA privada> <ejecutable Chromium>`

Se verificaron 34 monturas en el mapa: jinete con equipo, giro en dos sentidos, tres habilidades del jinete (102 ejecuciones de la animación), impacto del poder propio (34), y desmontaje. Para las monturas bloqueadas se usó una selección de prueba aislada, sin verificar obtención por misiones. Los poderes se ensayaron en el mapa sin medir daño a objetivos. Se alternaron alas, capa y aro con armadura. No es una revisión visual individual de todos los sets históricos; faltan el equipo de la incursión del Biobío en la compilación integrada, la validación online y el parche firmado de Android. No desplegar HTML instrumentado ni tocar la beta.
