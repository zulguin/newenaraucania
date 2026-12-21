set -eu
export PATH="$PWD/sdk/android-15:$PATH"
jar="$PWD/sdk/android-35/android.jar"
mkdir -p build-pinto/{assets,res/drawable-nodpi,classes,dex}
printf "*\n" > build-pinto/.gitignore
cp -r docs/pinto-y-cuento/{app,common.js,data.js,*.png,style.css,*.ttf,OFL.txt} build-pinto/assets/
cp docs/pinto-y-cuento/small.png build-pinto/res/drawable-nodpi/icon.png
aapt package -f -M pinto-android/AndroidManifest.xml -I "$jar" -S build-pinto/res -A build-pinto/assets -F build-pinto/app.apk
java -jar sdk/ecj.jar -1.8 -proc:none -classpath "$jar" -d build-pinto/classes pinto-android/MainActivity.java
d8 --min-api 26 --lib "$jar" --output build-pinto/dex build-pinto/classes/cl/pintoycuento/juegos/*.class
(cd build-pinto/dex; aapt add ../app.apk classes.dex)
zipalign -f 4 build-pinto/app.apk build-pinto/aligned.apk
if ! test -f build-pinto/test.jks; then
 umask 077
 openssl rand -hex 24 > build-pinto/pw
 keytool -genkeypair -keystore build-pinto/test.jks -alias piloto -storepass:file build-pinto/pw -keypass:file build-pinto/pw -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=Pinto y Cuento Piloto'
fi
apksigner sign --ks build-pinto/test.jks --ks-pass file:build-pinto/pw --out docs/pinto-y-cuento/Pinto-y-Cuento.apk build-pinto/aligned.apk
apksigner verify --verbose docs/pinto-y-cuento/Pinto-y-Cuento.apk
aapt dump badging docs/pinto-y-cuento/Pinto-y-Cuento.apk | head
