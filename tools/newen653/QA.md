# Newen .653 — apertura anime
Candidata sobre .650, no release pública. Los personajes, partidas, armas iniciales, modelos y terreno permanecen intactos.

- Animación 2D original con sprites separados. Cuatro poses distintas de carrera por cada facción; Caicai sale del mar y embiste, otras criaturas se mueven individualmente, dos aventureros sin armas chocan poderes. Crédito localizado a Godot. 960×540, 30 fps, 8.2 s; sin audio.
- En Godot 4.8, VideoStreamTheora nativo dentro de HUD, vídeo mudo, liberación de recursos y recuperación de menú/audio. Se verificó dentro del juego con .647 + overlays .650 + .653 reales, en OpenGL de software. INTRO653_REAL_GAME_PASS, INTRO653_SKIP_PASS, INTRO653_RECORD_PASS. Sin afirmación de FPS móvil.
- Preloader web con MP4 y handoff de DOM: si ya comenzó, continúa sobre canvas hasta terminar sin reiniciar; si el motor llega antes, utiliza el fallback de Godot. Pruebas de componentes navegador: WEB653_HANDOFF_NO_DUPLICATE_PASS, WEB653_EARLY_BOOT_NATIVE_FALLBACK_PASS, WEB653_SKIP_PASS, WEB653_PORTRAIT_PASS. Falta exportación y arranque del paquete web completo .653.
- Native overlay `patch.pck`: contiene res://vigs638/Ident.gd, intro653/intro.ogv y primer fotograma; cargar antes de Main.tscn, sobre .650. No modificar la versión de ActualizaNativo hasta compilar y aprobar la candidata completa. La versión .650 sigue siendo base.
- Web: sustituir newen-intro650.js y usar intro653/intro.mp4. En index.html, al ocultar status por arranque correcto, llamar stop("handoff") en vez de stop() (mantener stop() en error). Mantener intro650/sc.otf y jp.otf.
- Reproducción de arte: ejecutar render.py desde esta carpeta con numpy/scipy/Pillow, ffmpeg, atlas.png, enemies.png, background.png, run_atlas.png y title.png. El vídeo exacto ya está respaldado.
- SHA256 overlay: 22d8dc4fd5455ddaa4f47c77dfe0369ae3c82a71305ea1406ee742f51ba9de49
- SHA256 MP4: 7ce0ce9bcadb0f573dcf9116e57f7c07dfe81e710373bf0b897f4729264994df
- APK firmado, actualización real sobre teléfono y guardados: aún deben verificarse antes de publicación. No se alteró producción ni itch.io.
