# Newen Survival · referencias y pruebas para el pulido de la beta

## Qué conviene traer a Newen

| Juego y fuente de los desarrolladores | Aplicación en Newen | Cómo comprobarla |
|---|---|---|
| [Octopath Traveler II (Square Enix/Acquire)](https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style): integrar iluminación y arte de personajes con el fondo. | Luz lateral, sombras de contacto y materiales diferenciados en la cámara fija actual. No copiar estética ni cambiar de motor. | La silueta debe seguir siendo legible a tamaño de juego, no solo al ampliar. A/B en la misma posición. |
| [Dead Cells (Thomas Vasseur, Motion Twin)](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-): reutilizar un rig para exportar sprites 2D. | Si más adelante se usa rig 3D, que sea para producir atlas fuera del juego. Ahora conservar pivotes, escala y encaje de armas. | Revisar frente, perfil y espalda al caminar, atacar y cambiar de equipo. |
| [League of Legends (Riot)](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/): los efectos deben informar y respetar la jerarquía del combate. | Recortar brillo decorativo antes que los avisos. Diferenciar dónde pega mediante forma y borde, además de color. | Arco, bastón y área enemiga se distinguen incluso con poco color y con varios jugadores. |
| [Hades (Supergiant)](https://www.supergiantgames.com/blog/hades-updates/): pulir respuesta y legibilidad de combate por iteraciones. | En el jefe que ya existe, separar preparación, impacto y recuperación. Respetar hitbox y confirmar golpe real; nada de vibrar toda la pantalla en grupo. | Es posible esquivar por lo que se ve, no por memoria. Si el ataque falla no se confirma como golpe. |
| [Albion Online (Sandbox Interactive)](https://albiononline.com/news/mobile-launch-june-9): adaptar a tacto manteniendo el mismo juego de escritorio. | Joystick y objetivos táctiles en Android; teclado/ratón en PC. No alterar daño ni reglas para un dispositivo. | Completar el mismo encuentro con ambos controles; comprobar legibilidad en navegador. |
| [WoW: Ojo de Azshara (Blizzard)](https://worldofwarcraft.blizzard.com/en-us/news/20237350/legion-dungeon-previews-eye-of-azshara-and-neltharions-lair): el ambiente cambia lo que el grupo debe decidir. | En una mazmorra existente, subir dificultad con una responsabilidad adicional o nueva posición, no solo con más vida. Dejar las ramas por clase para después. | El jugador solo puede responder al aviso; el grupo gana si se coordina. No agregar trama. |
| [Fortnite (Epic)](https://cdn2.unrealengine.com/reducing-fortnites-power-consumption-layout-v03-ffedbeb1adeb.pdf#page=4): ajustar resolución al presupuesto de fotogramas. | Conservar resolución adaptativa existente en Android. Si hay sobrecosto, reducir decoración antes que resolución, controles o avisos. | Medir tiempos de cuadros, resolución interna y temperatura, no solo promedio FPS. |
| [Mir 2 (caso de Android Developers)](https://developer.android.com/stories/games/swappy): cuidar regularidad del ritmo de cuadros en móvil. | Probar diez minutos en un Android real de gama media/baja; observar saltos y calentamiento. No asumir que una prueba Chromium equivale al APK. | Comparar percentiles de cuadros, no solo promedio: p95 de hasta 33,3 ms es una primera meta para 30 FPS estables y 16,7 ms para 60. Ajustar tras conocer la base. |

## Escenas para decidir si pasa la beta

1. Villa de la Corona: giro y caminata con cámara idéntica; revisar tejados, sombras, camino y sprite en pantalla chica.
2. Un jefe existente: comparar aviso/impacto/recuperación; comprobar que los destellos no tapen el área de peligro.
3. Arena 5v5: caso más exigente. Misma partida con bots para comparación repetible; se prueba la red aparte antes de anunciar PvP online.
4. Comparar candidato y base en el mismo Android físico, Windows y navegador. Grabar a resolución interna comparable, también luego de calentamiento. No mezclar los cambios que esté haciendo Erik ni publicar una variante sin pruebas.

**Alcance:** no implementar historia nueva ni talentos para esta fase. No confundir un aspecto similar a HDR con salida HDR nativa. No usar arte ni código de los juegos de referencia.

## La ventaja que sí podemos demostrar

[Yehuelu anuncia desarrollo en PC, navegador y Android](https://steamcommunity.com/app/5060470/). No dar por hecho que es exclusivo de PC ni confundir anunciada con publicada. En Newen, mostrar la misma versión de la beta disponible en Android, Windows y navegador, con capturas representativas de las tres y cifras comprobadas. No afirmar que comparten partida o que el PvP en red funciona sin prueba específica.
