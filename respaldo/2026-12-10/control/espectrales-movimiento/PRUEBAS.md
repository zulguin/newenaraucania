# Movimiento de monturas espectrales
Candidato posterior a la beta .370. Se apoya en los tres poderes PvE y el Dragón Espectral agrandado. No cambia hitbox, duración de aturdimiento, daño, recargas, cámara ni guardados.

- **Garra:** anticipación agachada, estiramiento y recuperación. Tres trazos eléctricos separados del cuerpo, con eco para el segundo golpe.
- **Aliento:** abre el perfil de las alas, inclina cuerpo y jinete, usa cinco trazos desde el hocico hacia el cono de congelación.
- **Cabalgata:** carga el peso, se estira al avanzar y se estabiliza al frenar. Estelas dibujadas detrás, separadas de las grietas a ras de suelo.
- Las capas nuevas se omiten con movimiento reducido o efectos desactivados. En pruebas se verificaron las tres fases en Chromium, cambios de escala sin agrandar al jinete, presencia y limpieza de capas, mismos impactos al frente y sin daño atrás. Se comprobó que el puma conserva el daño en movimiento reducido sin esas capas extra. Las monturas siguen solo fuera de arena.
- Clip: capturas de Newen con blancos colocados por la prueba, no grabación de una partida pública. Los archivos de arte previos no se duplican.

`python parche.py <index del parche de poderes> index.html` para candidato. Para QA, usar el index de QA de ese mismo parche como entrada y pasar `--qa`; correr `SHOT=tienda.jpg node probar.cjs .` con Playwright, carpeta `tomas` y Chromium disponible. Se recompone con `python video.py tomas Newen_Monturas_Espectrales_En_Movimiento.mp4`.
