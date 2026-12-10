# Nueve ambientaciones de arena
Candidato interno, sobre arena-tactica. No se modifica la beta pública, sus partidas ni el APK anterior.

| Modo | Arenas |
| --- | --- |
| 1v1 | Osario de los Caídos, Cueva del Espejo y Foso del Volcán |
| 3v3 | Muelle de la Guardia, Ruinas Bajo el Mar y Forja de la Cumbre |
| 5v5 | Bastión de los Estandartes, Anillo de Hielo y Santuario de los Rayos |

Las superficies, el decorado y las texturas de carga son procedurales. Los efectos ambientales tienen un límite en detalle bajo y se ocultan con movimiento reducido. El terreno conserva su colisión, el paso lateral se queda en la cueva y los mecanismos activables siguen funcionando. El reloj mantiene un máximo de 2:00 incluso si hay curación.

En el santuario, un punto de impacto se elige al azar excluyendo el del rayo anterior. Hay 1,45 s de aviso visible en suelo y texto; salir del círculo evita los 11 puntos de daño. El daño neutral puede afectar a cualquiera de los equipos. El anfitrión decide los impactos; la réplica recibe ubicación/tiempo para dibujarlos. Esto último no es una certificación por Internet.

Reconstrucción (fuente base: resultado del parche arena-tactica):
```bash
python parche.py index-arena-tactica.html index-final.html
TOMA=./tomas node probar.cjs index-final.html /ruta/a/chromium
python video.py ./tomas Newen_Arenas_Biomas.mp4
```

Pruebas: Chromium con CPU, tamaños 1/3/5, nueve pantallas de entrada y salida, mecanismos, plazo aunque se restaure la vida, y rayos (aviso, ambos equipos, salvados fuera y al moverse, puntos sucesivos distintos). El clip es captura del juego en pruebas, no partidas online.
