        const pack = 'builds/web-000696-delta/index.pck';
        const boot696 = async () => {
          if (typeof DecompressionStream !== 'function' || !crypto.subtle)
              throw new Error('Esta versión de Newen necesita un navegador actualizado.');
          const response = await fetch('delta696.json',{cache:'no-store',credentials:'same-origin'});
          if(!response.ok)throw new Error('No se encontró la actualización .696.');
          const m=await response.json();
          if(m.schema!==2||m.build!==696||m.target_raw_bytes!==573397264||m.target_sha256!=='1249c1a7863026f64adef8787fa6f83f763f443a57683fab2fe6aa8e2813e918')
              throw new Error('El manifiesto no corresponde a la versión .696.');
          if(m.base_url!=='https://raw.githubusercontent.com/zulguin/newenaraucania/cfde4164ccc440e4b1f09285e69216e4f38ca3bc/'||m.prior_url!=='https://raw.githubusercontent.com/zulguin/newenaraucania/d79e175dc0d5eeb2454946a3f1ea77618d43aa17/web693-data/')
              throw new Error('Origen del paquete inválido.');
          const cached=new URL(location.href).searchParams.get('sinCache')==='1'?'reload':'force-cache';
          const wasm=engine.init(GODOT_CONFIG.executable);
          const result=new Uint8Array(m.target_raw_bytes);
          let progress=0;
          statusProgress.max=m.base_raw_bytes+m.prior_raw_bytes+m.new_literal_raw_bytes;
          function mapper(spans,expected){
            let offset=0,next=0,active=[];
            return {
              async consume(reader,maxEnd){
                for(;;){
                  const {done,value}=await reader.read();if(done)break;
                  const stop=offset+value.byteLength;
                  if(stop>maxEnd||stop>expected)throw new Error('Tamaño de paquete inválido.');
                  while(next<spans.length&&spans[next][0]<stop)active.push(spans[next++]);
                  active=active.filter(([src,dest,len])=>src+len>offset);
                  for(const [src,dest,len] of active){
                    const lo=Math.max(src,offset),hi=Math.min(src+len,stop);
                    if(lo<hi)result.set(value.subarray(lo-offset,hi-offset),dest+lo-src);
                  }
                  offset=stop;progress+=value.byteLength;statusProgress.value=progress;
                }
                if(offset!==maxEnd)throw new Error('Parte incompleta.');
              },
              finish(){if(offset!==expected||next!==spans.length)throw new Error('Mapa de bloques incompleto.');}
            };
          }
          const baseMapper=mapper(m.base_spans,m.base_raw_bytes);
          let baseEnd=0;
          for(const [file,size] of m.base_parts){
            if(!/^part-[0-9]{2}[.]pck[.]gz$/.test(file))throw new Error('Nombre de bloque inválido.');
            const r=await fetch(m.base_url+file,{mode:'cors',credentials:'omit',cache:cached});
            if(!r.ok||!r.body)throw new Error('No se pudo cargar una parte del juego.');
            baseEnd+=size;
            await baseMapper.consume(r.body.pipeThrough(new DecompressionStream('gzip')).getReader(),baseEnd);
          }
          baseMapper.finish();
          // Map the old compressed .693 literals directly into their new destinations.
          // Only one final PCK allocation is kept in JS memory.
          let i=0,reader=null,partRead=0,partSize=0;
          const priorStream=new ReadableStream({
            async pull(controller){
              for(;;){
                if(!reader){
                  if(i>=m.prior_parts.length){controller.close();return;}
                  const part=m.prior_parts[i++];
                  if(!/^literals693[.]bin[.]gz[.]part[0-9]{2}$/.test(part.file))throw new Error('Nombre de bloque inválido.');
                  const r=await fetch(m.prior_url+part.file,{mode:'cors',credentials:'omit',cache:cached});
                  if(!r.ok||!r.body)throw new Error('No se pudo descargar una parte anterior.');
                  reader=r.body.getReader();partRead=0;partSize=part.gzip_bytes;
                }
                const {done,value}=await reader.read();
                if(done){if(partRead!==partSize)throw new Error('Parte anterior incompleta.');reader.releaseLock();reader=null;continue;}
                partRead+=value.byteLength;if(partRead>partSize)throw new Error('Parte anterior inválida.');
                controller.enqueue(value);return;
              }
            },
            async cancel(reason){if(reader)await reader.cancel(reason);}
          });
          const prior=mapper(m.prior_spans,m.prior_raw_bytes);
          await prior.consume(priorStream.pipeThrough(new DecompressionStream('gzip')).getReader(),m.prior_raw_bytes);prior.finish();
          const fresh=await fetch('literals696.bin.gz',{cache:cached,credentials:'same-origin'});
          if(!fresh.ok||!fresh.body)throw new Error('No se pudo descargar la actualización .696.');
          const freshReader=fresh.body.pipeThrough(new DecompressionStream('gzip')).getReader();
          let current=0,within=0,written=0;
          for(;;){
            const {done,value}=await freshReader.read();if(done)break;
            let at=0;
            while(at<value.byteLength){
              if(current>=m.new_literals.length)throw new Error('Parche demasiado grande.');
              const [dest,size]=m.new_literals[current],n=Math.min(size-within,value.byteLength-at);
              if(n<=0)throw new Error('Bloque inválido.');
              result.set(value.subarray(at,at+n),dest+within);at+=n;within+=n;written+=n;
              if(within===size){current++;within=0;}
            }
            progress+=value.byteLength;statusProgress.value=progress;
          }
          if(written!==m.new_literal_raw_bytes||current!==m.new_literals.length||within!==0)throw new Error('Parche incompleto.');
          const checksum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',result)),b=>b.toString(16).padStart(2,'0')).join('');
          if(checksum!==m.target_sha256)throw new Error('La descarga no coincide con la versión .696. Recarga sin caché (añade ?sinCache=1).');
          console.info('NEWEN696_PCK_VERIFIED',checksum);
          await wasm;await engine.preloadFile(result.buffer,pack);
          await engine.start({args:['--main-pack',pack]});
          console.info('NEWEN696_ENGINE_STARTED');
        };
