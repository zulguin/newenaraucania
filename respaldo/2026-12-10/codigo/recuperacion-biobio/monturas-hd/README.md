# Monturas HD del Umbral

Arte original generado para Newen. Puma gigante de pelaje gris con caparazón tejido y lanza; corcel negro con crin abundante, placas violetas y corona sobre tela azul. Reemplaza solo las monturas de recompensa del Biobío. Una textura WebP por criatura (154.848 bytes en conjunto); el motor conserva animación por deformación, asiento propio, giro y ataques. No es un atlas con poses dibujadas independientes. No se alteraron premios ni estadísticas.

Base con equipo del Biobío `ffb93e1d829b026ca36e2b910e44bf9433b3d39705f5df725a11868a64da3233`:
`python integrar_monturas_hd.py <base.html> <monturas.html>`.
Luego `node qa-arte.cjs <monturas.html> <chromium> originarios` y `colonos`. Se probaron las dos rutas locales de nueve jefes, los 18 equipos, los dos premios, ambos asientos, giro y poderes. Se comprobaron capturas de las criaturas montadas.

`python empaquetar.py <monturas.html> <zip oficial .360> <previa web.zip>`. ZIP privado validado de 74.881.656 bytes. Aún faltan la campaña completa, servidor y compilaciones de Android y Windows comprobadas. No se publica solo la web ni se reemplaza la beta.
