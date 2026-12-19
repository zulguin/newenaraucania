# Puente de exportación propuesto: Newen clásico Android .378 → Newen 3D

No instala ni modifica nada. Se verificó el APK público exacto de Android .378
(SHA256 f18a772a57bbdfdc62a4184e9bcc67cbfa1a19383cbc9b423bf6005a50a941e2).
El HTML del APK SHA256 es 5cfa6343c875b04bfae7eaf3c609e383444d5621035b841a0be68f1cb288b3ab.
`fixture-game-generated.json` se generó al abrir esos assets en Chromium con
un perfil vacío, elegir Cacu y entrar normalmente como «Prueba migración»;
no se cambió localStorage por consola ni se leyó un equipo de jugador.
`fixture-portable.json` es la proyección del exportador. Ejecuta `node test.cjs`.

## Formato

Un archivo JSON de usuario tiene `format: "newen-classic-378-export-v1"`,
`source_version: "317.18.378"`, `entries` como arreglo. Cada uso del botón
exporta una sola partida seleccionada y confirmada con: `hero` (ID existente),
`level`, `xp_in_level`, `nickname`, `coins`, `tonics`, `items` (cada
elemento con `id,label,kind`), `titles`, y los campos opcionales
`equipped_skin` y `equipped_title` cuando constan. No se incluyen
registros en línea, credenciales, preferencias generales, archivos crudos,
marcadores de arena, posiciones aproximadas ni otros datos privados.

Fuente de cada campo: nativo `newen25d-entry-v1` para hero/nickname y
`newen-25d-rutas-eventos-20261208-v1` para level/xp, wallet y loot.  
`newen25d-skin-appearance-v1.cosmetics.armor` o atuendo pirata válido;
`newen25d-inventory-title-v1/<hero>` únicamente si consta entre los títulos.
Un guardado nativo comparte progresión; no se duplica por clase ni se admite
un héroe que contradice el arma inicial vinculada. Para un nativo viejo sin
arma vinculada, la interfaz advierte que la progresión es compartida y pide
confirmar el único héroe actual. Un recuperado confirmado lee solo su propio
prefijo `newen-25d-recuperado-v1/<id>/datos/` y su base de identidad.
Si solo existe una partida anterior todavía no reincorporada al motor .378,
la opción de respaldo clásico ya existente mantiene ese original, pero este
exportador no convierte sus misiones ni su inventario crudo al esquema 3D.

No se encontró un último mapa/nodo general persistido. El punto del Atlas
visible, los registros de pesca, portales visitados y los caminos
completados no son la posición de la partida. No se genera `location`.

## Para integrar luego (no hecho en producción)

Adjuntar `exporter.js` al HTML del juego base antes del script del menú y
llamar a `Newen378PortableExport.installMenu(document,window.localStorage,
sendLocalFile)` después de que la entrada se haya montado. El callback
recibe nombre y JSON. En navegador se probó el fallback descarga Blob.
En Android no prometer que el Blob funcione: el APK .378 contiene solamente
el plugin Capacitor Browser. Implementar guardado exclusivamente al toque
del jugador con un puente Android Storage Access Framework
`ACTION_CREATE_DOCUMENT` (tipo `application/json`, título sugerido
`Newen-378-<hero>.json`) o el componente oficial apropiado; no solicitar
acceso amplio a archivos ni subir copias. Probar cancelar sin efectos,
elegir Descargas y abrir la copia en 3D. Revisar compatibilidad
del puente antes de distribuir.

No se puede incorporar al APK ya instalado mediante un enlace: la nueva
beta clásica se debe reconstruir con la misma app ID, origen WebView y
certificado, subir su `versionCode` y verificar sobreinstalación conservando
partida. Ya existe un workflow .378 firmado para su propia familia;
no usar esa misma APK ni su sandbox para 3D, que es una aplicación distinta.
