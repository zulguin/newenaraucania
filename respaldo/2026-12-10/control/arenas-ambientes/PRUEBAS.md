# Nueve arenas ambientadas · piloto interno Newen 317.18.371

Punto de partida: piloto de monumentos 9e90a959a16a69028e215dc887bc6be1aa1ff0e6. Se usan las mismas posiciones y radios de cobertura. Se sustituyen los cilindros huecos por sepulturas con escudos (Osario), basalto (Volcán), cajas reforzadas (Muelle), ruinas con coral (Bajo el Mar), piezas de forja, defensas con escudos (Bastión), hielo y altares (Santuario). La Fuente de la Guardiana no cambia. En el Osario hay tres esqueletos estilizados, escudos mellados y equipo roto; en el Bastión, más escudos y astillas. Estos detalles del suelo no bloquean.

Bajo el Mar: cáusticas, iluminación de profundidad, peces y burbujas reutilizan objetos de la arena. Santuario: luna visible en cámara jugable, altar y reflejos localizados; mismos avisos de rayo, daño y reglas. El candidato no se publicó, ni se instaló en Android. Se priorizó arte propio y materiales generados con las mallas existentes para no traer paquetes completos.

## Reproducción
Aplicar el parche anterior `arenas-con-monumentos/parche.py` sobre el HTML web de 317.18.371; sobre su salida aplicar `luna/parche.py`, `mar/parche.py` y `campo.py`, en ese orden. Omitir los argumentos QA en cualquier paquete normal. Para verificar en Chromium, añadir `--qa` a los tres primeros parches, llamar el HTML final `qa.html` y ejecutar `probar.cjs` y `capturar.cjs` desde esta carpeta con las variables `NEWEN_WEB`, `NEWEN_CHROME` y el paquete Playwright. Con `ffmpeg -framerate 10 -i tomas/%03d.jpg -c:v libx264 -pix_fmt yuv420p demo.mp4` se rehace el clip silencioso.

## Resultado
Pasaron los nueve arranques y cierres contra CPU, 1v1/3v3/5v5, conectividad de rutas, colisiones, aviso del rayo y daño neutral (100 a 89 en dos equipos). Sin errores de JS o WebGL. Verificado que el agua se animaba y la escena contenía hasta 6 peces y 11 burbujas. La base del modo con movimiento reducido se mantiene; no se deducen FPS ni compatibilidad en red de la prueba de navegador.

Fuentes consultadas (sin importar sus paquetes): [Graveyard Kit, Kenney, CC0](https://kenney.nl/assets/graveyard-kit), [ruinas modulares Quaternius, CC0](https://quaternius.com/packs/ultimatemodularruins.html), [cáusticas de Three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgpu_caustics.html). El efecto se adaptó al material y motor presentes, no se agregó un renderizador WebGPU.
