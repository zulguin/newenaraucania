/* First playable Spanish origin uses the already shipped Spanish art and weapon family. */
(function(root){'use strict';if(root.Newen18213Spain)return;
let pendingName='',busy=false;
const canCreate=()=>!!root.newenCanCreateOrigin?.('spanish')&&!!root.Newen18213Europe?.spawn('spanish');
async function create(sex){
 if(busy||state!=='start'||!['h','f'].includes(sex)||!canCreate())return false;
 busy=true;
 try{
  const name=(document.getElementById('n324-name-'+sex)?.value||'').trim().slice(0,25)||(sex==='f'?'Capitana española':'Soldado español');
  if(!await root.newenAsk('¿Crear a '+name+' en España (Mundo 5, nivel 1)? Tus otras partidas no se moverán.'))return false;
  if(state!=='start')return false;
  selSex=sex;pendingName=name;
  if(!newen249PrepareNewCharacter()){root.newenNotice('No se pudo reservar espacio para el nuevo personaje.');return false;}
  start('spanish');return P?.newen324Faction==='spanish'&&gw===root.Newen18213Europe?.world&&P.lvl===1;
 }finally{busy=false;pendingName='';}
}
document.addEventListener('click',ev=>{const b=ev.target.closest?.('[data-newen18213-spain]');if(b&&!b.disabled){ev.preventDefault();create(b.dataset.newen18213Spain);}},true);
root.Newen18213Spain={create,canCreate,get pendingName(){return pendingName;}};
})(window);
