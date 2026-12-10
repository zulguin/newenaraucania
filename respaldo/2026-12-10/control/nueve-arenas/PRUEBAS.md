# Newen — nueve arenas con terreno interactivo

| Ronda | Mapa | Objeto activable | Efecto en la zona marcada |
| --- | --- | --- | --- |
| 1v1 | Piedra del Duelo | Letrero de piedra | Golpea y empuja |
| 1v1 | Cripta del Espejo | Campana del espejo | Daña y ralentiza |
| 1v1 | Foso de las Brasas | Brasero de suelo | Quemadura de área |
| 3v3 | Patio de la Guardia | Catapulta del patio | Empuje |
| 3v3 | Galería del Cristal | Cristal resonante | Daña y ralentiza |
| 3v3 | Forja de la Cumbre | Válvula de la forja | Descarga de calor |
| 5v5 | Bastión de los Estandartes | Torno corsario | Empuje por cargamento |
| 5v5 | Anillo de Hielo | Trampa de escarcha | Daña y ralentiza |
| 5v5 | Coliseo de Ceniza | Cadena de cenizas | Caída de brasas |

Los nueve mapas tienen ficha de entrada y de salida propia, con nombre, modo e indicación del mecanismo. Se reutiliza el arte de Newen. Junto al artefacto aparece **Activar**; la zona se marca 1,3 segundos antes del efecto. Afecta a rivales, no al propio equipo, y se recarga tras 24 segundos. No consume poderes ni guarda cambios de partida.

La ronda termina al eliminar al equipo rival o a los **120 segundos reales** desde el arranque. La curación no altera el reloj. Al vencer el tiempo se comparan combatientes en pie y luego vida total; si ambos coinciden, empate sin prórroga. El anfitrión resuelve el reloj y los mecanismos; no se validó una sesión real de red con este parche.

## Prueba y reproducción
`parche.py` recibe el HTML exacto del piloto de impactos, lo comprueba y adjunta el módulo ligero de arenas. `probar.cjs` abre el juego en Chromium, activa los mecanismos desde el botón, comprueba el efecto en un rival colocado dentro, fuerza el fin con una partida de prueba al máximo de vida y comprueba la salida. Los equipos en el video son de prueba con CPU. El montaje muestra extractos y adelanta al cierre, no partidas completas de dos minutos.

No se modificaron las APK .368 y .369 ni se publicó en la beta.
