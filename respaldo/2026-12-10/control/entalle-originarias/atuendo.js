/* Traje de fantasía para Originarias adultas, no altera la anatomía ni la máscara de ropa. */
const NewenOriginarias=(()=>{
 const adultas=new Set(["m_f","k_f","s_f","n_f","b_f","c_f"]);
 const familias={
  m:{corte:"cruce de trama",waist:.558,bias:.026},
  k:{corte:"ribete al sesgo",waist:.515,bias:.032},
  s:{corte:"drapeado en cobre",waist:.566,bias:.037},
  n:{corte:"costura curva",waist:.528,bias:.024},
  b:{corte:"cruce asimétrico",waist:.534,bias:.040},
  c:{corte:"ceñido de ribera",waist:.511,bias:.029}
 };
 const enabled=!new URLSearchParams(location.search).has("originarias-anterior");
 const get=id=>enabled&&adultas.has(id)?familias[id.split("_")[0]]:null;
 function clothRelief(f,x,y,g){
  if(!f)return 0;
  const edge=(a,b,v)=>{const n=Math.max(0,Math.min(1,(v-a)/(b-a)));return n*n*(3-2*n);};
  const line=(v,m,w)=>1-edge(w,w+.014,Math.abs(v-m));
  const side=Math.abs(x-.508),v=y-f.waist;
  const zone=edge(.31,.384,y)*(1-edge(.661,.743,y))*(1-edge(.25,.36,side));
  const hourglass=.095+Math.min(.10,v*v*2.60)+f.bias*(x>.508?1:.2);
  const satin=line(side,hourglass,.013)*(16+g*.7)-line(side,hourglass+.028,.012)*(13+g*.5);
  const v2=f.waist+(x-.52)*.136+Math.sin((x-.49)*4.7)*.013;
  const diagonal=line(y,v2,.008)*(12+g*.69)-line(y,v2+.019,.012)*9;
  const fold= Math.sin((y+side*.29)*28.5)*2.2;
  return zone*(.85*satin+.60*diagonal+fold);
 }
 function sideCloth(c,p,d,wiggle){
  const [dark,main,edge]=p.colors;
  const cut=new Path2D();
  cut.moveTo(-.029,.32);
  cut.bezierCurveTo(-.090,.333,-.129,.345,-.134,.406);
  cut.bezierCurveTo(-.145,.526,-.176+wiggle,.639,-.240+wiggle,d+.029);
  cut.bezierCurveTo(-.184+wiggle,d+.018,-.146+wiggle,d+.060,-.114+wiggle,d+.015);
  cut.bezierCurveTo(-.084+wiggle,.602,-.079,.498,-.062,.439);
  cut.bezierCurveTo(-.037,.386,.007,.341,-.029,.32);cut.closePath();
  c.save();
  const grad=c.createLinearGradient(-.08,.335,-.178,d+.03);
  grad.addColorStop(0,main);grad.addColorStop(.58,dark);grad.addColorStop(.94,main);grad.addColorStop(1,dark);
  c.fillStyle=grad;c.globalAlpha*=.87;c.fill(cut);c.clip(cut);
  c.strokeStyle=edge;c.lineWidth=.006+p.g*.00040;c.globalAlpha*=.67;
  c.beginPath();c.moveTo(-.109,.381);c.bezierCurveTo(-.127,.513,-.122+wiggle,.644,-.192+wiggle,d+.06);c.stroke();
  c.lineWidth=.011;c.beginPath();c.moveTo(-.238+wiggle,d+.016);c.quadraticCurveTo(-.17+wiggle,d+.003,-.106+wiggle,d+.006);c.stroke();
  c.restore();
 }
 return Object.freeze({get,clothRelief,sideCloth});
})();
