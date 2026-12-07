/* Newen 18.340. Asset lookup without a service worker, for itch.io's frame. */
(()=>{'use strict';
const index=window.Newen340PathIndex;
const root=new URL('./',location.href), fetchDirect=window.fetch.bind(window);
const im=HTMLImageElement.prototype, set=Object.getOwnPropertyDescriptor(im,'src'),
 done=Object.getOwnPropertyDescriptor(im,'complete'), decode=im.decode, attrs=Element.prototype.setAttribute;
const write=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
const pending=new WeakMap(), active=new WeakMap(), parts=new Map(), wanted=new Map(), cache=new Map();
const stats={ranges:0,whole:0,miss:0};
window.Newen340Portable={stats:()=>({...stats}),frames:true};
function info(raw){
 if(typeof raw!=='string'||!raw||raw.startsWith('data:')||raw.startsWith('blob:'))return null;
 try{
  const u=new URL(raw,document.baseURI);if(u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return null;
  return index[decodeURIComponent(u.pathname.slice(root.pathname.length))]||null;
 }catch(_){return null}
}
const jobs=[];let running=0;
function schedule(fn){return new Promise((ok,no)=>{jobs.push([fn,ok,no]);pump();})}
function pump(){while(running<12&&jobs.length){const [fn,ok,no]=jobs.shift();running++;Promise.resolve().then(fn).then(ok,no).finally(()=>{running--;pump()});}}
function part(i){
 let q=parts.get(i); if(q)return q;
 const until=()=>{
   if(parts.get(i)===q)parts.delete(i);
 };
 q=schedule(async()=>{const r=await fetchDirect(new URL('data/'+i+'.bin',root));if(!r.ok)throw Error('pack '+r.status);const bytes=await r.arrayBuffer();if(String.fromCharCode(...new Uint8Array(bytes,0,4))!=='NWN4')throw Error('unexpected pack');stats.whole++;return bytes;});
 parts.set(i,q);q.then(()=>setTimeout(until,3500),until);
 return q;
}
async function decodeRow(row){
 const [i,o,n,type,comp]=row;
 const data=await part(i);
 if(data.byteLength<o+n)throw Error('truncated asset pack');
 const b=new Blob([new Uint8Array(data,o,n)],{type});
 if(!comp)return b;
 const r=new Response(b.stream().pipeThrough(new DecompressionStream('gzip')));
 return new Blob([await r.arrayBuffer()],{type});
}
function load(row){
 const key=row[0]+':'+row[1];
 const found=cache.get(key);
 if(found){cache.delete(key);cache.set(key,found);return Promise.resolve(found);}
 let q=wanted.get(key);if(q)return q;
 q=decodeRow(row).then(blob=>{cache.set(key,blob);while(cache.size>72)cache.delete(cache.keys().next().value);return blob;});
 wanted.set(key,q);q.then(()=>wanted.delete(key),()=>wanted.delete(key));return q;
}
function toImage(node,raw){
 const old=active.get(node);if(old){URL.revokeObjectURL(old);active.delete(node);}
 pending.delete(node);
 const row=info(raw);if(!row){set.set.call(node,raw);return;}
 // Empty the old decoded image so a new texture cannot paint the wrong frame.
 node.removeAttribute('src');
 const token={raw,wait:null};pending.set(node,token);
 token.wait=load(row).then(blob=>{
  if(pending.get(node)!==token)return;
  const url=URL.createObjectURL(blob);active.set(node,url);set.set.call(node,url);token.loaded=true;
  const clean=()=>{URL.revokeObjectURL(url);if(active.get(node)===url)active.delete(node);};
  node.addEventListener('load',clean,{once:true});node.addEventListener('error',clean,{once:true});
 },()=>{
  if(pending.get(node)!==token)return;
  stats.miss++;pending.delete(node);
  node.dispatchEvent(new Event('error'));
 });
}
Object.defineProperty(im,'src',{...set,get(){const t=pending.get(this);return t?new URL(t.raw,document.baseURI).href:set.get.call(this)},set(value){toImage(this,String(value))}});
Object.defineProperty(im,'complete',{...done,get(){const t=pending.get(this);return t&&!t.loaded?false:done.get.call(this);}});
im.decode=function(){const t=pending.get(this);return t&&!t.loaded?t.wait.then(()=>decode.call(this)):decode.call(this);};
Element.prototype.setAttribute=function(k,v){if(this instanceof HTMLImageElement&&String(k).toLowerCase()==='src'&&info(String(v))){toImage(this,String(v));return;}return attrs.call(this,k,v);};
function upgrade(n){
 if(n.tagName==='IMG'&&n.hasAttribute('data-n340-src')){
  const raw=n.getAttribute('data-n340-src');n.removeAttribute('data-n340-src');toImage(n,raw);
 }
 for(const e of n.querySelectorAll?.('img[data-n340-src]')||[]){
  const raw=e.getAttribute('data-n340-src');e.removeAttribute('data-n340-src');toImage(e,raw);
 }
}
if(write?.set){
 Object.defineProperty(Element.prototype,'innerHTML',{...write,set(value){
  if(typeof value==='string'&&/<img\b/i.test(value)){
   value=value.replace(/<img\b[^>]*>/gi,t=>t.replace(/\bsrc\s*=\s*(["'])([^"']+)\1/i,(all,q,path)=>info(path)?'data-n340-src='+q+path+q:all));
   write.set.call(this,value);upgrade(this);return;
  }
  write.set.call(this,value);
 }});
}
const sc=HTMLScriptElement.prototype, scsrc=Object.getOwnPropertyDescriptor(sc,'src');
Object.defineProperty(sc,'src',{...scsrc,set(value){
 const row=info(String(value));
 if(!row||!row[3].startsWith('text/javascript')){scsrc.set.call(this,value);return;}
 // Set a harmless inline body while the packed script is fetched. A script tag inserted
 // with no src or source does not run until the resolved src is assigned.
 load(row).then(blob=>{
  const url=URL.createObjectURL(blob),clear=()=>URL.revokeObjectURL(url);
  this.addEventListener('load',clear,{once:true});this.addEventListener('error',clear,{once:true});
  scsrc.set.call(this,url);
 },()=>this.dispatchEvent(new Event('error')));
}});
window.fetch=function(input,init){
 const raw=typeof input==='string'?input:input instanceof URL?input.href:input?.url;
 const row=info(raw);if(!row||(init?.method||input?.method||'GET').toUpperCase()!=='GET')return fetchDirect(input,init);
 return load(row).then(blob=>new Response(blob,{headers:{'Content-Type':row[3]}}));
};
})();
