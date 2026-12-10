// Original overlay art on Newen's existing animation frames. The three reference images are not bundled.
function arenaSpectralCoat(c,original,row,mount){
 const p=c.getContext("2d",{willReadFrequently:true}),w=c.width,h=c.height;
 const nw=mount.cols||1,nh=mount.rows||1,cw=w/nw,ch=h/nh;
 const frames=mount.id==="arena-dragon"?[
  [[.772,.318],[.540,.58],[[.354,.797],[.422,.803],[.550,.804],[.633,.803]]],
  [[.801,.420],[.538,.602],[[.373,.813],[.491,.812],[.635,.812],[.720,.814]]],
  [[.824,.327],[.587,.518],[[.348,.712],[.423,.668],[.637,.662],[.721,.613]]],
  [[.826,.514],[.551,.640],[[.389,.804],[.468,.807],[.655,.815],[.762,.819]]]
 ]:null;
 const img=p.getImageData(0,0,w,h),d=img.data,alpha=new Uint8Array(w*h);
 for(let i=0;i<alpha.length;i++)alpha[i]=d[i*4+3];
 for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
  const i=y*w+x,k=i*4,a=alpha[i];
  if(a<30)continue;
  const outer=Math.min(alpha[i-2],alpha[i+2],alpha[i-2*w],alpha[i+2*w])<60, frame=Math.floor(x/cw)%nw,yr=(y%ch)/ch,xr=(x%cw)/cw;
  const wing=frames&&yr<frames[frame][1][1]-.09&&xr<frames[frame][0][0]-.12;
  let lum=(d[k]*.18+d[k+1]*.47+d[k+2]*.35)/255;
  if(mount.id==="arena-caballo"){lum=Math.min(1,lum*.87+.18);d[k+3]=Math.round(a*(outer?.98:.79));}
  if(wing){lum=Math.min(1,lum*1.05+.21);d[k+3]=Math.round(a*(outer?.97:.76));}
  for(let j=0;j<3;j++){
   const tint=row.tone[j];
   d[k+j]=Math.min(255,Math.round(outer?118+tint*.53:lum*(tint*.65+99)+tint*.1));
  }
 }
 p.putImageData(img,0,0);
 const ink=mount.id==="arena-puma"?"#b1fff2":mount.id==="arena-caballo"?"#edfbff":"#b8f8ff";
 const shade=mount.id==="arena-dragon"?"#263c5b":mount.id==="arena-caballo"?"#364667":"#193c3d";
 function poly(points,fill,stroke,width=2.6){
  p.beginPath();for(let n=0;n<points.length;n++){const [x,y]=points[n];if(n)p.lineTo(x,y);else p.moveTo(x,y);}p.closePath();
  if(fill){p.fillStyle=fill;p.fill();}if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke();}
 }
 function path(pts,color,width=2.6){
  p.beginPath();for(let n=0;n<pts.length;n++){const [x,y]=pts[n];if(n)p.lineTo(x,y);else p.moveTo(x,y);}p.strokeStyle=color;p.lineWidth=width;p.stroke();
 }
 function pearl(x,y,r,col){p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fillStyle=col;p.fill();}
 function bracer(x,y,ww,hh,angle=0){
  p.save();p.translate(x,y);p.rotate(angle);
  poly([[-ww*.55,-hh*.40],[-ww*.20,-hh*.48],[ww*.55,-hh*.45],[ww*.42,hh*.32],[0,hh*.48],[-ww*.55,hh*.30]],shade,ink,Math.max(1.5,ww*.08));
  path([[-ww*.38,-hh*.10],[0,-hh*.18],[ww*.38,-hh*.11]],row.trim,Math.max(1.25,ww*.06));
  path([[-ww*.35,hh*.24],[-ww*.04,hh*.30],[ww*.29,hh*.19]],row.trim,Math.max(1.2,ww*.05));
  pearl(0,0,ww*.08,ink);p.restore();
 }
 for(let r=0;r<nh;r++)for(let f=0;f<nw;f++){
  p.save();p.translate(f*cw,r*ch);p.scale(cw/650,ch/400);p.lineJoin="round";p.lineCap="round";
  if(frames){
   const [[hx,hy],[sx,sy],legs]=frames[f];
   p.save();p.translate(hx*650,hy*400);
   poly([[-18,-14],[6,-14],[25,-3],[20,5],[6,-1],[-4,11],[-17,9],[-23,1]],shade,ink,2.8);
   path([[-15,2],[-3,-8],[7,-9],[18,-4]],row.trim,2.3);pearl(2,-7,2.7,"#dcffff");
   p.restore();
   p.save();p.translate(sx*650,sy*400);
   poly([[-48,-17],[-31,-22],[-16,-14],[14,-15],[27,-23],[39,-16],[29,-4],[28,17],[4,26],[-27,18],[-36,11]],shade,ink,3.1);
   path([[-44,-12],[-25,-8],[18,-8],[32,-15]],row.trim,3);
   path([[2,2],[9,7],[1,16],[-7,7],[2,2]],row.trim,2.5);p.restore();
   legs.forEach(([x,y],i)=>bracer(x*650,y*400,16,18,i%2?.35:-.18));
  }else if(mount.id==="arena-puma"){
   // The source already carries helmet, saddle and four greaves. Light the trim and add runes to the leather.
   path([[546,49],[568,39],[587,38],[606,47],[622,58]],ink,3);
   path([[239,100],[280,120],[338,123],[403,106],[420,91]],ink,3);
   path([[220,167],[254,205],[287,216],[313,216],[341,181],[363,167],[401,167]],row.trim,3);
   const spots=[[440,108,13],[440,144,15],[421,178,10],[164,148,11],[151,177,8],[127,215,10],[496,99,8]];
   for(const [x,y,rad] of spots){
    p.strokeStyle=ink;p.lineWidth=2.2;p.beginPath();p.arc(x,y,rad,0,Math.PI*1.57);p.stroke();pearl(x,y,2.7,"#e4ffff");
   }
   for(const [x,y] of [[145,323],[234,324],[440,325],[495,322]])pearl(x-5,y,2.5,ink);
  }else{
   // Original bridle and saddle remain; add a crescent to the brow and spectral metal to all four legs.
   path([[563,47],[574,37],[589,31],[601,45]],ink,3);
   path([[253,116],[274,136],[319,142],[349,138],[362,116]],ink,3);
   path([[182,229],[230,242],[267,232],[280,214]],row.trim,3);
   for(const [x,y,angle] of [[101,347,-.22],[223,348,-.50],[422,351,.04],[513,347,-.27]])bracer(x,y,28,27,angle);
  }
  p.restore();
 }
 // Preserve the transparent bounds including atlas gutters, so the pose clips still match.
 p.globalCompositeOperation="destination-in";p.drawImage(original,0,0,w,h);p.globalCompositeOperation="source-over";
}
