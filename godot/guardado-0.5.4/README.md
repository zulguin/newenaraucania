# Newen Survival 3D 0.5.4 de prueba: guardado por héroe

Parche para el proyecto **Godot Newen 3D 0.5.3**, no para la beta pública .378. Desde la raíz del ZIP editable (la carpeta que contiene `game/`), comprueba con `git apply --check Newen_3D_0.5.4_Guardado.patch` y luego aplica con `git apply Newen_3D_0.5.4_Guardado.patch`. Abre `game/project.godot` con Godot 4.8.

- Identidad, progreso, inventario, posición y respaldo van separados por bando y héroe. Un personaje nuevo comienza desde cero en su propio pueblo.
- La partida de 0.5.3 se lee sin modificarla y se importa solo al héroe que identifica. No hay forma fiable de atribuir a otros héroes antiguos los XP y misiones que el archivo viejo mezclaba.
- Al reabrir se recupera el último héroe jugado. Un archivo nuevo ilegible solo usa el respaldo de ese mismo héroe.
- Prueba de regresión: `tools/guardado_heroes.gd`. Usa una carpeta aislada de guardados que empiece con `/tmp/newen-maestro.` y una partida 0.5.3 de Cacu después del primer ascenso. No usar con las partidas de un jugador.
- No es APK; no cambia la beta .378. Siguen pendientes las transformaciones de Cai Cai/Ten-Ten, las traducciones y la exportación y validación Android.
