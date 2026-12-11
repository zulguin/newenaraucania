# Forja y expediciones PvE · integración local Newen

Dos cadenas visibles desde Equipo → Forja y expediciones o hablando con Lucía/Nura tras entregar sus encargos. El botín original sigue en sus condiciones originales. La forja exige que el héroe posea el original, esté junto al NPC correspondiente y tenga dos fragmentos de su propia cadena. Convierte en una escritura el costo y derecho de mejora. No consume el original, no exige monedas ni anuncios y no modifica talentos o PvP.

- Odrán: conserva Cofre de Lucía y Daga de Salmuera. Revancha desde el muelle después de reclamar el cofre; no repite pago original de XP/oro. Cada victoria real da un fragmento. En revancha incorpora golpe de ancla anunciado y esquivable. La Daga II permite marcar el recorrido al portal.
- Aljibe: conserva los dos guardianes y la recompensa original de Nura/La Marca. Reentrar y derrotar a ambos otorga el fragmento tras la primera victoria. La Cimitarra II permite marcar a Safiya y la Ciudadela. No se abren ni cierran las rutas originales; se mantiene nivel 48 en la Ciudadela.
- Al elegir «Equipar mejora», se ve un filo distinto y suma un punto a enemigos comunes PvE elegibles, sin afectar jefes, actores de misión o PvP. La creación se guarda por héroe; elegir mostrar/equipar esta mejora aplica en esa sesión, sin sobreescribir la configuración anterior.

## QA de navegador
Partida sintética con la Francesa para poder volver a los mismos hitos; se usaron los eventos de daño, reclamo, entrada en revancha y botones del juego. Primera victoria no entrega fragmento, doble notificación no lo duplica, dos revanchas dan dos fragmentos, forjar los usa y conserva el equipo anterior, restauración de la Daga II al recargar, Aljibe verifica los dos guardianes y ambas revanchas. El núcleo tiene cinco pruebas unitarias: separación por héroe, persistencia, deduplicación, requisito de arma y fallos de escritura. No prueba un APK, multijugador ni partidas reales enlazadas a la nube. No publicar aún.

```sh
python3 aplicar.py base-371.html qa.html --qa
node test.cjs
NEWEN_WEB=/ruta/a/web-371 NEWEN_CHROME=/ruta/a/chromium node probar.cjs
python3 lamina.py
```

Omitir `--qa` en un candidato normal. [Fusión y notas de XP Hero](https://apps.apple.com/gb/app/xp-hero/id6740618570); inspiración, no copia de reglas o activos.
