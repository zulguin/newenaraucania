// 2D garment paths in local shoulder space. Never rescale the underlying body.
const NewenPliegues=(()=>{
 const live=!new URLSearchParams(location.search).has("silueta-anterior");
 function mix(a,b,k){
  const read=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
  return 'rgb('+read(a).map((v,i)=>Math.round(v+(read(b)[i]-v)*k)).join(',')+')';
 }
 function hem(c,p,x,y,h,clock){
  if(!p||!Number.isFinite(h)||h<=0)return false;
  const elegant=p.corte?.fit==="entallado", strong=p.corte?.fit==="fuerte";
  const [shade,main,edge]=p.colors;
  const kick=Math.sin(clock*4.2)*.017;
  const length=elegant?.73+(p.corte?.drop??.86)*.029:.66+p.pattern*.013;
  const layout=p.layout, fall=length+.02*Math.sin(clock*2.8);
  const offset=elegant?.045:.018;
  const width=elegant?.225+p.pattern*.009:strong?.30+p.pattern*.012:.27;
  c.save(); c.translate(x,y);c.scale(h,h);c.lineJoin="round";c.lineCap="round";
  function drape(sign,size,dip,wide=0){
   c.save();c.scale(sign*size,size);
   const w=width+wide, upper=elegant?.085:.152, mid=elegant?.098:.217,d=fall+dip;
   const a=new Path2D();a.moveTo(-.009,.003);
   a.bezierCurveTo(upper*.59,-.037,upper,-.012,upper+.044,.074);
   a.bezierCurveTo(upper+.063,.142,mid,.255,mid+.027,.37);
   a.bezierCurveTo(w*.91,.46,w+.037+kick,d-.073,w+kick,d-.041);
   a.bezierCurveTo(w*.79,d-.057,w*.48,d+.042,.096+offset+kick,d-.014);
   a.bezierCurveTo(.061+offset+kick,d-.061,.046,.39,.055,.302);
   a.bezierCurveTo(.077,.18,.013,.08,-.009,.003);
   const tint=c.createLinearGradient(.0,.02,w+.06,.08);
   tint.addColorStop(0,mix(shade,"#10232a",.55));
   tint.addColorStop(.26,shade);tint.addColorStop(.56,main);
   tint.addColorStop(.79,mix(main,edge,.24));tint.addColorStop(1,shade);
   c.fillStyle=tint;c.fill(a);c.strokeStyle=mix(shade,"#071519",.48);c.lineWidth=.013;c.stroke(a);c.clip(a);
   const shadow=c.createLinearGradient(0,0,0,d+.06);
   shadow.addColorStop(0,'rgba(8,17,22,.30)');shadow.addColorStop(.25,'rgba(8,17,22,0)');shadow.addColorStop(1,'rgba(8,17,22,.28)');
   c.fillStyle=shadow;c.fillRect(0,-.02,w+.10,d+.10);
   const count=elegant?4:5,inherited=c.globalAlpha;
   for(let j=0;j<count;j++){
    const s=(j+1)/(count+1),u=upper*.98*s,v=w*.96*s+.053;
    const grad=c.createLinearGradient(u,0,v,d);
    grad.addColorStop(0,'rgba(4,14,20,0)');grad.addColorStop(.60,'rgba(4,14,20,.25)');grad.addColorStop(1,'rgba(4,14,20,.12)');
    c.strokeStyle=grad;c.lineWidth=.018+s*.012;c.beginPath();c.moveTo(u,.03);
    c.bezierCurveTo(u+.025,.214,mid*.70*s+.031,.40,v+kick,d);c.stroke();
    c.strokeStyle=mix(main,edge,.50);c.globalAlpha=inherited*(.34+p.g*.044);c.lineWidth=.006+s*.003;
    c.beginPath();c.moveTo(u+.010,.091);c.bezierCurveTo(u+.036,.269,mid*.70*s+.046,.43,v+.015+kick,d-.047);c.stroke();c.globalAlpha=inherited;
   }
   c.strokeStyle=mix(main,edge,.62);c.lineWidth=.009+p.g*.0010;
   c.beginPath();c.moveTo(.044,d-.041);c.bezierCurveTo(w*.44,d-.076,w*.72,d-.095,w+kick,d-.08);c.stroke();
   if(p.g>=3){c.globalAlpha=inherited*.50;c.lineWidth=.004;c.beginPath();c.moveTo(.043,d-.054);c.bezierCurveTo(w*.44,d-.091,w*.72,d-.108,w+kick,d-.094);c.stroke();c.globalAlpha=inherited;}
   c.restore();
  }
  if(layout===0){drape(-1,.98,.005,.012);drape(1,.70,-.04,-.014);}
  else if(layout===1){drape(-1,1,-.014,0);drape(1,.92,.028,-.015);}
  else{drape(-1,1.02,.023,.037);drape(1,.87,-.025,.028);}
  // Only tiny shoulder fasteners, not plates that can stay fixed while the arm moves.
  c.fillStyle=mix(main,edge,.50);c.globalAlpha*=.84;
  c.beginPath();c.ellipse(-.047,.045,.024,.015,-.27,0,Math.PI*2);c.ellipse(.033,.035,.025,.013,.31,0,Math.PI*2);c.fill();
  c.restore();return true;
 }
 function facet(profile,x,y,arm,grade){
  if(!live||!arm||!profile)return 0;
  const ax=Math.abs(x-.5);
  const lim=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
  const l=(u,v,width)=>1-lim(width,width+.016,Math.abs(u-v));
  const collar=lim(.245,.31,y)*(1-lim(.42,.49,y));
  const stomach=lim(.365,.415,y)*(1-lim(.60,.67,y));
  const stripe=profile.grain;
  let value=0;
  if(profile.fit==="fuerte"){
   const level=.316+ax*.35;
   const pauldron=lim(.125,.206,ax)*(1-lim(.33,.43,ax))*collar;
   const upper=l(y,level,.011),lower=l(y,level+.030,.015);
   value=pauldron*(upper*(16+grade*1.2)-lower*(12+grade*.7));
   const mid=.448+Math.cos((ax+stripe*.022)*15)*.013;
   value+=stomach*(1-lim(.10,.27,ax))*(l(y,mid,.008)*(10+grade*.5)-l(y,mid+.023,.012)*9);
  }else{
   // Curved seam toward the waist; no changes to body, skin coverage or armour alpha.
   const width=.118+.45*(y-.505)**2+.018*Math.cos((y-.43)*13.2);
   const torso=stomach*(1-lim(.29,.37,ax));
   value=torso*((l(ax,width,.010)*(11+grade*.64))-l(ax,width+.026,.012)*7);
   const waist=.525+Math.sin((x-.49)*3.1)*.023;
   value+=torso*(1-lim(.14,.23,ax))*(8*l(y,waist,.005)-5*l(y,waist+.023,.01));
  }
  return value;
 }
 return Object.freeze({live,hem,facet});
})();
