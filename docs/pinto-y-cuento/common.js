const root=new URL('.',document.currentScript.src),sheets=['animales','cosas'].map(s=>{let im=new Image();im.src=new URL(s+'.png',root);return im})
const ready=Promise.all(sheets.map(im=>im.decode()))
const colors=['#ffe4b8','#d5efe8','#e7e1ff','#ffd8d2','#fceab8','#d7effc','#ffdfeb','#daf0ce','#ffe5b5']
function picture(i){return '<canvas width="320" height="320" data-i="'+i+'" role="img" aria-label="'+names[i]+'"></canvas>'}
function paper(i){return '<div class="paper" style="--bg:'+colors[i]+'">'+picture([16,1,9,13,15,2,24,8,26][i])+'</div>'}
function drawAll(){ready.then(()=>document.querySelectorAll('[data-i]').forEach(el=>draw(el,+el.dataset.i)))}
function draw(el,i){
 const k=i>>4,r=i>>2&3,j=i%4,x=(k?[[0,316,623,940,1254],[0,304,628,942,1254],[0,316,621,933,1254],[0,310,624,935,1254]]:[[0,314,619,937,1254],[0,316,624,930,1254],[0,306,617,944,1254],[0,291,598,891,1254]])[r],y=k?[0,340,671,973,1254]:[0,314,631,940,1254],w=x[j+1]-x[j],h=y[r+1]-y[r],d=el.width,z=(d-10)/Math.max(w,h),ctx=el.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,d,d);ctx.drawImage(sheets[k],x[j],y[r],w,h,(d-w*z)/2,(d-h*z)/2,w*z,h*z)
}
