# Ensayo local restaurado: Umbral del Biobío

En el Mundo 4 existen dos desvíos al mismo Umbral. Cuatro oleadas y el comandante abren la entrada del bando ganador por una hora **solo en la sesión local**. Se probaron ambas rutas: primero se bloquea el portal equivocado, luego nueve jefes en orden con impacto de habilidad, cofres del botín, premio final y vuelta al vado correcto. Se equiparon y quitaron las 18 piezas desde el armario, con render diferenciado a pie y en pose montada. Se probó la restauración de un set tras cambiar de personaje. Puma/Corcel se pueden equipar y usar sus poderes; aquí conservan **arte provisional**, no el diseño final aprobado. El acceso compartido entre jugadores no está conectado.

Se recompone desde el HTML de aros de Viento `c76d8ec16b71f8cf00e23638a83941ac88f525a7a855a110cd8ddfe5bd01ecd8` sin duplicar los sprites:

1. `python reintegrar_biobio.py base.html umbral.html`
2. `python equipar_biobio.py umbral.html umbral-equipo.html`
3. `node qa-equipo.cjs umbral-equipo.html <chromium> originarios` y de nuevo con `colonos`.
4. `python empaquetar.py umbral-equipo.html <ZIP web .360> previa.zip`.

SHA-256 del HTML privado `ffb93e1d829b026ca36e2b910e44bf9433b3d39705f5df725a11868a64da3233`. ZIP conserva música, menús y aros de la misma base; 74.726.084 bytes. No se publica desde este respaldo.

Antes de salida: reemplazar arte provisional y cerrar campaña completa, vincular Vigilia, ranking y grupos al servidor, construir Windows y firmar Android con la identidad oficial, probar actualización real conservando guardados, y publicar web/Android/Windows juntos en GitHub e itch.io. El archivo para QA no habilita publicación automática y añade observadores únicamente en `?test`.
