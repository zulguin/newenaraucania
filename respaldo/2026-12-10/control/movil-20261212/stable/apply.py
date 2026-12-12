#!/usr/bin/env python3
"""Composable patch for Newen's .373 mount gallery. Usage: apply.py source dest"""
import sys
from pathlib import Path
src,dst=map(Path,sys.argv[1:])
asset=Path(__file__).parent
s=src.read_text()
start='else if(c==="mounts"){f.append(kt("h2","skinHeading","Monturas"));'
end='X.append(Z)}f.append(X)}'
assert s.count(start)==1
a=s.index(start); b=s.index(end,a)+len(end)
assert 'Y.disabled=MA.active||MA.locked' in s[a:b]
s=s[:a]+'''else if(c==="mounts"){newenEstabloVisual(f,O.mounts,s,w)}'''+s[b:]
def once(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
# Scope observer ownership to this appearance dialog; remove it on tab changes and close.
once('function FQ({',(asset/'mount-picker.js').read_text()+'\nfunction FQ({')
endstyle=s.index('</style>')
s=s[:endstyle]+'\n'+(asset/'mount-picker.css').read_text()+'\n'+s[endstyle:]
dst.write_text(s)
