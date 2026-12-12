"""Apply after motion/mount patches: python3 apply_multitouch.py INPUT OUTPUT."""
from pathlib import Path
import sys

src, dst = map(Path, sys.argv[1:])
html = src.read_text()
anchor = 'q("mountPower").onclick=tp;addEventListener("keydown"'
assert html.count(anchor) == 1, "Multitouch anchor not unique"
fix = '''q("mountPower").onclick=tp;
// Mobile browsers only synthesize a tap/click for the primary touch pointer.
// Preserve normal click/keyboard behavior; let a separate thumb cast on release.
for(const [id,cast] of [["attack",()=>Mo(0)],["power2",()=>Mo(1)],["power3",()=>Mo(2)],["mountPower",tp]]){
 const btn=q(id),held=new Set();let handled=null;
 btn.style.touchAction="none";
 btn.addEventListener("pointerdown",ev=>{
   if(ev.pointerType==="touch"&&!ev.isPrimary&&ev.button===0&&!btn.disabled)held.add(ev.pointerId);
 });
 btn.addEventListener("pointercancel",ev=>held.delete(ev.pointerId));
 btn.addEventListener("lostpointercapture",ev=>held.delete(ev.pointerId));
 btn.addEventListener("pointerup",ev=>{
   if(!held.delete(ev.pointerId)||btn.disabled||
      !btn.contains(document.elementFromPoint(ev.clientX,ev.clientY)))return;
   handled={id:ev.pointerId,t:performance.now()};
   cast();
 });
 btn.addEventListener("click",ev=>{
   if(handled&&ev.pointerType==="touch"&&ev.pointerId===handled.id&&performance.now()-handled.t<500){
     handled=null;ev.stopImmediatePropagation();
   }
 },true);
}
addEventListener("keydown"'''
dst.write_text(html.replace(anchor, fix))
