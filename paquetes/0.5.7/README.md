# Newen Survival 3D 0.5.7 — candidata de prueba

Esta rama contiene los ZIP íntegros en partes, separados de la beta pública .378. Incluye las skins Cuervo y Vendaval aprobadas, el guardado por héroe y las correcciones de 0.5.5. No contiene APK y no sustituye la app Android.

Con la rama descargada en un computador, desde `paquetes/0.5.7/`:

```sh
cat web.zip.part* > Newen_3D_0.5.7_Web_Itch.zip
cat godot.zip.part* > Newen_3D_0.5.7_Godot.zip
sha256sum -c SHA256SUMS.txt
```

Para navegador, extraer Web y servir por HTTP estático. Para Godot, abrir `game/project.godot` con Godot 4.8. El ZIP Web tiene `index.html` en su raíz, listo para un canal de prueba de itch.io; no sustituye el contenido público hasta que se indique por separado.
