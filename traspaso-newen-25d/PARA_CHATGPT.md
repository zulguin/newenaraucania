# Newen Survival · Traspaso de trabajo 2.5D
Esta rama contiene el último candidato revisado de Newen para **continuar cambios**, no un lanzamiento. La versión pública sigue siendo v317.18.373. La web oficial, APK, Windows e Itch conservan su publicación anterior.
## Abrir y editar
Desde la raíz del repositorio, ejecuta:
```bash
bash traspaso-newen-25d/reconstruir.sh ./newen-web-de-trabajo
python3 -m http.server 8000 --bind 127.0.0.1 --directory ./newen-web-de-trabajo
```
Abre http://127.0.0.1:8000/ y edita `newen-web-de-trabajo/index.html`. Necesitas Bash, curl, unzip, zstd y sha256sum. El script descarga la web oficial .373 y verifica cada insumo y el HTML resultante; opcionalmente pásale el ZIP original como segundo argumento. No sobrescribe una carpeta existente y no necesita cuenta, claves ni guardados. El HTML resultante es la fuente ejecutable de esta revisión. `fuentes/` aporta extractos editables de lógica reciente como referencia; no se ejecutan por separado ni regeneran automáticamente todo el HTML.
## Incluye
- Jugabilidad 2.5D, selector y equipo, monturas, revisión de cámara del Elemental, Conejo y su madriguera/oleadas, Tenten/Kaikai, laguna y ataques del Elemental. En el Elemental queda el círculo en el piso, sin textos que indiquen cómo esquivar.
- Mochila de 20 espacios por página; rarezas; arte de botín; ficha con arma en mano versus seleccionada. «Equipar esta arma» exige una acción explícita y respeta clase, nivel y propiedad. No inventa cifras de daño; venta/despiece por lotes siguen como vista previa, sin ejecutar la economía.
- Viajera Estelar con Corsé Estelar aprobado, ataques y salto, audio arcade estéreo original, encuentro en Chile y Europa; tabla Estrella Errante como recompensa.
- Cuatro pasivas en **modo de ensayo** de Cacu (fuego, hielo, sangrado, veneno) en localhost con `?variantes-privadas=1`. No se conceden como botín ni se activan en PvP remoto.
## Verificación y pendientes
- El HTML coincide con el candidato probado en Chromium emulando móvil. Con partidas sintéticas se verificaron equipo, cambio y persistencia sin perder botín; se ganaron las peleas de la Viajera en ambos mapas y se probó su montura.
- La rama no incluye APK nuevo, firmas, guardados del usuario, ni la foto de referencia. No hay verificación física Android/Windows ni en red de esta revisión.
- Mantener esta revisión 2.5D y los sprites nuevos. Trabajar en la rama sin fusionar a `main`, cambiar la web pública, ni disparar releases hasta tener aprobación de Erik.
