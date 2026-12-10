"""Read only Newen's own artwork and game score; do not add assets to the game."""
import argparse,base64,hashlib,io,re
from pathlib import Path
from PIL import Image
p=argparse.ArgumentParser(description=__doc__)
p.add_argument("html",type=Path)
p.add_argument("original_icon_b64",type=Path)
a=p.parse_args()
out=Path(__file__).resolve().parent
b=a.html.read_bytes()
assert hashlib.sha256(b).hexdigest()=="ecd21908bfe3285a7321d28fab14c81fa46ff250db40689c80fbd669bf40f456","Candidata fuente distinta"
for k in ("sc_valle","sc_puerto","sc_volcan"):
 x=re.search(rb'"'+k.encode()+rb'":"data:image/webp;base64,([A-Za-z0-9+/=]+)"',b)
 with Image.open(io.BytesIO(base64.b64decode(x.group(1)))) as im:im.convert("RGB").save(out/(k+".png"))
audio=re.search(rb'\bcolonos_camino:"([A-Za-z0-9+/=]+)"',b)
(out/"colonos_camino.mp3").write_bytes(base64.b64decode(audio.group(1)))
(out/"logo.png").write_bytes(base64.b64decode(a.original_icon_b64.read_text()))
