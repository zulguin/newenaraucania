# Newen .654 — poderes reconocibles en la apertura anime
Candidata .654 sobre .653, sin publicación ni cambio en gameplay. Por solicitud de Erik, los dos protagonistas llegan sin armas, después muestran un hacha ceremonial de fantasía (Mapuche) y escopeta fantástica (Español) exclusivamente en la cinemática; sus poderes son un arco turquesa y una ráfaga dorada, con reacción de Caicai. Conserva VIGS, título, crédito Godot y regreso al menú.

- 6 nuevos sprites pintados, 3 poses independientes por combatiente (carga, ataque, recuperación). Mismos fondos, diseños y carrera .653. No se toca inventario inicial, equipo, partidas ni armas del mundo.
- MP4 960x540 / 30fps / 8.2s, mudo. Respaldo de arte editable: attack_atlas.png, render.py; requiere assets de ../newen653.
- patch.pck incluye Ident.gd con OGV actualizado, mismos nombres de recursos de .653 y primera imagen. Se aplica antes de cargar Main.tscn sobre .650. En web sustituir intro653/intro.mp4 por el MP4 de .654; el mismo JS/HTML .653.
- SHA256 patch.pck: ef230b3f95906de6cfbf2e0d5842693af5133c2cdb3ad0d494a974f88f2074ea
- SHA256 intro.mp4: 6f0054f661ce5a3f26ce30fed6eba9b985dcfbb4d4e3c2ffb616c3ae24647108
- Pruebas: playback real del juego (Godot 4.8/software GL) y regreso al menú. No prueba móvil ni release pública. La última publicación estable no se modifica.
- QA exacta: INTRO654_REAL_GAME_PASS, INTRO654_SKIP_PASS, WEB654_HANDOFF_NO_DUPLICATE_PASS, WEB654_EARLY_BOOT_NATIVE_FALLBACK_PASS, WEB654_SKIP_PASS y WEB654_PORTRAIT_PASS.
