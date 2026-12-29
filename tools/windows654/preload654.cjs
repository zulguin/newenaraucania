'use strict';
const {contextBridge,ipcRenderer}=require('electron');
// Exact fixed clip accessor only; no arbitrary file, IPC, Node or credential API.
contextBridge.exposeInMainWorld('NewenWindowsShell',Object.freeze({available:true,intro654:()=>ipcRenderer.invoke('newen:readIntro654')}));
