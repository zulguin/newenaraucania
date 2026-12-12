from pathlib import Path
import sys
src,dst=map(Path,sys.argv[1:3])
s=src.read_text(encoding='utf-8')
css=Path(__file__).with_name('mobile.css').read_text(encoding='utf-8')
assert 'id="newen-mobile-wardrobe-layout"' not in s and '<aside id="heroPanel" hidden role="dialog"' in s
i=s.index('</head>')
dst.write_text(s[:i]+'<style id="newen-mobile-wardrobe-layout">\n'+css+'\n</style>\n'+s[i:],encoding='utf-8')
