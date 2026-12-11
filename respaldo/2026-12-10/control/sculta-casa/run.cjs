const a=require('node:assert/strict'),fs=require('node:fs');
const m=new WebAssembly.Module(fs.readFileSync(0));a.deepEqual(WebAssembly.Module.imports(m),[]);
const w=new WebAssembly.Instance(m,{}).exports,id=w.sculta_session_new();
function utf(s,cb){const b=Buffer.from(s),p=w.sculta_alloc(b.length);try{new Uint8Array(w.memory.buffer,p,b.length).set(b);return cb(p,b.length);}finally{w.sculta_dealloc(p,b.length)}}
function res(){const b=Buffer.from(new Uint8Array(w.memory.buffer,w.sculta_result_ptr(),w.sculta_result_len()));if(w.sculta_result_is_err())throw Error(b.toString());return b;}
utf(fs.readFileSync(process.argv[2],'utf8').trim(),(p,n)=>w.sculta_session_eval(id,p,n,0,1));JSON.parse(res());
w.sculta_session_export_scene(id);const b=res();a.equal(b.toString('ascii',0,4),'glTF');a.equal(b.readUInt32LE(4),2);a.equal(b.readUInt32LE(8),b.length);fs.writeFileSync('casa.glb',b);
for(const view of ['front','iso','quad']){utf(view,(p,n)=>w.sculta_session_export_scene_png_view(id,p,n,512));const r=res();a.equal(r.toString('hex',0,8),'89504e470d0a1a0a');fs.writeFileSync(view+'.png',r);}
