from pathlib import Path
import sys
src,out=map(Path,sys.argv[1:])
s=src.read_bytes().decode()
def one(a,b):
 global s
 assert s.count(a)==1,(a[:90],s.count(a))
 s=s.replace(a,b,1)
one('newen-prueba-peso-golpe','newen-prueba-fx-claros')
one('function sg(t,A){let e=new Map','''function veloSobreManos(V){
 if(eA||it||_i||Qt||!Mt?.move||Mt.impact||V.stage==="hit"||
    !["hex","smoke"].includes(V.tag))return 1;
 const s=V.s,w=s.position,k=ut.matrixWorld.elements;
 const x=w.x-W.x,y=w.y-W.y-1.31,z=w.z-W.z;
 const right=Math.abs(x*k[0]+y*k[1]+z*k[2]-(Mt.castFace||1)*.16);
 const up=Math.abs(x*k[4]+y*k[5]+z*k[6]);
 const edge=Math.max(right/(Math.abs(s.scale.x)*.45+.27),up/(s.scale.y*.44+.33));
 return .24+.76*be.smoothstep(edge,.28,1);
}
function sg(t,A){let claridad={reduced:0,min:1,hitFrames:0};let e=new Map''')
one(',w.material.opacity=V.alpha*X*(V.tag==="muzzle"||V.tag==="flash"?1-K*.21:1)}U=Math.max(U,k);',''';const focus=veloSobreManos(V);
 if(focus<.999){claridad.reduced++;claridad.min=Math.min(claridad.min,focus);}
 if(F&&(V.tag==="hex"||V.tag==="smoke"))claridad.hitFrames++;
 w.material.opacity=V.alpha*X*(V.tag==="muzzle"||V.tag==="flash"?1-K*.21:1)*focus}U=Math.max(U,k);''')
one('state:()=>({active:k,played:Q,last:B,max:U,capacity:i.length,tags:','state:()=>({active:k,played:Q,last:B,max:U,capacity:i.length,claridad:{...claridad},tags:')
one('function j(){for(let y of i)y.age=1/0,y.s.visible=!1;', 'function j(){claridad={reduced:0,min:1,hitFrames:0};for(let y of i)y.age=1/0,y.s.visible=!1;')
out.write_bytes(s.encode())
