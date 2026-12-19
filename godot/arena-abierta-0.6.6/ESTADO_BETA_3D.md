# Newen 3D: qué pasó y qué falta

## Verificado en la candidata 0.6.6

- **Primera misión:** los 22 héroes, en 11 pueblos de origen, completaron el encargo inicial y el primer ascenso en pruebas automatizadas con controles del juego. Se probaron rutas físicas, combate, recompensa y reapertura del guardado. No equivale a una hora de juego con personas.
- **Arena de Brasas:** se retiraron seis pilares. La arena PvE sigue teniendo tres oleadas y la misma recompensa. Los decorados del jefe probado no cambiaron. Las arenas 1v1, 3v3 y 5v5 previstas no se deben anunciar como ya disponibles.
- **Navegación:** piloto exterior en Villa de Castilla y en el encuentro normal de Dama Umbría, en Galerías del Velo. La patrulla y el enemigo rodean obstáculos, se respetan portales y el enemigo no inicia un ataque a través de la piedra.
- **Poderes:** vuelo más legible en Cortejo del Ocaso y Eclipse del Búho. No cambió daño, coste, área de golpe, aturdimiento ni recarga en la prueba comparativa.
- **Guardado 3D para navegador:** copia local al entrar y recuperación al recargar, probadas en 0.6.3; 0.6.6 no cambia el sistema.
- **Windows:** la compilación 0.6.3 se ejecutó en un runner Windows en modo sin pantalla; reabrió partidas de ambos bandos. Eso no equivale a una prueba gráfica de 0.6.6 en un Windows físico.

## Está en el juego; falta prueba completa o equivalencia

- **Mapas y cortes:** catálogo de 6 mapas de superficie, 20 mazmorras y 6 subsuelos. Diez mapas europeos tienen ambientación 3D. Cinco cortes tienen rey y reina; Castilla tiene a Victoria. La cifra del catálogo no implica recorrido ni modelo único por cada jefe.
- **Monturas y equipo:** hay 39 monturas cargables, ranuras de equipo y capas/alas. Las 39 pasaron entrar/salir de montura y anclaje de jinete con Cacu y Español, en pruebas de Godot sin pantalla. Falta probar combate montado, colisiones en recorrido y siluetas de cada una, y comparar las armas, armaduras, títulos y skins de la clásica.
- **Idiomas:** siete opciones para el inicio y la interfaz inicial. No está comprobada la traducción completa de toda la campaña, objetos y avisos.

## Bloqueos antes de sustituir la clásica

1. **Android:** el paquete y la firma de la actualización sí coinciden. Una prueba instaló la 3D encima de .378 y abrió la app, pero todavía no verificó que recuperara la partida antigua. Hay prueba de diagnóstico separada; actualizar era posible no implica que migrar ya pasara.
2. **Jefes de evento:** implementar y probar la aparición al azar de la Estelar, los gemelos y los lobos dentro de tres mapas acordados, sin mover los jefes fijos ni romper la misión principal. No se confirmó todavía qué pareja corresponde a los gemelos.
3. **Fin de historia:** el Atlas ya abre caminos y permite viajes a lugares visitados. No confundir eso con los transportes desbloqueados después de la historia, las arenas multijugador y la raid de dominio por clanes: siguen pendientes.
4. **Prueba humana:** un recorrido desde cero por cada bando en teléfono y navegador. Ver si se entiende el objetivo, si la ruta tiene sentido, si la primera pelea engancha y si «Continuar» recupera la misma partida.

La beta web y la APK separada de prueba no sustituyen por sí solas el instalador clásico.