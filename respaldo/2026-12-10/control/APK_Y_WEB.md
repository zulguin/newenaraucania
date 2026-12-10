# Control de paquetes Newen

- .355 APK oficial: 543.025.800 bytes; 536.914.149 bytes comprimidos pertenecen a `assets/public/assets`, el árbol de recursos del clásico.
- .360 APK oficial: 78.647.264 bytes; 74.526.794 bytes comprimidos corresponden al juego dentro de `assets/public/modo-25d/index.html`. No distribuye el árbol clásico separado. La reducción no prueba que todo el contenido clásico exista en 2.5D.
- Se verificaron ambas firmas con Android Build Tools 35. La .360 mantiene el identificador y certificado de la .355, y tiene un versionCode superior. Esto no es una instalación en Android ni una migración de partidas.
- La APK .360 y el ZIP web .360 contienen exactamente el mismo HTML del juego tras resolver los 333 recursos separados del ZIP. SHA-256: `266e2e725364ed5c240048f000b6e3a5ee0ccb2daabb96f198e2fcbd0e6daf42`.
- El control rechazó una web con contenido distinto, incluso indicando la misma versión, y una actualización con versionCode repetido.

```sh
python verificar_apk_web.py candidato.apk web.zip --version <version> --previous anterior.apk
```

La prueba usa [apksigner](https://developer.android.com/tools/apksigner) y aapt2. Luego, en un Android de prueba con una partida ficticia, instalar la APK anterior, guardar y actualizar en el mismo dispositivo con `adb install -r`. Comprobar arranque, nivel, inventario, misiones y monturas después de reiniciar. No desinstalar ni limpiar datos. No hay APK .363 firmada ni prueba en Android para ese parche.
