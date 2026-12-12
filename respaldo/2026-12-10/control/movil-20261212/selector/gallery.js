function newenVisualEntryGallery(getPortrait,choose){
 const details=Le("entryGallery"),grid=Le("entryGalleryCards"),title=Le("entryGalleryTitle"),label=Le("entryGalleryLook");
 const copies={base:"Vista base",gear:"Armadura y capa",ancestral:"Skin ancestral"};
 const cache=new Map(), cards=new Map(), ready=new Set();
 let key="",look="base",selected="",generation=0,working=0,observer=null,queue=[],waiting=new Set();
 function request(id,card){
  if(!details.open||cards.get(id)!==card||waiting.has(card)||card.dataset.mode===look)return;
  waiting.add(card);queue.push([generation,id,card,look]);pump();
 }
 function pump(){
  while(working<2&&queue.length){
   const [turn,id,card,mode]=queue.shift();
   if(turn!==generation||cards.get(id)!==card||!details.open){waiting.delete(card);continue;}
   working++;
   let source=cache.get(id);
   if(!source){
    source=Promise.resolve().then(()=>getPortrait?.(id)).catch(err=>{cache.delete(id);throw err;});
    cache.set(id,source);
   }
   source.then(async paint=>{
    if(!paint)throw Error("Retrato no disponible");
    if(mode==="ancestral"&&paint.prepare)await paint.prepare();
    if(turn!==generation||cards.get(id)!==card||!details.open)return;
    paint(card.querySelector("canvas"),0,mode);
    card.dataset.mode=mode; card.dataset.preview="ready";
   }).catch(()=>{
    if(turn===generation)card.dataset.preview="unavailable";
   }).finally(()=>{
    working--;waiting.delete(card);
    if(generation!==turn&&ready.has(card))request(id,card);
    pump();
   });
  }
 }
 function bind(){
  observer?.disconnect();ready.clear();
  if(!details.open)return;
  if(typeof IntersectionObserver!=="function"){
   for(const [id,card] of cards){ready.add(card);request(id,card);}
   return;
  }
  observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(isIntersecting){ready.add(target);request(target.dataset.hero,target);}
    else ready.delete(target);
   }
  },{root:grid,rootMargin:"28px 0px"});
  for(const card of cards.values())observer.observe(card);
 }
 details.addEventListener("toggle",()=>{if(!details.open){generation++;queue=[];waiting.clear();}bind();});
 return{
  expand(){details.open=true;requestAnimationFrame(()=>{if(details.open)details.scrollIntoView({block:"nearest",inline:"nearest"});});},
  set(rows,id,side,mode){
   const next=rows.map(r=>r[0]).join("|");
   selected=id;
   title.textContent=(side==="europe"?"Ver Colonos":"Ver Originarios")+" · "+rows.length;
   grid.setAttribute("aria-label",side==="europe"?"Retratos de Colonos":"Retratos de Originarios");
   this.mode(mode);
   if(next!==key){
    key=next;generation++;queue=[];waiting.clear();cards.clear();
    const list=document.createDocumentFragment();
    for(const [id,name] of rows){
     const card=document.createElement("button");card.type="button";card.className="entryGalleryCard";
     card.dataset.hero=id;card.setAttribute("aria-pressed",String(id===selected));
     const canvas=document.createElement("canvas");canvas.width=96;canvas.height=96;canvas.setAttribute("aria-hidden","true");
     const text=document.createElement("b");text.textContent=name;
     card.append(canvas,text);card.addEventListener("click",()=>choose(id));cards.set(id,card);list.append(card);
    }
    grid.replaceChildren(list); grid.scrollTop=0;bind();
   }
   for(const [id,card] of cards)card.setAttribute("aria-pressed",String(id===selected));
  },
  mode(next){
   if(copies[next])label.textContent=copies[next];
   if(next===look||!copies[next])return;
   look=next;generation++;queue=[];waiting.clear();
   for(const [id,card] of cards){
    card.dataset.preview=card.dataset.mode===look?"ready":"";
    if(ready.has(card))request(id,card);
   }
  }
 };
}
