# Avisos Android de Newen: preparación aislada, sin publicar

Este directorio está separado de las compilaciones y pipelines. No cambia la APK privada para el segundo teléfono (`317.18.380`) ni activa el aviso de las instalaciones .378. No agrega permisos, plataformas, archivos de guardado ni recursos remotos ejecutables.

## Comportamiento

- Solo arranca bajo `https://localhost` con Capacitor Android nativo; nunca en Pages, Windows, iOS ni en un documento HTTP.
- Consulta aplazada y no bloqueante al feed oficial de GitHub. Sin consulta cuando el WebView está oculto, fuera de línea o el juego todavía no montó el documento. Hay límite de frecuencia y aborto a los 6,5 s.
- Ordena por `versionCode = mayor×1.000.000 + menor×1.000 + parche`; exige formato numérico canónico y versión estrictamente mayor. Excluye borradores y prereleases. Verifica nombre, estado `uploaded` y URL HTTPS canónica exactos.
- Muestra una tarjeta en español con opción de omitirla durante esa sesión. El toque abre el navegador/plugin existente y, después de la descarga, Android pide confirmar la instalación de la manera habitual. No descarga ni instala en silencio. No se consulta o escribe almacenamiento local, credenciales o guardados.

## Pruebas

Desde este directorio: `node --check nuevo-aviso-android.js` y `node --test notice.test.cjs`. Las siete pruebas no llaman a GitHub ni usan un equipo Android. Cubren filtrado de URL exacta, estable vs borrador/prerelease, epoch y antigüedad, tap simulado válido/no válido, no-web/no-iOS/origen incorrecto, estado oculto, reconexión, error de tráfico, JSON inválido, límite de cuerpo y timeout.

Para ejecutar únicamente en una **copia Android de producción aprobada** preparada por el pipeline anterior, antes de `npx cap sync android`:

```sh
python3 qa-notice-production/stage_notice.py stage /ruta/al/proyecto \
  --production-opt-in --version-name 317.18.381 --version-code 317018381
```

Ese número es un ejemplo y no reserva ningún tag. Hay que volver a verificar que sea superior al instalado y que el asset/código elegido aún no existan. El staging se niega a alterar una copia con otro aviso y a aceptar una versión que no coincide con el epoch. No hay una llamada a este staging en la compilación privada anterior, y el controlador anterior sigue rechazando que la privada contenga un updater.

Después del nuevo build, ejecute:

```sh
python3 qa-notice-production/stage_notice.py verify /ruta/a/Newen.apk \
  --aapt /ruta/al/aapt --version-name 317.18.381 --version-code 317018381
```

La verificación exige que el nombre/epoch Android compilado y los bytes del aviso coincidan. No sustituye la firma, el cotejo de permisos/configuración, la N dorada original, las pruebas de actualización por encima ni la prueba en un teléfono real.

## Publicación y contingencia (no ejecutadas)

1. **No activar la notificación global antes de confirmación física.** La prueba actual debe ser .378 → 3D privado en el equipo de respaldo con partidas ficticias: conservar datos, verificar el perfil correcto y cerrar/reabrir. Probar el nuevo aviso en una compilación no pública con respuesta de feed simulada, tanto en línea como desconectado. Obtener la aprobación de publicación para el binario exacto ya firmado.
2. El APK público posterior debe compartir paquete y firma oficial de la .378, usar un `versionCode` mayor que la .378 y que la privada 317018380, y seguir la huella de fuente aprobada. El aviso que **ya viene dentro de .378** descubre en `/releases` un tag público y no borrador `v317.18.381` con un asset `Newen-Araucania-317.18.381-beta-debug.apk`, en la URL oficial esperada. Ese aviso histórico también puede aceptar prerreleases, así que **no usar una prerelease pública con ese asset para una prueba**. Un link aislado en la página web no dispara el aviso histórico.
3. Si el binario no está disponible o hay un incidente, detener primero la promoción y los enlaces públicos que distribuyen esa versión. No afirmar que una retirada detiene toda descarga ya iniciada, caché o aviso en pantalla. No bajar el versionCode ni pedir desinstalación. La recuperación es una actualización posterior con **mismo paquete y firma**, epoch superior y datos clásicos y 3D preservados. Preparar/testear un rollback restaurador antes de la salida; volver a mostrar el clásico no convierte hacia atrás el progreso 3D. Publicar un rollback, cambiar feed o retirar la .378 son decisiones aparte.
