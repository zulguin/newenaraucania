  if(currentTab==='loot'){
   const custom=Object.values(s.loot).flatMap(o=>bioItems?.[o.id]?[bioItems[o.id]]:[]);
   if(custom.length){
    const section=el('section','skinBioGear');
    section.append(el('h2','skinHeading','Equipo mítico · Biobío'));
    const byType={weapon:'Arma',armor:'Armadura',back:'Espalda'};
    for(const item of custom){
     const line=el('div','skinRow');line.append(el('strong',null,item.name));
     const compatible=bioCompatible?.(item,s.look);
     const wearing=s.look.bioGear?.[item.slot]===item.id;
     if(compatible){
      const b=selectBtn(wearing?'Quitar':'Equipar','blade',()=>{if(toggleBio?.(item.id))page();});
      b.dataset.bioLoot=item.id;b.setAttribute('aria-pressed',String(wearing));line.append(b);
     }else line.append(el('span',null,'Otra clase o bando'));
     line.append(el('small',null,byType[item.slot]+' · apariencia'));
     section.append(line);
    }
    m.append(section);
   }
  }
