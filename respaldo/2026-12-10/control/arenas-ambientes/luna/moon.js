// Distant cyan-gray moon outside the arena. The emissive stone and reflected
// moonlight are baked locally; no changing light rigs, damage, or cover.
function patioLunaSantuario(a){
 if(a.config.size!==5||a.config.layout!==2)return;
 const c=document.createElement("canvas");c.width=c.height=128;
 const g=c.getContext("2d");
 const haze=g.createRadialGradient(64,61,15,64,61,58);
 haze.addColorStop(0,"#9eacd969");haze.addColorStop(.46,"#9eacd929");
 haze.addColorStop(1,"#a1baf200");
 g.fillStyle=haze;g.fillRect(0,0,128,128);
 const disc=g.createRadialGradient(51,48,1,65,62,33);
 disc.addColorStop(0,"#e8e5dd");disc.addColorStop(.65,"#bfc7da");disc.addColorStop(1,"#8394b7");
 g.fillStyle=disc;g.beginPath();g.arc(64,61,31,0,Math.PI*2);g.fill();
 g.save();g.beginPath();g.arc(64,61,30,0,Math.PI*2);g.clip();
 for(const [x,y,r,p] of [[54,50,9,.16],[72,52,6,.18],[58,67,11,.25],[72,75,8,.20],[78,63,6,.13],[49,65,5,.12],[67,41,4,.15],[58,81,5,.13]]){
  g.fillStyle="rgba(79,99,141,"+p+")";g.beginPath();g.ellipse(x,y,r,r*.63,-.26,0,Math.PI*2);g.fill();
 }
 g.restore();
 const tex=new ce(c);tex.colorSpace=Ut;tex.generateMipmaps=false;tex.minFilter=et;
 const mat=new Ht({map:tex,transparent:true,depthWrite:false,side:yt,toneMapped:false});
 const moon=arenaBioMesh(a,new ot(new Ii(1,1),mat)),ray=new b();
 // Background-only composition over the corner, clear of the central HUD.
 // The projected position follows the camera without a CSS layer or interaction.
 moon.frustumCulled=false;moon.renderOrder=1;
 moon.onBeforeRender=(_,scene,cam)=>{
  const distance=26, w=2*Math.tan((cam.fov||45)*Math.PI/360)*distance*.175;
  ray.set(-.785,.67,.5).unproject(cam).sub(cam.position).normalize();
  moon.position.copy(cam.position).addScaledVector(ray,distance);
  moon.quaternion.copy(cam.quaternion);moon.scale.set(w,w,1);moon.updateMatrixWorld(true);
 };
 moon.addEventListener("removed",()=>tex.dispose());
 a.lunaSantuario={moon};
}
