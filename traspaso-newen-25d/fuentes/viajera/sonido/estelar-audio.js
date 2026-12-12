// Newen: motivos propios para la Viajera. Síntesis corta, sin canciones ni archivos ajenos.
function estelarTintineo(ctx,bus,noise,cue){
 const family=cue.family;
 if(!family?.startsWith('viajera-'))return false;
 const k=family.slice(8), at=Math.max(ctx.currentTime,cue.time), pan=Math.max(-.73,Math.min(.73,cue.pan||0));
 const root=ctx.createGain(), side=ctx.createGain(), level=cue.ulti?1.06:1;
 root.gain.value=.78*level; side.gain.value=.32*level;
 root.connect(bus);side.connect(bus);let live=0;
 const clamp=x=>Math.max(-.95,Math.min(.95,x));
 const freq=m=>440*2**((m-69)/12);
 const attach=(g,bus,where)=>{if(!ctx.createStereoPanner){g.connect(bus);return null;}const u=ctx.createStereoPanner();u.pan.value=clamp(where);g.connect(u).connect(bus);return u;};
 function envelope(g,b,a,dur,attack){
  g.gain.setValueAtTime(.0001,b);
  g.gain.exponentialRampToValueAtTime(Math.max(.0002,a),b+attack);
  g.gain.exponentialRampToValueAtTime(Math.max(.00015,a*.53),b+dur*.22);
  g.gain.exponentialRampToValueAtTime(.0001,b+dur);
 }
 function tone(delay,n,a,dur,pos,type='sine',tail=1,refl=false,scale=1){
  const o=ctx.createOscillator(),g=ctx.createGain(),b=at+delay,p=freq(n)*scale;
  o.type=type;o.frequency.setValueAtTime(p,b);if(tail!==1)o.frequency.exponentialRampToValueAtTime(p*tail,b+dur*.83);
  envelope(g,b,a,dur,Math.min(.012,dur*.14));o.connect(g);const stereo=attach(g,refl?side:root,pos);
  ++live;o.start(b);o.stop(b+dur+.009);o.onended=()=>{o.disconnect();g.disconnect();stereo?.disconnect();if(--live===0){root.disconnect();side.disconnect();}};
 }
 function bell(n,delay,a,dur,s=0,echo=true){
  tone(delay,n,a,dur,pan+s);
  tone(delay,n+12,a*.32,dur*.69,pan-s,'triangle',.996);
  tone(delay,n,a*.12,dur*.53,pan+s*.68,'sine',.995,false,2.85);
  if(echo)tone(delay+.046,n,a*.45,dur*.81,-pan*.35-s*.57,'sine',.999,true,1.002);
 }
 function sweep(delay,a,dur,pos){
  const o=ctx.createBufferSource(), f=ctx.createBiquadFilter(), g=ctx.createGain(), b=at+delay;
  o.buffer=noise;f.type='bandpass';f.Q.value=1.4;
  f.frequency.setValueAtTime(880,b);f.frequency.exponentialRampToValueAtTime(2680,b+dur*.43);f.frequency.exponentialRampToValueAtTime(640,b+dur*.94);
  envelope(g,b,a,dur,Math.min(.016,dur*.13));o.connect(f).connect(g);const stereo=attach(g,root,pan+pos);
  ++live;o.start(b,.05);o.stop(b+dur+.004);o.onended=()=>{o.disconnect();f.disconnect();g.disconnect();stereo?.disconnect();if(--live===0){root.disconnect();side.disconnect();}};
 }
 if(k==='lluvia'){
  if(cue.stage==='wind'){
   bell(74,0,.084,.30,-.12);bell(79,.082,.069,.27,.19);bell(83,.174,.076,.34,-.22);
  }else{
   bell(86,0,.112,.30,.19);bell(79,.048,.073,.26,-.15,false);tone(0,43,.095,.125,pan,'sine',.53);
  }
 }else if(k==='cometa'){
  if(cue.stage==='wind'){
   sweep(0,.074,.38,-.11);bell(66,0,.063,.28,.16);bell(71,.097,.083,.31,-.15);bell(76,.207,.096,.34,.17);
  }else{
   sweep(0,.124,.39,.16);bell(85,.022,.127,.34,.20);bell(78,.083,.065,.29,-.21);tone(.015,48,.107,.18,pan,'sine',.53);
  }
 }else if(k==='constelacion'){
  if(cue.stage==='wind'){
   bell(68,0,.070,.28,-.22);bell(75,.064,.078,.33,.16);bell(82,.157,.073,.45,-.16);
  }else{
   tone(0,38,.13,.26,pan,'sine',.64);bell(70,0,.111,.42,-.22);bell(77,.055,.094,.39,.21);bell(81,.134,.090,.43,-.19);
   bell(86,.194,.071,.48,.16,false);
  }
 }else if(k==='montura'){
  if(cue.stage==='wind'){
   bell(73,0,.084,.32,-.22);bell(78,.074,.088,.36,.21);bell(85,.159,.107,.46,-.17);bell(90,.249,.072,.40,.24,false);
  }else if(cue.stage==='hit'){
   bell(82,0,.079,.23,.13);bell(73,.067,.073,.30,-.10);tone(0,49,.071,.115,pan,'sine',.65);
  }else{
   bell(cue.ulti?83:80,0,.035,.22,cue.ulti?.13:-.13,false);tone(.042,90,.020,.16,-pan*.5,'sine',.995,true);
  }
 }else if(k==='victoria'){
  bell(70,0,.083,.36,-.16);bell(75,.090,.081,.40,.18);bell(79,.191,.084,.32,-.17);
  bell(84,.329,.119,.44,.22);bell(89,.430,.084,.46,-.17);tone(.310,48,.068,.385,pan,'sine',.99);
 }else if(k==='movimiento'){
  if(cue.stage==='wind'){bell(75,0,.046,.25,-.12);bell(82,.053,.055,.29,.17);sweep(0,.044,.23,.11);}
  else if(cue.stage==='hit'){bell(82,0,.064,.23,.1);bell(77,.045,.046,.27,-.13);}
  else{bell(cue.ulti?86:81,0,.044,.24,.08,false);}
 }else{
  bell(79,0,.071,.26,-.12);bell(86,.06,.068,.33,.18);
 }
 return true;
}
