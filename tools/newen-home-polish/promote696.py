"""Activate web .696 only when the exact candidate and browser QA receipt exist."""
from pathlib import Path
import json,re,hashlib
def apply(site,html):
    site=Path(site);p=site/'prueba696';m=p/'jugar/delta696.json';qa=p/'QA.md'
    if not (m.is_file() and qa.is_file()):return html
    a=json.loads(m.read_text())
    if a.get('target_sha256')!='1249c1a7863026f64adef8787fa6f83f763f443a57683fab2fe6aa8e2813e918' or 'WEB696_BROWSER_QA_ALL_PASS' not in qa.read_text():return html
    if 'href="prueba696/"' in html:return html
    assert 'href="prueba693/"' in html and 'href="prueba654/"' in html
    changed=html
    changed=changed.replace('<a class="btn primary" href="prueba693/">Probar beta .693 ↗</a>','<a class="btn primary" href="prueba696/">Jugar beta .696 ↗</a>',1)
    changed=changed.replace('<a class="btn primary" href="prueba693/">Probar .693 gratis ↗</a>','<a class="btn primary" href="prueba696/">Jugar .696 gratis ↗</a><a class="btn" href="prueba693/">Web anterior .693 ↗</a>',1)
    changed=changed.replace('href="prueba654/">Probar la beta .654 ↗','href="prueba696/">Jugar la beta .696 ↗',1)
    changed=changed.replace('<strong>Vista previa .654:</strong> nueva cinemática y mejoras acumuladas. Se recomienda Wi-Fi.','<strong>Beta web .696:</strong> modelos, inventarios, rutas, selector y cargas integrados de la misma revisión que Android y Windows. Se recomienda Wi-Fi.')
    changed=changed.replace('<strong>Vista previa web .693:</strong> inventario, equipo modular, monturas y mapas actualizados. Se recomienda Wi-Fi.','<strong>Beta web .696:</strong> modelos, inventarios, rutas, selector y cargas integrados de la misma revisión que Android y Windows. Se recomienda Wi-Fi.')
    changed=changed.replace('Beta pública instalable .696 en Android y Windows; vista previa de navegador .693 por separado.','Beta pública .696 en Android, Windows y navegador.')
    changed=changed.replace('La beta web .693 está disponible como vista previa separada; la .420 sigue como respaldo web estable.','La beta web .696 está publicada, con prueba real de arranque y guardado de versiones .693 y .420 en Chromium. Las versiones anteriores siguen como respaldo web.')
    changed=changed.replace('<h3>Navegador · .693</h3>','<h3>Navegador · .696</h3>')
    changed=changed.replace('href="prueba693/">Jugar vista previa','href="prueba696/">Jugar beta web .696')
    changed=changed.replace('Prueba la última candidata sin sustituir la versión estable. Carga inicial recomendada por Wi-Fi.','Beta .696 comprobada en navegador. Conserva una copia de tu partida antes de actualizar. Primera carga por Wi-Fi recomendada.')
    if not 'href="prueba696/"' in changed:
        raise ValueError('Unexpected homepage template: no new play link')
    assert all('href="'+x+'"' in changed for x in ['prueba696/','prueba693/','prueba654/','prueba-3d/jugar/index.html'])
    assert 'Newen-Araucania-317.18.696-beta-debug.apk' in changed and 'Newen-Araucania-317.18.696-Setup.exe' in changed
    # Route the ordinary Play alias to .696 but leave each archived build path untouched.
    for dir in ('jugar','juego'):
        dest=site/dir/'index.html';dest.parent.mkdir(exist_ok=True)
        dest.write_text('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=../prueba696/"><title>Newen Survival · Jugar .696</title><p><a href="../prueba696/">Abrir beta web .696</a></p></html>\n')
    return changed
