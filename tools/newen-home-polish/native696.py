"""Homepage-only .696 release overlay; no browser runtime or save changes."""
from pathlib import Path
import sys

BASE="https://github.com/zulguin/newenaraucania/releases/download/"
OLDAPK=BASE+"v317.18.393/Newen-Araucania-317.18.393-beta-debug.apk"
APK=BASE+"v317.18.696/Newen-Araucania-317.18.696-beta-debug.apk"
OLDWIN="https://github.com/zulguin/newenaraucania/actions/runs/50532368949/artifacts/17326859263"
WIN=BASE+"v317.18.696/Newen-Araucania-317.18.696-Setup.exe"
RELEASE="https://github.com/zulguin/newenaraucania/releases/tag/v317.18.696"
OLDQAAPK=BASE+"newen-3d-0.6.3-android-qa/Newen_3D_0.6.3_QA_ARM64_NO_ACTUALIZABLE.apk"

def apply(site,html,strict=False):
    if OLDAPK not in html and OLDQAAPK not in html and APK not in html:
        if strict: raise ValueError("Expected approved download links absent")
        return html
    changed=html
    changes=[
        (OLDAPK,APK), (OLDQAAPK,APK), (OLDWIN,WIN),
        ('Descargar APK Android .393 · 75,5 MB','Descargar APK Android .696 · 493 MB'),
        ('Descargar APK Android · 76 MB','Descargar APK Android .696 · 493 MB'),
        ('Android oficial .393; la nueva APK y Windows .654 son pruebas, no actualizaciones oficiales.','Beta pública instalable .696 en Android y Windows. La vista web se ofrece por separado.'),
        ('La APK pública .393 sigue siendo el canal oficial, mientras se verifica .654.','Android y Windows .696 son la beta pública instalable.'),
        ('La APK pública .393 sigue siendo la versión oficial anterior, mientras se verifica el reemplazo .646.','Android y Windows .696 son la beta pública instalable.'),
        ('Android .646 sigue en verificación; la APK pública oficial .393 permanece disponible.','Android y Windows .696 son la beta pública instalable.'),
        ('Android · .393','Android · .696'),
        ('Última APK pública oficial. La candidata .654 aún requiere validación en móvil.','APK pública con la firma anterior. Actualización probada en emulador; rendimiento en móvil físico pendiente.'),
        ('Descargar APK oficial','Descargar APK .696 · 493 MB'),
        ('<span class="tag">Prueba técnica</span><h3>Windows</h3>','<span class="tag">Beta pública</span><h3>Windows · .696</h3>'),
        ('Compilaciones en evaluación; no constituyen una actualización oficial. Conserva tu partida.','Instalador público probado en Windows con actualización y guardado. Sin firma Authenticode; conserva tu partida.'),
        ('ZIP de prueba anterior','Descargar Windows .696 · 568 MB'),
        ('Windows de prueba · ZIP','Windows .696 · 568 MB'),
        ('El ZIP de Windows es una compilación de prueba anterior y puede pedir iniciar sesión en GitHub.','Windows: instala sobre la versión anterior. Las descargas son públicas y no requieren cuenta de GitHub.'),
    ]
    for old,new in changes: changed=changed.replace(old,new)
    if (site/'prueba693/web-version.json').is_file() and 'href="prueba693/"' in changed:
        changed=changed.replace('La beta web .654 está disponible como vista previa separada.','La beta web .693 está disponible como vista previa separada; la .420 sigue como respaldo web estable.')
        changed=changed.replace('<h3>Navegador · .654</h3>','<h3>Navegador · .693</h3>')
        changed=changed.replace('href="prueba654/">Jugar vista previa','href="prueba693/">Jugar vista previa')
    marker='<h3>Versiones anteriores y soporte</h3>'
    if marker in changed and RELEASE not in changed:
        changed=changed.replace(marker,'<p class="quiet"><a href="'+RELEASE+'">Notas y sumas SHA-256 de la beta .696 ↗</a></p>'+marker,1)
    if strict:
        assert changed!=html,"Homepage already changed or unsupported"
        assert APK in changed and WIN in changed
        assert OLDAPK not in changed and OLDQAAPK not in changed and OLDWIN not in changed
        assert 'Android · .696' in changed and 'Windows · .696' in changed
        assert 'href="prueba693/"' in changed and 'href="prueba654/"' in changed
        assert 'href="prueba-3d/jugar/index.html"' in changed
        assert 'newen-n-bc26223a.png' in changed and 'Victoria Interactive Game Studios' in changed
    return changed

if __name__=="__main__":
    site=Path(sys.argv[1]); home=site/'index.html'
    old=home.read_text(); new=apply(site,old,strict=True)
    home.write_text(new)
    assert apply(site,new)==new
    print("NEWEN696_NATIVE_DOWNLOAD_OVERLAY",len(old),len(new))
