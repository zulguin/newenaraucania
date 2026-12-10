# Actualizaciones acumulativas Newen 317.18

Para publicar 18.72: crear un borrador de release con etiqueta `v317.18.72`, adjuntar `Newen_1872_parche.zip` y publicar. No es necesario volver a adjuntar el juego completo. La compilación nativa y GitHub Pages reconstruyen el mismo juego desde el ZIP base fijado `v317.18.68 / Newen_Survival_1868.zip` y el parche. No se debe borrar ni reemplazar ese ZIP base.

Los siguientes parches de la serie 317.18 deben incluir **todos** los archivos nuevos o modificados respecto a 18.68, no solo los cambios respecto al parche anterior. Nombre: `Newen_1873_parche.zip` para `v317.18.73`, etc. Incluir `index.html` y `version.json` con la etiqueta exacta. El formato no borra archivos de la base: si una actualización requiere eliminaciones físicas, publicar un ZIP completo. Se sigue admitiendo la publicación de un ZIP completo, que tiene prioridad si se adjunta junto a un parche.

La validación de firma, identificador y versionCode de Android permanece obligatoria; un APK incompatible no se publica. Consultar Actions para comprobar cada resultado. Los parches no son APK ni instaladores: GitHub los usa para generar dichos archivos.

La compilación nativa también adjunta el ZIP completo reconstruido a la misma release, antes de compilar los instaladores. Así se puede descargar el juego completo directamente desde GitHub incluso si falla la descarga grande en ChatGPT. No sobrescribe archivos publicados.
