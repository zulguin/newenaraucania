export const WEAR_SLOTS=['weapon','armor','back'];
const origin=[
 ['weapon','Sable de la Ribera','sable',null],
 ['armor','Coraza de la Guarnición','navy','#394961'],
 ['back','Capa de los Faroles','farol','#334775','#deb775'],
 ['weapon','Maza de la Atalaya','maza',null],
 ['armor','Armadura del Aljibe','teal','#427068'],
 ['back','Manto de la Salida','llave','#395658','#abc69d'],
 ['weapon','Espadón del Paso','espadon',null],
 ['armor','Armadura de la Ribera Seca','violet','#524763'],
 ['back','Capa del Capitán','estandarte','#48324e','#d1ac6c']
];
const colony=[
 ['weapon','Macana del Vado','macana',null],
 ['armor','Set de Cuero de la Ribera','cuero','#845842'],
 ['back','Manto del Río','rio','#345e67','#94cabc'],
 ['weapon','Arco del Bosque Húmedo','arco',null],
 ['armor','Set de la Guardia del Vado','sendero','#5a6750'],
 ['back','Capa de la Bruma','niebla','#46495d','#c2bad3'],
 ['weapon','Garrote de Piedra del Paso','garrote',null],
 ['armor','Armadura del Defensor del Sur','piedra','#5e5746'],
 ['back','Manto del Defensor del Vado','lanza','#4b5b47','#d4bc83']
];
export const BIOBIO_GEAR=Object.fromEntries([['originarios',origin],['colonos',colony]].flatMap(([faction,rows])=>rows.map(([slot,name,model,tone,trim],index)=>{
 const id='umbral-mitico-'+faction+'-'+index;
 return [id,Object.freeze({id,faction,slot,name,model,tone,trim,index})];
})));
export const belongs=(item,id)=>item.faction===((/^(spanish|english|french|dutch|italian)_/.test(id))?'colonos':'originarios');
export function eligibleBioItem(item,{id,kit,native=false}={}){
 if(!item||typeof id!=='string'||!id||!belongs(item,id))return false;
 if(item.slot!=='weapon')return true;
 if(item.model==='sable')return native&&['m_h','m_f'].includes(id);
 if(item.model==='maza'||item.model==='espadon')return native&&id==='m_h';
 if(item.model==='arco')return !native&&kit==='arco';
 return !native&&(kit==='espada'||kit==='sable'||['spanish_h','english_h'].includes(id));
}
export function checkedBioSet(input,ctx,owns){
 const good={weapon:'',armor:'',back:''};
 for(const s of WEAR_SLOTS){
  const id=input?.[s],row=BIOBIO_GEAR[id];
  if(row?.slot===s&&owns(id)&&eligibleBioItem(row,ctx))good[s]=id;
 }
 return good;
}
