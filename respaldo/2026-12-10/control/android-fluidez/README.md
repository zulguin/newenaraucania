# Newen · fluidez 2.5D en Android

Parche de prueba para el combate contra el Demonio del Vitral. El escenario ajusta su resolución interna en Android cuando aparecen cuadros lentos y vuelve a subirla cuando hay margen. El tamaño de los menús, el joystick, la esquiva, los avisos del jefe y la simulación no cambian. El parche no añade gráficos ni modifica el guardado.

| Prueba en Chromium con perfil Android (no teléfono) | Antes | Después |
| --- | ---: | ---: |
| Cacu, tiempo mediano por cuadro (60 medidas) | 100 ms | 33,3 ms |
| Inglesa, tiempo mediano por cuadro (60 medidas) | 100 ms | 50 ms |
| Daño de prueba / instante de impacto | 1 / mismo paso | 1 / mismo paso |

La primera comparación en WebView no terminó: el emulador se desconectó en la segunda variante. Este flujo usa un emulador limpio para cada variante con Android 14, idéntico perfil y geometría, y repite el combate con ambos personajes. Se guardan cuadros lentos, tamaño interno, ataque y esquiva. Una medición del emulador no sustituye la de un Android físico.

`armar.sh` reconstruye los HTML a partir del APK .368 y comprueba sus huellas antes de firmar **solamente** para el emulador. `fluidez.py` también reconoce la candidata privada con invocación del altar, sin mezclar esa mecánica en el A/B. Usa como entrada el HTML exacto, no el archivo publicado sin las capas privadas.

**Estado:** código en la rama de pruebas. No es una actualización instalable. No desinstalar .368 ni instalar los paquetes con firma de prueba encima de partidas existentes. Para un release Android hacen falta el instalador con la firma oficial, una prueba de actualización/guardado y una medición en teléfono real.
