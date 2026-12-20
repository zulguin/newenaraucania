const test=require("node:test");
const assert=require("node:assert/strict");
const {native,pick,start,version}=require("./nuevo-aviso-android.js");
const feed="https://api.github.com/repos/zulguin/newenaraucania/releases?per_page=15";
const root="https://github.com/zulguin/newenaraucania/releases/download/";
function row(v,extra={},asset={}){
 const name="Newen-Araucania-"+v+"-beta-debug.apk";
 return {draft:false,prerelease:false,tag_name:"v"+v,assets:[{state:"uploaded",name,browser_download_url:root+"v"+v+"/"+name,...asset}],...extra};
}
function mock(origin="https://localhost",platform="android",isNative=true,fn=async()=>response([])){
 const net=[], browser=[], timers=new Map();
 let id=0;
 class E{
  constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={};this.listeners={};}
  append(...kids){for(const k of kids){this.children.push(k);k.parent=this;}}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
  setAttribute(k,v){this[k]=v;}
  addEventListener(k,v){this.listeners[k]=v;}
  removeEventListener(k){delete this.listeners[k];}
  click(isTrusted){const e={isTrusted,defaultPrevented:false,preventDefault(){this.defaultPrevented=true}};this.listeners.click?.(e);return e;}
 }
 const body=new E("body"),doc=new E("document");
 doc.body=body;doc.hidden=false;doc.getElementById=id=>body.children.find(x=>x.id===id);
 doc.createElement=tag=>new E(tag);
 const w=new E("window");
 Object.assign(w,{document:doc,location:{origin},navigator:{onLine:true},AbortController,Capacitor:{getPlatform:()=>platform,isNativePlatform:()=>isNative,Plugins:{Browser:{open(o){browser.push(o.url)}}}},fetch:async(url,options)=>{net.push({url,options});return fn(url,options)}});
 w.setTimeout=(cb,ms)=>{timers.set(++id,{cb,ms,periodic:false});return id};
 w.setInterval=(cb,ms)=>{timers.set(++id,{cb,ms,periodic:true});return id};
 w.clearTimeout=w.clearInterval=i=>timers.delete(i);
 return {w,net,browser,timers,body,panel:()=>doc.getElementById("newen-update-notice")};
}
const response=(rows,patch={})=>({ok:true,headers:{get:()=>null},text:async()=>JSON.stringify(rows),...patch});
test("numeric epoch and strict formatting; compare numerically, not lexically",()=>{
 assert.deepEqual(version("317.18.381"),{epoch:317018381,label:"317.18.381"});
 for(const s of ["v317.18.381","317.18.0381","317.018.381","317.18.1000","317.18.381-qa","v1","9999.1.1"])assert.equal(version(s),null);
 assert.equal(pick([row("317.19.1"),row("317.18.999")],"317.18.381").label,"317.19.1");
});
test("picks newest stable uploaded official canonical APK only",()=>{
 assert.equal(pick([row("317.18.390",{draft:true}),row("317.18.391",{prerelease:true}),row("317.18.392",{prerelease:undefined}),row("317.18.393",{}, {browser_download_url:"https://example.invalid/a.apk"}),row("317.18.394",{}, {browser_download_url:root+"v317.18.394/Newen-Araucania-317.18.394-beta-debug.apk?token=1"}),row("317.18.395",{}, {state:"new"}),row("317.18.396",{}, {name:"alternate.apk"}),row("317.18.397",{tag_name:"317.18.397"}),row("317.18.382")],"317.18.381").label,"317.18.382");
 assert.equal(pick([row("317.18.380"),row("317.18.381")],"317.18.381"),null);
 assert.equal(pick({},"317.18.381"),null);
});
test("online native boot not blocked; offer opens Browser only from a trusted tap",async()=>{
 const o=mock(undefined,undefined,undefined,async()=>response([row("317.18.382")]));
 const api=start(o.w,"317.18.381");
 assert.equal(o.net.length,0);
 assert.equal(o.panel(),undefined);
 assert.equal([...o.timers.values()].some(x=>x.ms===2000),true);
 assert.equal((await api.check()).label,"317.18.382");
 assert.equal(o.panel().children[0].textContent,"Actualización disponible: 317.18.382");
 assert.equal(o.net[0].url,feed);assert.equal(o.net[0].options.redirect,"error");assert.equal(o.net[0].options.credentials,"omit");
 const link=o.panel().children[2];
 assert.equal(link.href,root+"v317.18.382/Newen-Araucania-317.18.382-beta-debug.apk");
 assert.equal(o.browser.length,0);
 assert.equal(link.click(false).defaultPrevented,true);
 assert.equal(o.browser.length,0);
 assert.equal(link.click(true).defaultPrevented,true);
 assert.deepEqual(o.browser,[link.href]);
 o.panel().children[3].click(true);
 assert.equal(o.panel(),undefined);
 await api.check();assert.equal(o.net.length,1);
 api.stop();assert.equal(o.timers.size,0);
});
test("not in any web, non-Android, or different origin context",async()=>{
 for(const args of [["https://example.invalid","android",true],["https://localhost","web",false],["https://localhost","ios",true],["http://localhost","android",true],["https://localhost:444","android",true]]){
  const o=mock(...args);assert.equal(native(o.w),false);assert.equal(start(o.w,"317.18.381"),null);assert.equal(o.net.length+o.timers.size,0);
 }
});
test("offline or background never calls release feed; check resumes on visible online",async()=>{
 const o=mock(undefined,undefined,undefined,async()=>response([row("317.18.382")]));
 o.w.navigator.onLine=false;const api=start(o.w,"317.18.381");
 assert.equal(await api.check(),null);assert.equal(o.net.length,0);
 o.w.navigator.onLine=true;o.w.document.hidden=true;
 assert.equal(await api.check(),null);assert.equal(o.net.length,0);
 o.w.document.hidden=false;
 assert.equal((await api.check()).label,"317.18.382");
});
test("404, network rejection, malformed JSON, and large responses do not affect game",async()=>{
 for(const handler of [async()=>{throw Error("offline")},async()=>response([],{ok:false}),async()=>response([],{text:async()=>"{fail"}),async()=>response([],{headers:{get:()=>2000000},text:async()=>{throw Error("oversize was read")}}),async()=>response([],{text:async()=>"x".repeat(1000001)})]){
  const o=mock(undefined,undefined,undefined,handler);const api=start(o.w,"317.18.381");
  assert.equal(await api.check(),null);assert.equal(o.panel(),undefined);
 }
});
test("finite asynchronous request abort timeout, no offer and no uncaught rejection",async()=>{
 const o=mock(undefined,undefined,undefined,(_,q)=>new Promise((resolve,reject)=>q.signal.addEventListener("abort",()=>reject(Error("timed out")))));
 const api=start(o.w,"317.18.381"), result=api.check();
 const timeout=[...o.timers.values()].find(x=>x.ms===6500);
 assert.ok(timeout);timeout.cb();
 assert.equal(await result,null);
 assert.equal(o.panel(),undefined);
});
test("manual statuses always show the fixed official site; link opens only on trusted gesture",async()=>{
 const home="https://zulguin.github.io/newenaraucania/";
 const o=mock(undefined,undefined,undefined,async()=>response([row("317.18.382"),row("317.18.383",{prerelease:true})]));
 const api=start(o.w,"317.18.382");
 const panel=()=>o.w.document.getElementById("newen-update-manual");
 assert.equal(await api.manual(1),"current");
 assert.equal(panel().children[0].textContent,"Newen updates");
 assert.equal(panel().children[1].children[0].href,home);
 assert.equal(panel().children[1].children[0].textContent,"Official Newen website");
 assert.equal(panel().children[2].textContent,"No newer update is available.");
 assert.equal(o.net.length,1);
 assert.equal(o.browser.length,0);
 assert.equal(panel().children[1].children[0].click(false).defaultPrevented,true);
 assert.equal(o.browser.length,0);
 panel().children[1].children[0].click(true);
 assert.deepEqual(o.browser,[home]);
 o.w.navigator.onLine=false;
 assert.equal(await api.manual(3),"offline");
 assert.equal(panel().children[2].textContent,"没有网络连接。");
 assert.equal(panel().children[1].children[0].href,home);
 assert.equal(o.net.length,1);
 for(const reply of [async()=>response({}),async()=>response([],{ok:false}),async()=>{throw Error("network down")}]) {
  const f=mock(undefined,undefined,undefined,reply);
  assert.equal(await start(f.w,"317.18.382").manual(4),"failed");
  const panel=f.w.document.getElementById("newen-update-manual");
  assert.equal(panel.children[0].textContent,"Newen のアップデート");
  assert.equal(panel.children[1].children[0].href,home);
  assert.equal(panel.children[2].textContent,"アップデートを確認できませんでした。");
 }
});
test("manual joins automatic request; site and installer are separate and pinned",async()=>{
 let release;
 const o=mock(undefined,undefined,undefined,()=>new Promise(res=>release=res));
 const api=start(o.w,"317.18.382"),scheduled=api.check(),button=api.manual(0);
 const panel=()=>o.w.document.getElementById("newen-update-manual");
 assert.equal(o.net.length,1);
 release(response([row("317.18.383")]));
 assert.equal((await scheduled).label,"317.18.383");
 assert.equal(await button,"available");
 assert.equal(o.browser.length,0);
 assert.match(panel().children[2].textContent,/Android te pedirá confirmación/);
 const download=panel().children[3];
 assert.equal(download.click(false).defaultPrevented,true);
 assert.equal(o.browser.length,0);
 download.click(true);
 assert.deepEqual(o.browser,[root+"v317.18.383/Newen-Araucania-317.18.383-beta-debug.apk"]);
 panel().children[4].click(true);
 assert.equal(panel(),undefined);
 assert.equal(await api.manual(),"available");
 assert.equal(o.net.length,1);
 o.w.location.origin="https://example.invalid";
 assert.equal(await api.manual(),"failed");
});
