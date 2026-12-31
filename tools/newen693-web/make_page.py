#!/usr/bin/env python3
from pathlib import Path
import sys,json,re,hashlib,shutil
p=Path(__file__).parent
site=Path(sys.argv[1]); raw_base=sys.argv[2].rstrip('/')+'/'
assert re.fullmatch(r'https://raw.githubusercontent.com/zulguin/newenaraucania/[0-9a-f]{40}/web693-data/',raw_base) or raw_base=="/patch/"
m=json.loads((p/'delta693.json').read_text())
assert m['build']==693 and m['target_sha256']=='e28e711f59fa1e65947e7821510504a724c284793e0c45eb6408c54a0fa0af3b'
source=p.parent/'croc661/play654.html'
if not source.exists():source=p/'play654.html'
html=source.read_text()
html=html.replace('data-newen-web-build="654"','data-newen-web-build="693"').replace('index.png?boot=654','index.png?boot=693')
# Re-use .654 opening movie/name bridge, update notice and exact 4.8 WASM/JS.
begin=html.index("\t\tconst pack =")
end=html.index("\t\tboot654().then",begin)
code=r'''
        const pack = 'builds/web-000693-delta/index.pck';
        const literalBase = __LITERAL_BASE__;
        const boot693 = async () => {
          if (typeof DecompressionStream !== 'function' || !crypto.subtle)
              throw new Error('Esta versión de Newen necesita un navegador actualizado.');
          const response = await fetch('delta693.json', {cache:'no-store', credentials:'same-origin'});
          if(!response.ok) throw new Error('No se encontró la actualización .693.');
          const m = await response.json();
          if(m.build!==693 || m.target_raw_bytes!==573376120 || m.target_sha256!=="e28e711f59fa1e65947e7821510504a724c284793e0c45eb6408c54a0fa0af3b")
              throw new Error('El manifiesto no corresponde a la versión .693.');
          if(m.base_url!=="https://raw.githubusercontent.com/zulguin/newenaraucania/cfde4164ccc440e4b1f09285e69216e4f38ca3bc/" && !location.hostname.match(/^(127[.]0[.]0[.]1|localhost)$/))
              throw new Error('Origen del paquete inválido.');
          const cached = new URL(location.href).searchParams.get('sinCache')==='1' ? 'reload':'force-cache';
          const wasm = engine.init(GODOT_CONFIG.executable);
          const result = new Uint8Array(m.target_raw_bytes);
          let offset=0, next=0, active=[];
          statusProgress.max=m.base_raw_bytes+m.literal_raw_bytes;
          // Stream only one target allocation. Some input ranges are duplicated;
          // maintain all active mappings so no overlap is silently dropped.
          for (const [file,size] of m.base_parts) {
              const r=await fetch(m.base_url+file, {mode:'cors',credentials:'omit',cache:cached});
              if(!r.ok||!r.body)throw new Error('No se pudo cargar una parte del juego.');
              const reader=r.body.pipeThrough(new DecompressionStream('gzip')).getReader();
              const end=offset+size;
              for(;;){
                  const {done,value}=await reader.read();if(done)break;
                  const stop=offset+value.byteLength;
                  if(stop>end||stop>m.base_raw_bytes)throw new Error('Tamaño de paquete inválido.');
                  while(next<m.spans.length && m.spans[next][0]<stop)active.push(m.spans[next++]);
                  active=active.filter(([src,dest,len])=>src+len>offset);
                  for(const [src,dest,len] of active){
                      const lo=Math.max(src,offset),hi=Math.min(src+len,stop);
                      if(lo<hi) result.set(value.subarray(lo-offset,hi-offset),dest+lo-src);
                  }
                  offset=stop;statusProgress.value=offset;
              }
              if(offset!==end)throw new Error('Paquete base incompleto.');
          }
          if(offset!==m.base_raw_bytes||next!==m.spans.length)throw new Error('Paquete base incompleto.');
          // Stream all verified immutable compressed fragments as one gzip member.
          let pi=0, patchReader=null;
          const patchStream=new ReadableStream({
              async pull(controller){
                  for(;;){
                      if(!patchReader){
                          if(pi>=m.literal_parts.length){controller.close();return;}
                          const file=m.literal_parts[pi++].file;
                          if(!/^literals693[.]bin[.]gz[.]part[0-9]{2}$/.test(file))throw new Error('Nombre de bloque inválido.');
                          const r=await fetch(literalBase+file,{mode:'cors',credentials:'omit',cache:cached});
                          if(!r.ok||!r.body)throw new Error('No se pudo descargar la actualización .693.');
                          patchReader=r.body.getReader();
                      }
                      const {done,value}=await patchReader.read();
                      if(done){patchReader.releaseLock();patchReader=null;continue;}
                      controller.enqueue(value);return;
                  }
              },
              async cancel(reason){if(patchReader)await patchReader.cancel(reason);}
          });
          const reader=patchStream.pipeThrough(new DecompressionStream('gzip')).getReader();
          let literalAt=0,within=0,written=0;
          for(;;){
              const {done,value}=await reader.read();if(done)break;
              let at=0;
              while(at<value.byteLength){
                  if(literalAt>=m.literals.length)throw new Error('Parche demasiado grande.');
                  const [dest,size]=m.literals[literalAt],take=Math.min(size-within,value.byteLength-at);
                  if(!(take>0))throw new Error('Bloque inválido.');
                  result.set(value.subarray(at,at+take),dest+within);
                  at+=take;within+=take;written+=take;
                  if(within===size){++literalAt;within=0;}
              }
              statusProgress.value=m.base_raw_bytes+written;
          }
          if(written!==m.literal_raw_bytes||literalAt!==m.literals.length||within!==0)throw new Error('Parche incompleto.');
          const checksum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',result)),b=>b.toString(16).padStart(2,'0')).join('');
          if(checksum!==m.target_sha256)
              throw new Error('La descarga no coincide con la versión .693. Recarga sin caché (añade ?sinCache=1).');
          console.info('NEWEN693_PCK_VERIFIED', checksum);
          await wasm;await engine.preloadFile(result.buffer,pack);
          await engine.start({args:['--main-pack',pack]});
          console.info('NEWEN693_ENGINE_STARTED');
        };
'''
html=html[:begin]+code.replace('__LITERAL_BASE__',json.dumps(raw_base))+html[end:]
html=html.replace('boot654().then','boot693().then')
# Explicit official link at top of update detail, no silent reload or storage clearing.
html=html.replace('<p id="newen-release-status"', '<p><a href="https://zulguin.github.io/newenaraucania/" target="_blank" rel="noopener">Página oficial de Newen</a></p>\n      <p id="newen-release-status"')
assert 'NewenSaveMirror' in html and 'NewenWebLaunch' in html
base_download=sum(x['gzip_bytes'] for x in json.loads((p/'assets/prueba654_jugar_delta654.json').read_text())['base_parts']) if (p/'assets/prueba654_jugar_delta654.json').exists() else 332006542
total=(base_download+m['literal_gzip_bytes'])/1e6
landing=(p.parent/'croc661/current654.html').read_text() if (p.parent/'croc661/current654.html').exists() else (p/'current654.html').read_text()
a=landing.index('<h1>')
b=landing.index('<p><small>',a)
landing=landing[:a]+f'''<h1>Vista previa pública .693</h1><p>Newen Survival · Inventario renovado, mochilas reconstruidas, equipo intercambiable por ranura y vestuario cosmético. Además: nuevas monturas y vuelo bajo, pueblos mejorados, atlas y diario de misiones.</p><p>Esta es una <strong>versión de prueba de navegador</strong>; las descargas oficiales y versiones anteriores no se sustituyen hasta terminar las verificaciones.</p><ul><li>Descarga inicial de aproximadamente <strong>{total:.0f} MB</strong> más motor y vídeo (se recomienda Wi-Fi). Reutiliza los bloques .640 si siguen en la caché; el paquete verificado ocupa {m['target_raw_bytes']/1e6:.0f} MB antes de abrirse.</li><li>El rendimiento y memoria de móviles físicos todavía están pendientes.</li><li>Guarda tu partida en la versión anterior y conserva una copia. Cierra las otras pestañas de Newen antes de jugar; la misma dirección de sitio conserva tu guardado. Volver a una versión anterior después de guardar en .693 puede ser incompatible.</li></ul><a class="go" href="jugar/index.html?actualizar=693">Probar .693</a><a href="jugar/index.html?actualizar=693&amp;sinCache=1">Recargar .693 sin caché (conserva el guardado)</a><a href="../prueba654/">Web anterior .654</a><a href="../prueba-3d/jugar/index.html">Web estable .420</a><a href="../">Sitio oficial</a><a href="QA.md">Pruebas de esta compilación</a>''' +landing[b:]
landing=landing.replace('Vista previa 3D .654','Vista previa 3D .693')
out=site/'prueba693';(out/'jugar').mkdir(parents=True,exist_ok=True)
(out/'index.html').write_text(landing)
(out/'web-version.json').write_text('{"schema":1,"channel":"newen-3d-web","state":"ready","build":693}\n')
(out/'jugar/index.html').write_text(html)
# Small assets link to .654 if deployed under same origin; copy dependency to ensure previous page can stay intact.
(out/'jugar/delta693.json').write_bytes((p/'delta693.json').read_bytes())
for sub in ('newen-name-647.js','newen-intro650.js','index.png','intro650/jp.otf','intro650/sc.otf','intro650/OFL-Noto-CJK.txt'):
    d=out/'jugar'/sub;d.parent.mkdir(parents=True,exist_ok=True)
    asset=p/'assets'/('prueba654_jugar_'+sub.replace('/','_'))
    if asset.exists():shutil.copyfile(asset,d)
    else:shutil.copyfile(site/'prueba654/jugar'/sub,d)
(out/'QA.md').write_text((p/'QA.md').read_text() if (p/'QA.md').exists() else 'Paquete .693 verificado. Pruebas físicas Android pendientes.\n')
if raw_base=="/patch/":
    manifest=out/'jugar/delta693.json'
    m["base_url"]="/base/"
    manifest.write_text(json.dumps(m,separators=(',',':')))
print('WEB693_PAGE_CREATED',out)
