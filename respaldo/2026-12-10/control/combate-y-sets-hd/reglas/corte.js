const NewenCorteVestuario=(()=>{
 const perfiles={
  m:["cinturón de trama y cuero oscuro",.09,.87,0], k:["cuero cosido y remates de asta",.08,.82,1],
  s:["cobre mate y bandas tejidas",.04,.82,2], n:["cuero y abrigo de bordes claros",.08,.96,3],
  b:["paño violeta y cierres de plata",.06,.94,4], c:["cuero salino y costuras de ribera",.07,.89,5],
  spanish:["cuero burdeos y hebillas de latón",.08,.89,2], english:["acero pavonado y lana",.10,.80,3],
  french:["acero azulado y cenefas claras",.06,.91,4], dutch:["cuero oscuro y placas de latón",.075,.86,0],
  italian:["paño verde y guarnición trabajada",.06,.82,1],
 };
 function calc(id){
  const [family,sex]=id.split('_'), p=perfiles[family];
  return p?{family,fit:sex==="f"?"entallado":"fuerte",detalle:p[0],shoulder:p[1],drop:p[2],grain:p[3]}:null;
 }
 const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
 function relief(profile,xx,yy,arm,grade){
  if(!profile)return 0;
  const x=Math.abs(xx-.5),harm=profile.grain;
  if(!arm){
   const groove=Math.cos(xx*(34+harm*3)+yy*(22+harm*3))*Math.sin(yy*74+harm*.9);
   return Math.max(0,groove-.75)*(6+grade*.9);
  }
  if(profile.fit==="fuerte"){
   const top=sm(.23,.34,yy)*(1-sm(.44,.57,yy));
   const plate=sm(.11,.29,x)*top*(.46+.54*Math.cos(xx*27+harm)**2);
   const ring=1-sm(.014,.047,Math.abs(yy-(.37+.058*Math.sin(xx*8+harm))));
   return plate*(8+grade)+ring*top*(3+grade*.6);
  }
  const waist=sm(.31,.43,yy)*(1-sm(.66,.78,yy));
  const seam=1-sm(.010,.032,Math.abs(x-(.112+.074*Math.cos(yy*8+harm*.15))));
  const embroidery=Math.max(0,Math.cos(yy*82-xx*51+harm)*Math.cos(xx*55)-.61)*(.5+grade*.1);
  return waist*(seam*(9+grade*.82)+embroidery*10);
 }
 return Object.freeze({calc,relief});
})();
