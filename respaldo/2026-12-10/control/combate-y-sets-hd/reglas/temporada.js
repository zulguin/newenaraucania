/* Las variantes de color comparten arma, requisitos y bono del modelo. */
const NewenTemporada=(()=>{
 const q=new URLSearchParams(location.search),requested=Number(q.get("temporada-prueba")||1);
 const current=Number.isSafeInteger(requested)&&requested>0&&requested<=100?requested:1;
 const routes=["bosque","marea","forja","cielo","corona"];
 const color=[
  ["#303321","#70804e","#e3cd88"],["#20343a","#339582","#a9e7bd"],
  ["#302c3e","#94476c","#edb0bd"],["#273c49","#559dae","#e3f3c7"],
  ["#3a2827","#ad8352","#dedba2"],
 ];
 function get(s=current){
  if(!Number.isSafeInteger(s)||s<1||s>100)return null;
  return Object.freeze({number:s,model:routes[(s-1)%routes.length]+"-3",palette:(s-1)%2});
 }
 function allow(model,raw=0,s=current){
  if(![0,1].includes(raw)||!get(s))return false;
  if(!String(model).endsWith("-3"))return true;
  const row=get(s);
  return row.model===model&&row.palette===raw;
 }
 function palette(i,p,standard){return p===1&&color[i]?color[i]:standard;}
 return Object.freeze({current,get,allow,palette});
})();
window.NewenTemporada=NewenTemporada;
