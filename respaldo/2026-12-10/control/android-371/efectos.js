/* Newen: depth around the existing localized attack transients. */
const ambienteFxPerfiles = {
 water:[420,2300,.27,.115], raven:[740,3250,.19,.095], hex:[310,1180,.25,.105],
 earth:[68,620,.24,.14], blade:[1550,5900,.105,.086], mending:[870,2900,.29,.095],
 fire:[190,3300,.31,.13], frost:[1530,6200,.23,.095], wind:[470,3150,.19,.087],
 bolt:[850,4700,.17,.12], powder:[120,2500,.23,.13], arrow:[1000,4900,.12,.078],
 blunt:[106,1250,.15,.095], serpent:[185,1250,.26,.12], human:[240,1150,.24,.10],
 wing:[190,1750,.20,.11]
};
const ambienteFxCache = new WeakMap();
function ambienteFxEstereo(ctx,bus,cue,when){
 const key=ambienteFxPerfiles[cue.family]?cue.family:"blade";
 const [low,high,decay,level]=ambienteFxPerfiles[key];
 let store=ambienteFxCache.get(ctx);
 if(!store){store=new Map();ambienteFxCache.set(ctx,store);}
 let b=store.get(key);
 if(!b){
   const rate=ctx.sampleRate,len=Math.ceil(rate*(decay+.065));
   b=ctx.createBuffer(2,len,rate);
   const lo=1-Math.exp(-2*Math.PI*low/rate),hi=1-Math.exp(-2*Math.PI*Math.min(high,rate*.42)/rate);
   for(let ch=0;ch<2;ch++){
     const out=b.getChannelData(ch);
     let rng=142017+(ch+1)*43507+key.split("").reduce((s,x)=>s*13+x.charCodeAt(0),0),s1=0,s2=0;
     for(let n=0;n<len;n++){
       const t=n/rate,lag=ch?.022:.012,u=Math.max(0,t-lag);
       rng=(Math.imul(rng,1664525)+1013904223)|0;
       const white=rng/2147483648;
       s1+=hi*(white-s1); s2+=lo*(s1-s2);
       const detail=key==="bolt"||key==="fire"||key==="powder"?(.63+.37*Math.cos(2*Math.PI*(42+ch*9)*u)):1;
       const reflections=1+.36*Math.exp(-((u-.046-ch*.017)**2)/.00006);
       const env=Math.min(1,u/.022)*Math.exp(-u/(decay*.37))*Math.min(1,(len-n)/(rate*.041));
       out[n]=(s1-s2)*detail*reflections*env;
     }
   }
   store.set(key,b);
 }
 const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;
 const intensity=cue.stage==="wind"?.57:cue.stage==="hit"?1.21:cue.stage==="boss"?1.35:.87;
 g.gain.value=level*intensity*(cue.ulti?1.12:1);
 src.connect(g).connect(bus);src.start(when);
 src.onended=()=>{src.disconnect();g.disconnect();};
}
