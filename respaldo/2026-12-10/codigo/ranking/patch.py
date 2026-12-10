"""Integrate an independent read-only ranking view. No extra runtime dependency."""
from pathlib import Path
HERE=Path(__file__).resolve().parent

def apply(source):
    js=(HERE/'board.js').read_bytes()
    if b'installNewenDailyRanking' in source['world.js']:
        raise ValueError('Ranking already integrated')
    source['world.js']+=b'\n'+js
    return source

def apply_html(html):
    def ins(old,new):
        nonlocal html
        assert html.count(old)==1,old
        html=html.replace(old,new,1)
    entry=b'<p id="entryStatus" aria-live="polite"></p>'
    maps=b'<aside id="maps" hidden><h2>Elige una regi\xc3\xb3n</h2>'
    ins(entry,b'<button id="newenDailyEntry" type="button">Ranking mundial</button>\n'+entry)
    ins(maps,maps+b'<button id="newenDailyMaps" type="button">Ranking mundial</button>')
    ins(b'</head>',b'<style id="dailyBoardCss">'+(HERE/'board.css').read_bytes()+b'</style></head>')
    ins(b'<section id="practiceHud"',(HERE/'board.html').read_bytes()+b'\n<section id="practiceHud"')
    return html
