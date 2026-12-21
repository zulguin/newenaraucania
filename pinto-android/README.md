# Pinto y Cuento · Piloto Android

La biblioteca en docs/pinto-y-cuento/ permite que las familias impriman los ocho libros. La aplicación comparte los ejercicios de esos libros y se sirve desde app/. El APK integra los recursos de los juegos sin pedir acceso a Internet. Abre la biblioteca en un navegador externo.

## Comprobación

Se buscó que los niños pudieran participar sin leer ni registrar una cuenta. Se recorrieron 93 pantallas en Chromium con ventana táctil de 390 × 844. Se verificó la identificación del gato, relleno, deshacer y persistencia al recargar sin conexión. Firma de prueba v2 y v3 verificada con apksigner. Pendientes de prueba física en Android y revisión fonoaudiológica. Los juegos usan la voz del sistema. Los PDF necesitan conexión para la primera descarga.

## Compilación de prueba

Desde la raíz, en una copia limpia de Linux con Java 21, coloca Android Platform 35 en sdk/android-35, Build Tools 35.0.0 en sdk/android-15 y Eclipse ECJ 3.38.0 en sdk/ecj.jar. Ejecuta bash pinto-android/compilar.sh. Para probar en web, sirve docs con un servidor HTTP local. Actualiza la versión de caché en sw.js al cambiar los recursos.

El script genera una identidad local para pruebas. No publiques el almacén de claves ni su contraseña. Una firma nueva exige desinstalar el piloto anterior, con pérdida de sus datos locales. Para distribución estable usa la firma permanente de la organización y aumenta versionCode.
