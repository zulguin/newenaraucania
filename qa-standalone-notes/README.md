# Newen 3D 0.6.6 Beta aparte (preparación sin release)

- ID Android exclusivo: `cl.newen.survival.tresd.beta`, nombre visible **Newen 3D Beta**, versionName `0.6.6`, versionCode `606`.
- Fuente: árbol exacto del juego público .066, no la capa .064 de migración, ni ninguna APK .378/.381. Shell Capacitor limpio 8.7.1, sin plugins, la N dorada original de `tools/newen361/newen-icon.png.b64` en launcher normal, redondo y adaptativo.
- Aplicación separada por ID, sin shared UID, sin restauración/copia Android ni acceso a guardados clásicos, sin updater ni binario de otro juego. Instalar la beta no reemplaza ni actualiza .378, .381 o la muestra anterior .063. Empieza una partida nueva y separada. No tiene promesa de conservar esa partida entre diferentes firmas beta.
- Certificado beta fresco, independiente y guardado solamente hasta firmar este APK. El pipeline no usa ni publica la firma clásica ni la .063. Una compilación futura con otra firma **no** actualizaría esta beta de mismo ID. Antes de prometer actualizaciones beta, gestionar continuidad de una firma beta separada; nunca copiar la firma oficial.

## Estado y publicación futura

Los Actions actuales compilan y validan; su artefacto firmado es aislado, no un Release. Solo se considera después de validar identidad, firma, recursos, APK/bytes y arranque de la carga Web extraída. Este último no equivale a que el paquete se haya instalado en un teléfono Android; esa prueba se solicita a voluntarios en el canal separado.

Si se aprueba el Release público de beta, una única APK exacta verificada con nombre `Newen_3D_0.6.6_Beta_Android_INDEPENDIENTE.apk`, tag no numérico `newen-3d-0.6.6-beta-android`, prerelease, **no** Latest. Rechazar si la etiqueta ya existe con otro archivo. Publicar en nota grande que es beta separada y sin continuidad de guardado clásico; Android clásico y su aviso oficial siguen intactos. Tras publicar, descargar directamente por HTTPS, comparar longitud/SHA, confirmar que no cambió la versión estable o canal .378, y no tocar .381 ni la página principal. No hay publicación realizada por este documento.
