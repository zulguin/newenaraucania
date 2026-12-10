 function showBackpacks(parent,s){
  const b=s.backpack;
  parent.append(el('h2','skinHeading',`Mochilas · ${b.used}/${b.capacity} espacios`));
  if(b.used>b.capacity)parent.append(el('p','skinEmpty','No se borrará ningún objeto anterior: equipa mochilas para ampliar la capacidad.'));
  const section=el('ul','skinRows');
  for(const [i,item] of b.slots.entries()){
   const li=el('li');li.append(el('strong',null,`Ranura ${i+1} · ${item?.name||'Libre'}`));
   if(item)li.append(el('small',null,'+'+item.slots+' espacios'),selectBtn('Quitar','swap',()=>act(unequipBag(i))));
   section.append(li);
  }
  parent.append(section);
  const bags=el('ul','skinRows');
  for(const item of b.owned){
   const li=el('li');
   if(item.bagTier==='camping'){const art=el('img');art.src="__CAMPING_ICON__";art.width=36;art.height=36;art.alt='';art.loading='lazy';li.append(art);}
   li.append(el('strong',null,item.name+' · +'+item.slots));
   const slot=el('select');slot.setAttribute('aria-label','Ranura para '+item.name);
   b.slots.forEach((v,i)=>slot.add(new Option(v?`Cambiar ${i+1}`:`Ranura ${i+1}`,String(i))));
   const free=b.slots.indexOf(null);if(free!==-1)slot.value=String(free);
   li.append(slot,selectBtn('Equipar','swap',()=>act(equipBag(item.id,Number(slot.value)))));
   bags.append(li);
  }
  parent.append(bags);
  const pending=Object.values(b.pending);
  if(pending.length){
   parent.append(el('h2','skinHeading',`Recompensas pendientes (${pending.length})`));
   const rows=el('ul','skinRows');
   for(const item of pending){
    const li=el('li');li.append(el('strong',null,item.name),selectBtn('Recoger','travel',()=>act(collectBagLoot(item.id))));rows.append(li);
   }
   parent.append(rows);
  }
  function act(ok){
   page();by('skinOther').prepend(el('p','skinEmpty',ok?'Cambio guardado.':'Necesitas liberar espacio antes de hacer ese cambio.'));
  }
 }
