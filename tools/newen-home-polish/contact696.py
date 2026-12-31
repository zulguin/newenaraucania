"""Prominent, public studio contact and accurate channel labels; homepage only."""
from pathlib import Path
from html.parser import HTMLParser
import json,re
def apply(site,html):
    site=Path(site)
    if 'id="newen-contact-vigs"' in html:return html
    if 'Victoria Interactive Game Studios' not in html or 'href="mailto:zulguin@gmail.com"' not in html or 'id="nv-contacto"' not in html:return html
    if 'href="#nv-contacto">Contacto</a>' not in html.split('</header>')[0]:
        marker='<a href="#sugerencias">Sugerencias</a></nav>'
        assert marker in html
        html=html.replace(marker,'<a href="#sugerencias">Sugerencias</a><a href="#nv-contacto">Contacto</a></nav>',1)
    old='<div id="nv-contacto" class="actions"><a class="btn" href="mailto:zulguin@gmail.com">Correo de Erik Garcés ↗</a><a class="btn" href="mailto:zulguin@gmail.com?subject=Newen%20Survival%20-%20Alianzas%20y%20prensa">Alianzas y prensa ↗</a></div>'
    if html.count(old)!=1:return html
    card='<section id="nv-contacto" class="s-box" aria-labelledby="newen-contact-vigs" style="scroll-margin-top:92px;margin-top:24px;padding:20px"><p class="kicker">Contacto oficial · Estudio indie chileno</p><h2 id="newen-contact-vigs">Hablemos de Newen Survival</h2><p>VIGS — Victoria Interactive Game Studios · Chile</p><p class="quiet">Postulaciones, festivales, alianzas, prensa y consultas sobre la beta.</p><p><a href="mailto:zulguin@gmail.com" style="font-weight:700;overflow-wrap:anywhere">zulguin@gmail.com</a></p><div class="actions"><a class="btn primary" href="mailto:zulguin@gmail.com?subject=Newen%20Survival%20-%20Festivales%20y%20alianzas">Festivales y alianzas ↗</a><a class="btn" href="mailto:zulguin@gmail.com?subject=Newen%20Survival%20-%20Prensa">Prensa ↗</a><a class="btn" href="mailto:zulguin@gmail.com?subject=Newen%20Survival%20-%20Soporte%20beta">Soporte de la beta ↗</a><a class="btn" href="#descargas">Ir a descargas</a></div></section>'
    html=html.replace(old,card,1)
    previous='<p><strong>Beta web 3D .420:</strong> Nuevos conjuntos, forja de equipo, auras míticas, vestuario de NPC y princesa Victoria renovada. En beta: las estadísticas nuevas siguen en ajuste. Conserva tus partidas. Cuéntanos con qué personaje jugaste y qué cambiarías.</p>'
    html=html.replace(previous,'<p><strong>¿Probaste la beta?</strong> Cuéntanos qué versión usaste, tu dispositivo y con qué personaje jugaste. Conserva una copia de tu partida y evita compartir información personal.</p>',1)
    # Native links are already .696, and browser version is explicit regardless
    # of whether the .696 migration gate was able to finish.
    if 'href="prueba696/"' not in html and 'href="prueba693/"' in html:
        html=html.replace('<strong>Vista previa .654:</strong> nueva cinemática y mejoras acumuladas. Se recomienda Wi-Fi.','<strong>Vista previa web .693:</strong> inventario, equipo modular, monturas y mapas actualizados. Se recomienda Wi-Fi.',1)
        html=html.replace('Beta pública instalable .696 en Android y Windows. La vista web se ofrece por separado.','Beta pública instalable .696 en Android y Windows; vista previa de navegador .693 por separado.',1)
    marker='<h3>Versiones anteriores y soporte</h3>'
    if marker in html:
        html=html.replace(marker,'<p><a class="btn" href="#nv-contacto">Contacto oficial del estudio ↗</a></p>'+marker,1)
    assert all(x in html for x in ('id="newen-contact-vigs"','id="nv-contacto"','Victoria Interactive Game Studios','mailto:zulguin@gmail.com','href="#descargas"'))
    assert html.count('id="nv-contacto"')==1
    emails=re.findall(r'href="mailto:([^"?]+)',html)
    assert emails and set(emails)=={'zulguin@gmail.com'},emails
    return html
