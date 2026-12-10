// Isolated sparring. Host-authoritative round; clients supply movement and cast requests only.
const PRACTICE='arena-practica-local';
let practice=null,practiceBusy=false;
const practiceName=id=>listHD().find(([k])=>k===id)?.[1]||id;
const practiceWeaponKind=new Set(['shot','bow','club','blade']);
function practiceMove(move,armed){
 if(armed||!practiceWeaponKind.has(move.kind))return move;
 const melee=move.mechanic==='melee';
 return {...move,id:move.id+':desarmado',label:melee?'Golpe sin arma':'Pulso sin arma',kind:melee?'club':'bolt',firearm:null,barrage:false,metalCut:false,fx:melee?'metal':'arcana',color:melee?0xd8bf98:0x9ec9ff};
}
function practicePose(age,move,dt,actor,velocity){
 const release=move?.release,impact=move?.impact;
 const remap=release&&impact>release&&age>=0?(age<release?age*.24/release:age<impact?.24+(age-release)*.115/(impact-release):.355+age-impact):age;
 const speed=velocity.length();
 locomotion(actor.anim,{dt,speed,dx:velocity.x,dz:velocity.z,clock:chrono,attackAge:remap,mounted:false});
 const a=actor.anim;
 let pose=a.row===2?(remap<.24?remap*4/.24:remap<.38?4+(remap-.24)*2/.14:Math.min(7,6+(remap-.38)/.31)):0;
 if(a.row===2&&move?.kind==='club'){
  pose=age<release?3.8*age/release:age<impact?3.8+1.75*(age-release)/(impact-release):Math.min(7,5.55+1.45*(age-impact)/.245);
  a.bob=0;a.tilt*=.35;
 }
 if(move?.kind==='shot'&&!move.barrage&&age>=release&&age<release+.22){
  const p=(1-Math.min(.999,(age-release)/.22))**2,heavy=move.firearm==='escopeta';
  a.tilt-=(heavy?.17:.10)*p*a.side;a.bob+=(heavy?.051:.020)*p;
 }
 return {pose,gait:a.gait,speed};
}
const PRACTICE_SIZES=[1,3,5];
const PRACTICE_TERRAIN=[
 {name:'Piedra del Duelo',base:'marcha-ciudadela',aspect:1.12,accent:0xc2a16a},
 {name:'Galería de Cristal',base:'subsoil-3',aspect:.91,accent:0x99d8f8},
 {name:'Foso de las Brasas',base:'dungeon-submundo',aspect:1.34,accent:0xe69a61}
];
const PRACTICE_MODES=[
 ['Piedra del Duelo','Cripta del Espejo','Foso de las Brasas'],
 ['Patio de la Guardia','Galería del Cristal','Forja de la Cumbre'],
 ['Bastión de los Estandartes','Anillo de Hielo','Coliseo de Ceniza']
];
const PRACTICE_DAMAGE=[10,13,18];
const practiceClamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function practiceNumber(v,min,max,fallback=0){return Number.isFinite(v)?practiceClamp(v,min,max):fallback;}
const practiceDistance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
function practiceSeatIds(size){return ['a','b'].flatMap(team=>Array.from({length:size},(_,i)=>team+i));}
function practiceFormat(size,layout){return PRACTICE_MODES[PRACTICE_SIZES.indexOf(size)][layout];}
function practicePack(size,layout){
 const t=PRACTICE_TERRAIN[layout],base=byKey.get(t.base),ref=base?.nodes?.find(n=>n.id==='boss')||base?.nodes?.[0];
 if(!ref||!base.edges[0])throw Error('Missing arena terrain');
 const mid={...ref,id:'boss',label:practiceFormat(size,layout),kind:'junction',boss:false};
 delete mid.bestiary;delete mid.rule;delete mid.resolve;delete mid.arena;delete mid.previewX;delete mid.previewY;
 const r=(size===1?7.2:size===3?10.5:13.5),rx=r*t.aspect,rz=r/t.aspect;
 const distance=33+r*2.3;
 const nodes=[mid,...['norte','sur','este','oeste'].map((id,i)=>({...mid,id,label:id,x:ref.x+[0,0,distance*rx,-distance*rx][i],y:ref.y+[-distance*rz,distance*rz,0,0][i]}))];
 const edges=nodes.slice(1).map(n=>({a:'boss',b:n.id,from:'boss',to:n.id,kind:'road'}));
 byKey.set(PRACTICE,{...base,key:PRACTICE,title:mid.label,mode:'dungeon',nodes,edges,chains:[],auto:null});
 Tm[PRACTICE]=Tm[t.base];
 return {rx,rz,t};
}
function practiceRoundId(v){
 if(typeof v==='string'&&/^[A-Za-z0-9_:-]{1,80}$/.test(v))return v;
 return 'arena-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
}
function practiceReturn(p){
 configurePracticePlayer({weapon:p.look.slots.weapon,armor:p.look.slots.armor,back:p.look.slots.back,...p.look});syncWardrobe();
}
function practiceConfigure(opts,origin){
 const remoteSnapshot=opts.snapshot&&opts.guestSeat?opts.snapshot:null;
 const size=PRACTICE_SIZES.includes(remoteSnapshot?.size??opts.size)?(remoteSnapshot?.size??opts.size):1;
 const layout=Number.isInteger(remoteSnapshot?.layout??opts.layout)&&[0,1,2].includes(remoteSnapshot?.layout??opts.layout)?(remoteSnapshot?.layout??opts.layout):0;
 const ids=practiceSeatIds(size), roster=[...listHD().map(e=>e[0])], names=new Set(roster);
 const guest=opts.guestSeat!==undefined;
 if(guest&&(!ids.includes(opts.guestSeat)||opts.guestSeat==='a0'||typeof opts.onGuestCommand!=='function'))throw Error('Invalid guest seat');
 const local=guest?opts.guestSeat:'a0', specs={}, used=new Set(), snapById=new Map(Array.isArray(remoteSnapshot?.actors)?remoteSnapshot.actors.map(a=>[a?.id,a]):[]);
 const chooseDefault=(i)=>{const k=roster.find((h,j)=>j>=(i*3)%roster.length&&!used.has(h))||roster.find(h=>!used.has(h));return k||roster[i%roster.length];};
 for(let i=0;i<ids.length;i++){
  const seat=ids[i], reliable=snapById.get(seat), requested=opts.remoteSeats?.[seat], remoteId=typeof requested==='string'?requested:requested?.hero;
  const candidate=reliable?.hero??opts.seatHeroes?.[seat]??remoteId??(seat==='a0'?(testing||opts.roundId?opts.player:origin.hero):seat==='b0'?opts.rival:null);
  const hero=names.has(candidate)?candidate:seat==='a0'&&names.has(origin.hero)?origin.hero:seat==='b0'&&names.has('spanish_f')?'spanish_f':chooseDefault(i);
  used.add(hero);
  const armed=reliable?reliable.armed!==false:requested&&typeof requested==='object'?requested.armed!==false:seat==='a0'?opts.weapon!==false:seat==='b0'?opts.rivalWeapon!==false:true;
  const skin=reliable?!!reliable.skin:requested&&typeof requested==='object'?!!requested.skin:seat==='a0'?!!opts.skin:seat==='b0'?!!opts.rivalSkin:false;
  specs[seat]={hero,armed,skin,mode:seat===local?'local':guest?'replica':requested&&seat!=='a0'?'remote':'bot'};
 }
 return {size,layout,specs,ids,local,guest,roundId:practiceRoundId(remoteSnapshot?.roundId??opts.roundId),
  onGuestCommand:opts.onGuestCommand,player:specs[local].hero,rival:specs[local[0]==='a'?'b0':'a0'].hero,
  weapon:specs[local].armed,skin:specs[local].skin,rivalWeapon:specs[local[0]==='a'?'b0':'a0'].armed,
  rivalSkin:specs[local[0]==='a'?'b0':'a0'].skin,remoteSeats:opts.remoteSeats};
}
function practiceGround(d,t){
 const g=new T.RingGeometry(.97,1,64);g.rotateX(-Math.PI/2);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)*d.rx,z=p.getZ(i)*d.rz;
  p.setXYZ(i,x,groundHeight(d.x+x,d.z+z)+.068,z);
 }
 const ring=new T.Mesh(g,new T.MeshBasicMaterial({color:t.accent,transparent:true,opacity:.84,side:T.DoubleSide,toneMapped:false}));ring.position.set(d.x,0,d.z);world.add(ring);
}
function practiceKeep(v,inset=0){
 if(!practice)return;
 const {x,z,rx,rz}=practice;
 const dx=v.x-x,dz=v.z-z,l=Math.hypot(dx/(rx-inset),dz/(rz-inset));
 if(l>1){v.x=x+dx/l;v.z=z+dz/l;}
}
function practiceClean(d){if(!d)return;for(const q of d.units){q.painter?.destroy();}}
function practiceNearest(q,r=Infinity){
 if(!practice)return null;
 let best=null,score=r;
 for(const u of practice.units){
  if(u.team===q.team||u.hp<=0)continue;
  const l=practiceDistance(u.sp.position,q.sp.position);
  if(l<score){score=l;best=u;}
 }
 return best;
}
function practiceCamera(target,goal){
 if(!practice)return;
 if(practice.config.size===1){
  const q=practiceNearest(practice.me);
  if(q){target.x+=(q.sp.position.x-pos.x)*.28;target.z+=(q.sp.position.z-pos.z)*.28;}
 }else{
  const zoom=practice.config.size===3?1.21:1.38;
  target.x+=(practice.x-pos.x)*.44;target.z+=(practice.z-pos.z)*.44;
  goal.x+=(practice.x-pos.x)*.30-3*(zoom-1);goal.y+=7.25*(zoom-1);goal.z+=(practice.z-pos.z)*.30+8.55*(zoom-1);
 }
}
function practiceLog(source,move,phase,at){
 if(!practice||practice.guest)return;
 const seat=typeof source==='string'?(source==='player'?practice.me.id:source):source.id,q=practice.seats.get(seat);
 if(!q)return;
 const {x:cx,z:cz}=practice;
 const p=at||q.sp.position;
 const id=++practice.eventId;
 practice.log.push({id,seat,side:seat===practice.me.id?'player':q.team===practice.me.team?'ally':'cpu',
  slot:Number.isInteger(move.slot)?move.slot:null,move:move.label,kind:move.kind,phase,t:+chrono.toFixed(3),x:p.x-cx,z:p.z-cz});
 if(practice.log.length>64)practice.log.shift();
}
function practiceFinish(team){
 if(!practice||practice.outcome)return;
 practice.winner=team;practice.outcome=team===practice.me.team?'win':'loss';
 for(const u of practice.units){u.pending=null;u.velocity?.set(0,0,0);}
 held.clear();pointer.x=pointer.y=0;pending=null;vel.set(0,0,0);
 $('practiceResult').textContent=practice.outcome==='win'?'Victoria en la arena':'Derrota en la arena';
 $('practiceAgain').hidden=practice.guest||Object.keys(practice.config.remoteSeats||{}).length>0;
 $('message').textContent=$('practiceResult').textContent;
}
function practiceCheck(){
 if(!practice||practice.guest||practice.outcome)return;
 for(const t of ['a','b'])if(!practice.units.some(q=>q.team===t&&q.hp>0)){practiceFinish(t==='a'?'b':'a');return;}
}
function practiceDamage(source,target,slot){
 if(!practice||practice.guest||practice.outcome||!target||target.hp<=0||source.hp<=0||source.team===target.team)return false;
 target.hp=Math.max(0,target.hp-(PRACTICE_DAMAGE[slot]||10));target.hit=.19;
 if(target===practice.me){hp=target.hp;if(hp===0){pending=null;vel.set(0,0,0);}}
 if(target.hp===0){target.eligible=false;target.pending=null;target.velocity?.set(0,0,0);}
 const move=powersFor(source.hero)[slot]||{};
 practiceLog(source,{...move,slot},'damage',target.sp.position);
 practiceCheck();
 return true;
}
async function openPractice(opts={}){
 if(gallery||showcase||practiceBusy||!world||mountedFrame.busy||entry?.visible())return false;
 if(key===PIRATE.map&&!practice){$('practiceNote').textContent='Termina o sal de la mazmorra antes de entrar a la arena.';return false;}
 const origin=practice?.origin??{key,chain:chain?.id,node:near?.id,hero:appearanceHD().id,chosenHero,role:heroRole,look:appearanceHD(),x:pos.x,z:pos.z,hp,step:stepN};
 let config;try{config=practiceConfigure(opts,origin);}catch(e){$('practiceNote').textContent='No se reconoció la configuración de esta arena.';return false;}
 const painters=new Map();
 practiceBusy=true;setMenu(false);showWardrobe(false);$('practiceSetup').hidden=true;
 try{
  const terrain=practicePack(config.size,config.layout);
  await Promise.all(config.ids.filter(id=>id!==config.local).map(async id=>{
   const q=config.specs[id],p=await createPracticePainter(q.hero,{weapon:q.armed,skin:q.skin});
   if(!p)throw Error('No se encontró el sprite de '+id);
   painters.set(id,p);
  }));
  practiceClean(practice);practice=null;
  chosenHero=config.player;
  if(!await load(PRACTICE,null,'boss',true,origin.role))throw Error('No se pudo cargar el mapa');
  configurePracticePlayer({weapon:config.weapon,skin:config.skin,armor:false,back:false});syncWardrobe();
  const {x,z}=spawn;
  const d={x,z,rx:terrain.rx,rz:terrain.rz,origin,config,units:[],seats:new Map(),me:null,log:[],eventId:0,outcome:null,winner:null,guest:config.guest,awaiting:config.guest,lastInput:0,lastApplied:-1,replayId:0};
  const colors=config.local[0]==='a'?{a:0x79dca9,b:0xf69b85}:{a:0xf69b85,b:0x79dca9};
  for(const id of config.ids){
   const t=config.specs[id],team=id[0],seat=Number(id[1]),local=id===config.local,side=team==='a'?-1:1;
   const xx=x+side*(config.size===1?2.15:terrain.rx*.39),zz=z+(config.size===1?(side<0?.70:-.55):(seat-(config.size-1)/2)*2.35);
   const q={id,team,hero:t.hero,mode:t.mode,armed:t.armed,skin:t.skin,n:{id:'arena-'+id,label:practiceName(t.hero),boss:false},hp:100,maxHp:100,
    eligible:team!==config.local[0],practice:true,pending:null,at:-10,move:null,anim:motionState(),velocity:new T.Vector3(),turn:seat,time:[.55,.55,.55],hit:0,next:.68+seat*.17,
    input:{x:0,z:0,at:-10,seq:-1,slot:null,due:-10},lastDraw:-1,remoteRow:0,remoteCol:0};
   if(local){
    pos.set(xx,groundHeight(xx,zz),zz);q.sp={position:pos};d.me=q;
   }else{
    q.painter=painters.get(id);q.sp=new T.Sprite(new T.SpriteMaterial({map:q.painter.texture,transparent:true,alphaTest:.12,toneMapped:false}));
    q.sp.center.set(.5,.058);q.sp.scale.set(4.5,2.8,1);q.sp.position.set(xx,groundHeight(xx,zz),zz);world.add(q.sp);
    q.contact=new T.Mesh(plane,shadowM);q.contact.rotation.x=-Math.PI/2;q.contact.scale.set(1.94,1.2,1);world.add(q.contact);
    if(config.size>1){
     q.marker=new T.Mesh(new T.RingGeometry(.48,.56,14),new T.MeshBasicMaterial({color:colors[team],transparent:true,opacity:.86,side:T.DoubleSide,toneMapped:false}));
     q.marker.rotation.x=-Math.PI/2;world.add(q.marker);
    }
   }
   q.anim.side=-side;d.units.push(q);d.seats.set(id,q);
  }
  for(const f of foes){f.eligible=false;f.sp.visible=false;if(f.human)f.human.visible=false;}
  foes.push(...d.units.filter(q=>q.team!==d.me.team));
  practice=d;
  practiceGround(d,terrain.t);$('practiceModeLabel').textContent=config.size+' CONTRA '+config.size+' · '+practiceFormat(config.size,config.layout).toUpperCase();
  $('practiceAgain').hidden=true;$('practiceHud').hidden=false;document.body.classList.add('practiceActive');
  hp=100;chrono=0;lastAttack=-10;pending=null;vel.set(0,0,0);clearPowers();actionLabels='';
  next=[];clockArrow.children.forEach(n=>n.visible=false);held.clear();pointer.x=pointer.y=0;
  const zoom=config.size===1?1:config.size===3?1.21:1.38;
  cam.position.copy(pos).add(new T.Vector3(-2.6*zoom,7.25*zoom,8.55*zoom));look.set(x,pos.y+.95,z-1.27);cam.lookAt(look);
  if(config.guest&&opts.snapshot&&!practiceApplySnapshot(opts.snapshot))throw Error('El estado inicial de la sala no coincide');
  practiceHUD();if(!testing)tick(.018,true);
  return true;
 }catch(e){
  console.error(e);$('practiceNote').textContent='No se pudo abrir la arena.';
  for(const p of painters.values())p.destroy();
  if(key===PRACTICE){
   practice=null;document.body.classList.remove('practiceActive');$('practiceHud').hidden=true;chosenHero=origin.chosenHero;
   await load(origin.key,origin.chain,origin.node,false,origin.role).catch(()=>{});
   practiceReturn(origin);
  }
  return false;
 }finally{practiceBusy=false;}
}
async function closePractice(){
 const d=practice;if(!d||practiceBusy)return false;
 practiceBusy=true;practice=null;practiceClean(d);
 document.body.classList.remove('practiceActive');$('practiceHud').hidden=true;held.clear();pending=null;
 const p=d.origin;chosenHero=p.chosenHero;
 try{
  if(!await load(p.key,p.chain,p.node,true,p.role))return false;
  pos.set(p.x,groundHeight(p.x,p.z),p.z);hp=p.hp;stepN=p.step;
  practiceReturn(p);clearPowers();updatePlayerHud();return true;
 }finally{practiceBusy=false;}
}
function practiceHUD(){
 if(!practice)return;
 const me=practice.me,{size}=practice.config, a=practice.units.filter(u=>u.team===me.team),b=practice.units.filter(u=>u.team!==me.team);
 const friend=a.filter(u=>u.hp>0).length,enemy=b.filter(u=>u.hp>0).length;
 const rival=practiceNearest(me)||b[0];
 if(size===1){
  $('practiceOwn').textContent=practiceName(me.hero);$('practiceCPU').textContent=practiceName(rival.hero)+(rival.mode==='bot'?' · CPU':'');
  $('practiceLife').value=me.hp;$('practiceCPULife').value=rival.hp;
 }else{
  $('practiceOwn').textContent='Tu equipo · '+friend+'/'+size;$('practiceCPU').textContent='Rivales · '+enemy+'/'+size;
  $('practiceLife').value=a.reduce((sum,q)=>sum+q.hp,0)/size;$('practiceCPULife').value=b.reduce((sum,q)=>sum+q.hp,0)/size;
 }
 if(!practice.outcome){
  const preparing=practice.awaiting?'Esperando la sala…':me.hp<=0?'Eliminado · tu equipo sigue peleando':size===1&&rival.pending?practiceName(rival.hero)+' · '+rival.move.label:'Sin monturas · tres poderes por personaje';
  if($('practiceResult').textContent!==preparing)$('practiceResult').textContent=preparing;
 }
}
function practiceBook(q){return q.book??=powersFor(q.hero).map(m=>practiceMove(m,q.armed));}
function practiceBegin(q,slot,target){
 const move={...practiceBook(q)[slot],slot};
 const targetPos=target?.sp.position;
 if(!move.id||!move.healing&&(!targetPos||practiceDistance(q.sp.position,targetPos)>move.range+.15))return false;
 q.at=chrono;q.move=move;q.time[slot]=chrono+move.cooldown;q.next=chrono+move.impact+.65;
 const sp=q.sp.position, castAt=move.healing?sp:targetPos;
 q.pending={targetId:target?.id,point:{x:castAt.x,z:castAt.z},released:false,hit:false};
 q.velocity.set(0,0,0);
 const side=cam.matrixWorld.elements,dx=(castAt.x-sp.x)*side[0]+(castAt.z-sp.z)*side[2];
 if(Math.abs(dx)>.05)q.anim.side=dx>0?1:-1;
 practiceEmit(q,move,'wind',sp,castAt);practiceLog(q,move,'wind',castAt);
 return true;
}
function practiceEmit(q,m,phase,origin,end,point){
 const sp=q.sp.position,low=range<40,fx=polish.state().on,fam=powerFamily(m),side=q.anim.side||1;
 let from={x:origin.x,y:groundHeight(origin.x,origin.z)+1.12,z:origin.z};
 if(point){
  const dx=(point.u-q.sp.center.x)*q.sp.scale.x,dy=(1-point.v-q.sp.center.y)*q.sp.scale.y;
  const basis=cam.matrixWorld.elements,r=q.sp.material.rotation||0,c=Math.cos(r),s=Math.sin(r),h=dx*c-dy*s,v=dx*s+dy*c;
  from={x:sp.x+basis[0]*h+basis[4]*v,y:sp.y+basis[1]*h+basis[5]*v,z:sp.z+basis[2]*h+basis[6]*v};
 }
 const to={x:end.x,y:groundHeight(end.x,end.z)+.68,z:end.z};
 if(fx){
  if(phase==='wind')newSkillFx.spawn(m,phase,from,from,{face:side,low});
  if(phase==='release')newSkillFx.spawn(m,'travel',from,m.healing?from:to,{face:side,low});
  if(phase==='hit')newSkillFx.spawn(m,phase,m.healing?from:to,m.healing?from:to,{face:side,low});
 }else if(phase==='release')localFx.ring(to.x,to.z,m.color,.30,Math.max(.7,m.radius));
 combatAudio.cue(fam,phase,chrono,{pan:side*.20,ulti:m.slot===2});
}
function practiceMoveBot(d,q,dist,dx,dz,move,reach,dt){
 const ideal=move.mechanic==='melee'?2.42:Math.min(4.42,reach-.25);
 const side=Math.sin(chrono*1.65+Number(q.id[1])*1.91)*.7,distance=dist>ideal?.95:dist<ideal-.65?-.68:.02,k=Math.max(dist,.2),factor=dist>reach?3.72:2.58;
 let x=(dx/k*distance-dz/k*side)*factor,z=(dz/k*distance+dx/k*side)*factor;
 for(const u of d.units)if(u!==q&&u.team===q.team&&u.hp>0){
  const xx=q.sp.position.x-u.sp.position.x,zz=q.sp.position.z-u.sp.position.z,l=Math.hypot(xx,zz);
  if(l>.015&&l<1.61){x+=xx/l*(1.61-l)*1.35;z+=zz/l*(1.61-l)*1.35;}
 }
 q.velocity.x+=(x-q.velocity.x)*Math.min(1,dt*8);q.velocity.z+=(z-q.velocity.z)*Math.min(1,dt*8);
}
function practiceUnit(dt,q){
 const d=practice,sp=q.sp.position,live=q.hp>0&&!d.outcome,age=chrono-q.at;
 const target=live&&!d.guest?practiceNearest(q):null;
 if(target&&!q.pending){
  if(q.mode==='remote'){
   const i=q.input,active=chrono-i.at<.42;
   if(chrono>i.due)i.slot=null;
   if(Number.isInteger(i.slot)&&chrono>=q.time[i.slot]){
    practiceBegin(q,i.slot,target);i.slot=null;
   }
   q.velocity.set(active&&!q.pending?i.x*6.6:0,0,active&&!q.pending?i.z*6.6:0);
  }else{
   const dist=practiceDistance(sp,target.sp.position),requested=q.turn%3,move=practiceBook(q)[requested],reach=move.healing?7:Math.min(move.range-.34,5.9);
   if(chrono>q.next&&chrono>=q.time[requested]&&dist<reach&&(!move.healing||q.hp<92||dist<3.5)){q.turn++;practiceBegin(q,requested,target);}
   else practiceMoveBot(d,q,dist,target.sp.position.x-sp.x,target.sp.position.z-sp.z,move,reach,dt);
  }
 }else if(!d.guest)q.velocity.multiplyScalar(Math.max(0,1-dt*13));
 if(live&&!q.pending&&!d.guest){sp.addScaledVector(q.velocity,dt);practiceKeep(sp,.28);}
 let r=q.anim,lookMotion;
 if(!d.guest)lookMotion=practicePose(age,q.move,dt,q,q.velocity);
 else {
  const blend=Math.min(1,dt*16);
  if(q.replicaPos){sp.x+=(q.replicaPos.x-sp.x)*blend;sp.z+=(q.replicaPos.z-sp.z)*blend;}
  const side=q.netSide||r.side;
  lookMotion=practicePose(age,q.move,0,q,q.velocity);r.side=side;
  if(q.remoteRow===1){r.row=q.remoteRow;r.col=q.remoteCol;}
 }
 const weaponOverride=r.row===2&&q.move?(['spanish_h','english_h'].includes(q.hero)&&q.move.kind==='blade'?'espada':q.hero==='dutch_h'&&q.move.kind==='shot'?'pistola':''):'';
 sp.y=groundHeight(sp.x,sp.z)+.014+r.bob;
 q.contact.position.set(sp.x,groundHeight(sp.x,sp.z)+.021,sp.z);
 if(q.marker){q.marker.visible=q.hp>0;q.marker.position.set(sp.x,groundHeight(sp.x,sp.z)+.071,sp.z);}
 q.hit=Math.max(0,q.hit-dt);
 q.sp.material.color.set(q.hit>0?0xffb699:0xffffff);
 q.sp.material.opacity=q.hp>0?1:.30;
 q.sp.material.rotation=q.hp<=0?-.67:r.tilt;
 let point=q.point;
 // The 2.5D billboards share fixed-size canvases, with a lower update rate in bigger matches.
 if(d.config.size===1||chrono-q.lastDraw>(range<40?.074:.040)+Number(q.id[1])*.004||q.pending&&!q.pending.released&&age>=q.move.release){
  q.lastDraw=chrono;
  point=q.point=q.painter.draw({row:q.hero==='b_f'&&r.row===2?3:r.row,col:r.col,face:r.side,low:range<40,t:chrono,weaponOverride,lookMotion,kind:q.move?.kind});
 }
 if(!q.pending||!q.move||!live||d.guest)return;
 const p=q.pending,m=q.move,stage=chrono-q.at;
 if(!p.released&&stage>=m.release){p.released=true;practiceEmit(q,m,'release',sp,p.point,point);practiceLog(q,m,'release',p.point);}
 if(!p.hit&&stage>=m.impact){
  p.hit=true;
  if(m.healing)q.hp=Math.min(100,q.hp+m.healing);
  else{
   const radius=m.mechanic==='melee'?Math.max(1.65,m.radius||0):Math.max(1.20,m.radius||0),picked=d.seats.get(p.targetId);
   const candidates=m.radius?d.units.filter(u=>u.team!==q.team).sort((a,b)=>practiceDistance(a.sp.position,p.point)-practiceDistance(b.sp.position,p.point)):picked?[picked]:[];
   for(const u of candidates.slice(0,5))if(practiceDistance(u.sp.position,p.point)<radius&&practiceDistance(u.sp.position,sp)<=m.range+radius+.15)practiceDamage(q,u,m.slot);
  }
  practiceEmit(q,m,'hit',sp,p.point,point);practiceLog(q,m,'hit',p.point);
 }
 if(stage>=m.impact+.13)q.pending=null;
}
function practiceRival(dt){
 const d=practice;
 if(!d)return;
 if(!d.guest)d.me.hp=hp;
 for(const q of d.units)if(q!==d.me)practiceUnit(dt,q);
 if(!d.guest)practiceCheck();
}
function practiceGuestInput(x,z,dt,slot){
 const d=practice;
 if(!d?.guest||d.outcome||d.awaiting||d.me.hp<=0)return false;
 d.lastInput+=dt;
 if(slot===undefined&&d.lastInput<.085)return true;
 d.lastInput=0;
 const l=Math.max(1,Math.hypot(x,z));try{d.config.onGuestCommand({dx:x/l,dz:z/l,...(slot===undefined?{}:{slot})});return true;}catch{return false;}
}
function practiceCommand(seat,command){
 const d=practice,q=d?.seats.get(seat);
 if(!d||d.guest||d.outcome||key!==PRACTICE||!q||q.mode!=='remote'||q.hp<=0||!command||typeof command!=='object')return false;
 if(command.seq!==undefined){
  if(!Number.isSafeInteger(command.seq)||command.seq<0||command.seq<=q.input.seq)return false;
  q.input.seq=command.seq;
 }
 const x=practiceNumber(command.dx,-1,1),z=practiceNumber(command.dz,-1,1),l=Math.max(1,Math.hypot(x,z));
 q.input.x=x/l;q.input.z=z/l;q.input.at=chrono;
 if(Number.isInteger(command.slot)&&command.slot>=0&&command.slot<=2&&!q.pending&&chrono>=q.time[command.slot]){q.input.slot=command.slot;q.input.due=chrono+.32;}
 return true;
}
function practiceRelease(seat){
 const q=practice?.seats.get(seat);
 if(practice?.guest||!q||q.mode!=='remote')return false;
 q.mode='bot';q.input={x:0,z:0,at:-10,seq:-1,slot:null,due:-10};q.next=chrono+.22;
 return true;
}
function practiceSnapshot(){
 const d=practice;
 if(!d||d.guest||key!==PRACTICE)return null;
 const {x,z}=d;
 return {size:d.config.size,layout:d.config.layout,roundId:d.config.roundId,at:chrono,winner:d.winner,outcome:d.outcome,
  actors:d.units.map(q=>{
   const local=q===d.me, r=local?anim:q.anim, v=local?vel:q.velocity, sp=q.sp.position;
   const slot=local?(lastWorldSkill?.slot??null):q.move?.slot??null,castAt=local?lastAttack:q.at;
   return {id:q.id,team:q.team,hero:q.hero,hp:local?hp:q.hp,hpMax:100,x:sp.x-x,z:sp.z-z,side:r.side,row:r.row,col:r.col,
    slot,castAt,moving:Math.min(7,v.length()),remote:q.mode!=='bot',armed:q.armed,skin:q.skin};
  }),events:d.log.slice(-24)};
}
function practiceApplySnapshot(s){
 const d=practice;
 if(!d?.guest||key!==PRACTICE||!s||s.roundId!==d.config.roundId||s.size!==d.config.size||s.layout!==d.config.layout||
    !Number.isFinite(s.at)||s.at<0||s.at<d.lastApplied||!Array.isArray(s.actors)||s.actors.length!==d.units.length)return false;
 const set=new Set();
 for(const a of s.actors){
  const q=d.seats.get(a?.id);
  if(!q||set.has(q.id)||a.team!==q.team||a.hero!==q.hero||!Number.isFinite(a.hp)||a.hp<0||a.hp>100||
    !Number.isFinite(a.x)||!Number.isFinite(a.z)||Math.hypot(a.x/d.rx,a.z/d.rz)>1.09)return false;
  set.add(q.id);
 }
 d.lastApplied=s.at;chrono=s.at;d.awaiting=false;
 for(const a of s.actors){
  const q=d.seats.get(a.id),v=q.sp.position,x=a.x+d.x,z=a.z+d.z;
  const prev=q.hp;q.hp=a.hp;q.hit=a.hp<prev?.19:q.hit;
  q.netSide=a.side===-1?-1:1;q.remoteRow=Number.isInteger(a.row)?practiceClamp(a.row,0,4):0;q.remoteCol=Number.isInteger(a.col)?practiceClamp(a.col,0,7):0;
  q.velocity.set(practiceNumber(a.moving,0,7),0,0);
  q.mode=q===d.me?'local':a.remote?'replica':'bot';
  q.replicaPos={x,z};
  q.move=Number.isInteger(a.slot)&&a.slot>=0&&a.slot<=2?{...practiceBook(q)[a.slot],slot:a.slot}:null;q.at=practiceNumber(a.castAt,-20,chrono,-20);
  if(q===d.me){
   v.set(x,groundHeight(x,z),z);hp=q.hp;lastAttack=q.at;anim.side=q.netSide;face=q.netSide;
   lastWorldSkill=q.move?{id:q.move.id,name:q.move.label,slot:q.move.slot,at:q.at,mounted:false,phase:'remoto',hits:0}:null;
   if(q.move)skillUntil[q.move.slot]=Math.max(skillUntil[q.move.slot],q.at+q.move.cooldown);
  }
  else if(d.firstSnapshot!==true)v.set(x,groundHeight(x,z),z);
 }
 d.firstSnapshot=true;
 for(const e of (Array.isArray(s.events)?s.events.slice(-24):[])){
  if(!Number.isSafeInteger(e?.id)||e.id<=d.replayId||!['wind','release','hit','damage'].includes(e.phase))continue;
  d.replayId=e.id;
  const q=d.seats.get(e.seat);
  if(q&&Number.isInteger(e.slot)&&e.slot>=0&&e.slot<=2&&Number.isFinite(e.t)&&chrono-e.t<1.3&&e.phase!=='damage'){
   const p={x:d.x+practiceNumber(e.x,-d.rx,d.rx),z:d.z+practiceNumber(e.z,-d.rz,d.rz)};
   practiceEmit(q,{...practiceBook(q)[e.slot],slot:e.slot},e.phase,q.sp.position,p,q.point);
  }
 }
 if(s.winner==='a'||s.winner==='b')practiceFinish(s.winner);
 practiceHUD();return true;
}
function practiceChangeSize(){
 const size=Number($('practiceSize').value),item=$('practiceLayout'),selected=item.value;
 item.replaceChildren(...PRACTICE_MODES[PRACTICE_SIZES.indexOf(size)].map((name,i)=>new Option(name,String(i))));
 if(['0','1','2'].includes(selected))item.value=selected;
}
function openPracticeSetup(){
 if(practice||practiceBusy||gallery||showcase)return;
 const sel=$('practiceRival');if(!sel.options.length)for(const [id,name] of listHD())sel.add(new Option(name,id));
 sel.value=appearanceHD().id==='spanish_f'?'m_h':'spanish_f';
 $('practiceWeapon').checked=appearanceHD().slots.weapon;$('practiceSkin').checked=appearanceHD().skin;$('practiceNote').textContent='';
 practiceChangeSize();setMenu(false);held.clear();pointer.x=pointer.y=0;$('practiceSetup').hidden=false;$('practiceSize').focus();
}
function practiceMenuOptions(){return {size:Number($('practiceSize').value),layout:Number($('practiceLayout').value),rival:$('practiceRival').value,weapon:$('practiceWeapon').checked,skin:$('practiceSkin').checked,rivalWeapon:$('practiceRivalWeapon').checked,rivalSkin:$('practiceRivalSkin').checked};}
function installPractice(){
 $('practiceMenu').onclick=openPracticeSetup;
 $('practiceSize').onchange=practiceChangeSize;
 $('practiceCancel').onclick=()=>{$('practiceSetup').hidden=true;$('menu').focus();};
 $('practiceFight').onclick=async()=>{if(!await openPractice(practiceMenuOptions()))$('practiceSetup').hidden=false;};
 $('practiceAgain').onclick=()=>{if(practice&&!practice.guest)void openPractice(practice.config);};
 $('practiceExit').onclick=()=>{void closePractice();};
 const api={start:openPractice,stop:closePractice,snapshot:practiceSnapshot,command:practiceCommand,release:practiceRelease,applySnapshot:practiceApplySnapshot,options:practiceMenuOptions,setup:openPracticeSetup,
  active:()=>practice?{guest:practice.guest,roundId:practice.config.roundId,localSeat:practice.me.id,size:practice.config.size,waiting:practice.awaiting,outcome:practice.outcome}:null};
 window.NewenArenaTeams=Object.freeze(api);
 if(testing)window.NewenLocalDuel={start:openPractice,stop:closePractice,state:()=>practice&&{
  player:practice.config.player,rival:practice.config.rival,playerHp:hp,rivalHp:(practiceNearest(practice.me)||practice.units.find(x=>x.team!==practice.me.team)).hp,
  config:{size:practice.config.size,layout:practice.config.layout,player:practice.config.player,rival:practice.config.rival,weapon:practice.config.weapon,skin:practice.config.skin,rivalWeapon:practice.config.rivalWeapon,rivalSkin:practice.config.rivalSkin},
  a:{x:pos.x,z:pos.z,pose:anim.row,col:anim.col},
  b:(()=>{const q=practiceNearest(practice.me)||practice.units.find(x=>x.team!==practice.me.team);return {x:q.sp.position.x,z:q.sp.position.z,pose:q.anim.row,col:q.anim.col};})(),
  book:activePowers().map(x=>x.label),rivalBook:powersFor(practice.config.rival).map(x=>practiceMove(x,practice.config.rivalWeapon).label),
  at:chrono,log:practice.log.slice(),outcome:practice.outcome,
  title:practiceFormat(practice.config.size,practice.config.layout),units:practice.units.map(q=>({id:q.id,hp:q.hp,mode:q.mode,pending:!!q.pending}))
 }};
}
