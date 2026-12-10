# Newen — tanda de pulido jugable

## Método
Un encuentro a la vez: observar, cambiar una variable, jugar la escena en un tamaño de teléfono y comparar la misma versión con el mismo personaje. No tomar los FPS medios ni una captura bonita como prueba de que el combate responde bien. No mover la beta como parte de estas pruebas.

## 1. Lectura antes del golpe — piloto del Vitral Roto
El barrido y la explosión usan el aviso que ya entrega el combate. El aviso presenta la figura, el movimiento que debe hacer el jugador y una barra segmentada que se vacía hacia el impacto. El aviso no depende de distinguir colores ni de oír el sonido. Las marcas del suelo no se sustituyen. El parche no toca el daño, el reloj del combate, la cámara fija, la partida, ni el botín. No añade imágenes, fuentes ni audios al paquete. La prueba incluye una vista de 640×400, el descenso de la barra a los 200 ms, el cambio de figura y la retirada del aviso al vencer al jefe. Se conserva el guion de prueba que comprueba el sabueso, las fases y el botín.

## 2. Movimiento y respuesta — siguiente
Probar en Android físico el mismo recorrido durante 60 segundos: carrera corta, giro, ataque, esquiva e invocación. Registrar la mediana, el 95.º percentil y la proporción de cuadros por encima de 33,3 ms, con teléfono/resolución/ajustes anotados. Esta es una referencia para detectar tirones, no una promesa de 30 FPS. Separar tiempo hasta el primer cuadro visible del botón y tiempo hasta el impacto: dos métricas distintas (la anticipación del golpe puede permanecer). Comparar .368 y la siguiente candidata sin cambiar la escena. No usar los números del emulador como si fueran de un teléfono.

## 3. Hacer que cada jefe juegue distinto — después
Pilotear la compuerta del Aljibe: que el jugador pueda abrir una ruta segura, en vez de resolver otra pelea esperando una barra. Comprobar que se puede ganar sin abrirla, que es útil abrirla y que la recompensa no cambia ni se duplica. Solo después extender el estándar visual a Ciudadela y arenas. No extender aún a los nueve mapas de PvP sin una prueba local y una en red.

## Referencias estudiadas
- [Android Developers: Frame Rate](https://developer.android.com/games/optimize/framerate): medir la distribución de tiempos, no solo un promedio. No implica instalar una biblioteca nativa en WebView.
- [Game Accessibility Guidelines: no dependa solo del color](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/): repetir la información esencial con forma y texto.
