// Rabbit-specific motion. World-space plans stay locked after the warning first shows.
const rabbitAtlasSide=Object.freeze([-1,-1,-1,-1,1,1,1,1,1,1,1,-1,1,-1,-1,0,0,-1,0,0,0,-1,0,0]);
const rabbitMeleeReach=2.92;
function rabbitFacing(t,aim,origin=t.sp.position){
 const side=rumboPantallaEntre(origin,aim,t.rabbitSide??-1,.06);
 t.rabbitSide=side;return side;
}
function rabbitPose(t,cols,a){
 const plan=t.rabbitPlan, stage=t.rabbitMotion||"idle";
 let row,frame,look;
 if(t.hp<=0){
  row=5;frame=Math.min(3,Math.max(0,Math.floor((pA-t.down)*5)));look=t.rabbitSide??-1;
 }else if((stage==="wind"||stage==="air"||stage==="land")&&plan){
  row=1;frame=stage==="wind"?0:stage==="air"?(t.rabbitLift>.55?2:1):3;
  look=rabbitFacing(t,plan.center,plan.origin);
 }else{
  row=0;frame=t.hit>0?3:Math.min(3,Math.max(0,a));look=rabbitFacing(t,W);
 }
 const native=rabbitAtlasSide[row*cols+frame]||0;
 return {row,frame,mirror:native?look*native:1,look,native,lift:t.rabbitLift||0,stage};
}
function rabbitTick(t,dt,inRange){
 if(t.hp<=0||!it&&(!ve.armed(t.quest)||go()!==t.quest)){
  t.clock=0;t.phase=false;t.rabbitMotion="idle";t.rabbitPlan=null;t.rabbitLift=0;ee(t);return;
 }
 if(!t.rabbitHome)t.rabbitHome={x:t.sp.position.x,z:t.sp.position.z};
 if(!inRange&&!t.warning&&!t.phase){t.clock=0;t.rabbitLift=0;t.rabbitMotion="idle";return;}
 const wind=Ss.agua.windup,rest=Ss.agua.rest,trigger=.24,landing=trigger+wind;
 t.clock+=dt;
 if(t.clock>=trigger&&!t.warning&&!t.phase){
  const home=t.rabbitHome,hx=W.x-home.x,hz=W.z-home.z,r=Math.hypot(hx,hz);
  const k=r>6?6/r:1, target={x:home.x+hx*k,z:home.z+hz*k};
  const plan={...KB("agua",t.sp.position,target),caption:t.quest.warning,fx:"agua"};
  t.rabbitPlan=plan;t.rabbitMotion="wind";t.rabbitLift=0;
  $S(t,plan);
 }
 if(t.warning){
  const plan=t.warning.plan;
  Me.advance(t,plan,t.warning,t.clock,landing);
  const elapsed=Math.max(0,Math.min(1,(t.clock-(landing-.31))/.31));
  t.rabbitMotion=elapsed>0?"air":"wind";
  if(elapsed>0){
   const x=plan.origin.x+(plan.center.x-plan.origin.x)*elapsed,z=plan.origin.z+(plan.center.z-plan.origin.z)*elapsed;
   t.sp.position.set(x,yA(x,z),z);t.rabbitLift=Math.sin(Math.PI*elapsed)*1.04;
  }
  if(t.clock>=landing){
   const {x,z}=plan.center;
   t.sp.position.set(x,yA(x,z),z);t.rabbitMotion="land";t.rabbitLift=0;
   if(!Me.play(t,plan,"hit"))pp(t,plan,{center:plan.center});
   ct.impact("agua",x,z,tt<40?6:13);
   const hit=plan.impacts(W),before=fA;
   if(hit)fA=Math.max(it&&At?.auto?1:0,fA-(t.quest.rabbitDamage||Ss.agua.damage));
   t.rabbitLanding={x,z,radius:plan.radius,hit,before,after:fA};
   zn(t,pA);PE(t);t.phase=true;ee(t);
   if(fA===0){
    if(it)sh(false);
    else {
     t.sp.position.set(t.rabbitHome.x,yA(t.rabbitHome.x,t.rabbitHome.z),t.rabbitHome.z);
     t.rabbitPlan=null;t.rabbitMotion="idle";
     mp(t);
    }
    return;
   }
  }
 }
 if(t.phase&&t.clock>landing+.18)t.rabbitMotion="idle";
 if(t.phase&&t.clock>=landing+rest){t.clock=0;t.phase=false;t.rabbitMotion="idle";t.rabbitPlan=null;}
}
function rabbitAttack(target,move,origin){
 if(!target?.quest?.rabbit||move.mechanic!=="melee")return null;
 const p=target.sp.position, dx=p.x-origin.x,dz=p.z-origin.z,dist=Math.hypot(dx,dz);
 if(dist<.05)return null;
 return {target,dx:dx/dist,dz:dz/dist,dist};
}
function rabbitContact(attack,source){
 const p=attack.target.sp.position,dx=p.x-source.x,dz=p.z-source.z,dist=Math.hypot(dx,dz);
 const ahead=dx*attack.dx+dz*attack.dz>=-.03;
 const hit=!!attack.target.hp&&dist<=rabbitMeleeReach&&ahead;
 const reach=Math.min(2.16,Math.max(.22,dist-.76));
 const k=dist>1e-4?1/dist:0;
 const x=source.x+(ahead?dx*k:attack.dx)*reach,z=source.z+(ahead?dz*k:attack.dz)*reach;
 return {hit,dist,end:{x,y:yA(x,z)+.85,z}};
}
