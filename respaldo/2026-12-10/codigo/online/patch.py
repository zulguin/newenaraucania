from pathlib import Path
P=Path(__file__).parent
def apply(source):
    file=(P/'room.js').read_text().replace('export function','function')
    ui=(P/'controls.js').read_text()
    source['world.js']+=(chr(10)+file+chr(10)+ui+chr(10)).encode()
def patch_html(data):
    needle=b'  <p id="practiceNote"'
    assert data.count(needle)==1
    return data.replace(needle,(P/'controls.html').read_bytes()+needle,1).replace(b'</head>',b'<style id="teamOnlineStyle">'+(P/'controls.css').read_bytes()+b'</style></head>',1)
