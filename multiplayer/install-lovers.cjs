/* Run once in multiplayer/ of beta-multijugador-seis, after copying lovers-core.cjs. */
'use strict';const fs=require('node:fs'),path=require('node:path');const file=path.join(__dirname,'server.cjs');let s=fs.readFileSync(file,'utf8');if(s.includes("require('./lovers-core.cjs')")){console.log('Already installed');process.exit(0);}
function replace(a,b){if(s.split(a).length!==2)throw Error('Server source differs: '+a);s=s.replace(a,b);}
replace("const PvP=require('./pvp-core.cjs');","const PvP=require('./pvp-core.cjs');\nconst Lovers=require('./lovers-core.cjs');");
replace(' const joined=()=>[...clients.values()].filter(c=>c.player);',' const joined=()=>[...clients.values()].filter(c=>c.player);\n const lovers=Lovers.create({send,players:joined});');
replace("  switch(m.type){","  if(m.type.startsWith('lovers_')){lovers.handler(c,m,now);return;}\n  switch(m.type){");
replace("const now=Date.now(),all=joined();","const now=Date.now(),all=joined();\n  lovers.advance(now);");
replace("extensions:['light_beacon','settlement_clock']","extensions:['light_beacon','settlement_clock','lovers_v1']");
replace("version:'18.86-beta-cap100'","version:'18.96-beta-lovers',loversShared:true,loversRespawnSeconds:600");
fs.writeFileSync(file,s);console.log('Lovers controller installed; run npm test and node --check server.cjs');
