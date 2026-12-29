'use strict';
const {contextBridge}=require('electron');
// Identity marker only. No filesystem, IPC, credential or Node API exposure.
contextBridge.exposeInMainWorld('NewenWindowsShell',Object.freeze({available:true}));
