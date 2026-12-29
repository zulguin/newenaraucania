'use strict';
// Same Electron/NSIS identity, file-origin entry and user-data path as the .378 family.
// No app.setPath, clearStorageData, auto installer or renderer node integration.
const {app,BrowserWindow,Menu,dialog,shell,ipcMain}=require('electron');
const fs=require('node:fs/promises');
const crypto=require('node:crypto');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const HOME='https://zulguin.github.io/newenaraucania/';
const FEED='https://api.github.com/repos/zulguin/newenaraucania/releases?per_page=30';
const ROOT='https://github.com/zulguin/newenaraucania/releases/';
const game=path.join(__dirname,'web','index.html');
const gameURL=pathToFileURL(game).href;
// Fixed local clip IPC only. Never takes a path, never writes a file, and
// refuses any caller other than the application's original top level URL.
ipcMain.handle('newen:readIntro654',async(event)=>{
 const frame=event.senderFrame;
 if(!frame||frame!==event.sender.mainFrame||frame.url.toLowerCase()!==gameURL.toLowerCase())throw Error('Unexpected clip origin');
 const p=app.isPackaged?path.join(process.resourcesPath,'app.asar.unpacked','web','intro653','intro654.webm'):path.join(__dirname,'web','intro653','intro654.webm');
 const b=await fs.readFile(p);
 if(b.length!==3571582||crypto.createHash('sha256').update(b).digest('hex')!=='d14052c1d19b601bfa3a3ccc7316544bf978c39be44e9295c34f048041fbfe8d')throw Error('Unexpected intro clip');
 return b.toString('base64');
});
const parse=s=>typeof s==='string'&&/^v?[0-9]+\.[0-9]+\.[0-9]+$/.test(s)?s.replace(/^v/,'').split('.').map(Number):null;
function isNewer(a,b){a=parse(a);b=parse(b);if(!a||!b)return false;for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}return false}
function external(url){
  if(url===HOME||url===HOME+'#descargas'||url===ROOT||url===ROOT.slice(0,-1))shell.openExternal(url);
}
let busy=false;
async function check(win){
  if(busy)return;
  busy=true;
  let detail='No se pudo consultar. Usa la página oficial.';
  try{
    const r=await fetch(FEED,{headers:{Accept:'application/vnd.github+json','User-Agent':'Newen-Survival'},signal:AbortSignal.timeout(10000)});
    if(!r.ok)throw Error('network');
    const rows=await r.json();
    if(!Array.isArray(rows))throw Error('schema');
    const accepted=rows.filter(row=>row&&row.draft===false&&row.prerelease===false&&isNewer(row.tag_name,app.getVersion())&&Array.isArray(row.assets)&&row.assets.some(asset=>{
      const tag=row.tag_name,label=tag.substring(1),name='Newen-Araucania-'+label+'-Setup.exe';
      return asset&&asset.name===name&&asset.state==='uploaded'&&asset.browser_download_url===ROOT+'download/'+tag+'/'+name;
    })).sort((a,b)=>isNewer(a.tag_name,b.tag_name)?-1:isNewer(b.tag_name,a.tag_name)?1:0);
    detail=accepted.length?'Nueva versión de Windows: '+accepted[0].tag_name+'. Guarda tu partida antes de instalar.':'No hay una versión oficial de Windows más nueva.';
  }catch(_){}
  try{const result=await dialog.showMessageBox(win,{type:'info',title:'Newen Survival',message:'Buscar actualizaciones',detail:HOME+'\n\n'+detail,buttons:['Página oficial','Volver'],cancelId:1,defaultId:1});if(result.response===0)external(HOME)}finally{busy=false}
}
function create(){
 const win=new BrowserWindow({width:1280,height:800,minWidth:640,minHeight:420,backgroundColor:'#111b20',webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,preload:path.join(__dirname,'preload.cjs')}});
 win.webContents.setWindowOpenHandler(({url})=>{external(url);return {action:'deny'}});
 win.webContents.on('will-navigate',(e,url)=>{if(url!==gameURL){e.preventDefault();external(url)}});
 // Native app menu supplements the in-game Buscar actualizaciones panel with a real
 // channel lookup. Stable artifacts only: no untested candidate auto-install.
 Menu.setApplicationMenu(Menu.buildFromTemplate([
  {label:'Newen',submenu:[{label:'Buscar actualizaciones',click:()=>check(win)},{label:'Página oficial de Newen',click:()=>external(HOME)},{type:'separator'},{role:'quit',label:'Salir'}]},
  {label:'Vista',submenu:[{role:'reload',label:'Recargar'},{role:'togglefullscreen',label:'Pantalla completa'}]}
 ]));
 win.loadFile(game);
}
app.whenReady().then(create);
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
app.on('activate',()=>{if(!BrowserWindow.getAllWindows().length)create()});
