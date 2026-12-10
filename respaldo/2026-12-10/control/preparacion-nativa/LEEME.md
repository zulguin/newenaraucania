# Newen: preparación privada Android y Windows
No contiene otro juego ni instaladores; no se publicó. 317.18.363 solo es el número de compilación del ensayo.

* Base nativa oficial: proyecto V316 de GitHub Releases, SHA-256 c9b827929f3bce9cc9a54782bc1e4769b2a1feb3a72b08ea1e4a918b5372bd2e.
* Juego de referencia: reconstruir hasta codigo/recuperacion-castillo (commit 53300ebe87b223614969e45b3754aaa4b827003e). HTML monolítico, 106541452 bytes, SHA-256 d9d8c39c03594c890bad3a8876cd7f5c7ec7d077e7166a192e8d19334cecd4f0, meta newen-build = prueba-privada-pachamama-sobre-317.18.362.
* Las herramientas oficiales de empaquetado y el ícono original están en tools/ del commit 45ed4b0163aa8709b885a7bbf78ce09f69f3ee83.

## Reproducir sin publicar
1. Android: tools/newen361/prepare_fixed_android.py --base BASE --output candidate-android --payload HTML --sha256 SHA --marker MARKER --version 317.18.363. En ese proyecto: npm install (Capacitor CLI/core/android 8.6.3 en el ensayo), npx cap add android, npx cap sync android, tools/newen361/apply-brand.py . android, tools/prepare_v317.py --android v317.18.363. Mantener el app ID y el origen existentes.
2. Windows: usar una copia de tools/newen361/stage-fixed.py con VERSION privada = 317.18.363. Argumentos: --base BASE --updater tools/newen_windows_updater.cjs --project candidate-windows --payload HTML --sha256 SHA --marker MARKER --manifest windows-staging.json. Aplicar tools/newen361/apply-brand.py candidate-windows windows; preservar identidad y nombre interno.
3. python verificar_preparacion.py HTML candidate-android candidate-windows 317.18.363. Luego node probar_arranque.cjs candidate-android/android/app/src/main/assets/public candidate-windows/web CHROMIUM MARKER. Ambos lanzadores se probaron en Chromium con red externa bloqueada. Esto no equivale a instalar en Android o Windows.
4. Android requiere Gradle 8.14.3, SDK 36 y Java 21. El APK distribuible se debe firmar en CI con el certificado ya publicado. No generar ni sustituir la firma; un ensayo local de assembleRelease, si se hace, es únicamente de compilación sin firma, nunca de distribución.

## Verificación de actualización pendiente
En un dispositivo/emulador desechable y por separado para .355 y .360: abrir la anterior y grabar un progreso ficticio, instalar la candidata firmada **sin desinstalar**, y comprobar que el perfil de .360 abre con el mismo progreso y que la recuperación clásica .355 no sobrescribe el original. Windows: instalar sobre .360, probar guardado y 2.5D fijo. Falta validar campaña, servidor y sincronización web/iPhone e Itch. No publicar el borrador obsoleto .361.
