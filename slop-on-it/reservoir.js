import {hardPhotos, fetchLiveImages, fetchLiveAudio, fetchLiveHumanTexts, narratedCards, bookCards, cryptoShuffle, cryptoIndex} from './live.js?v=18';

const limits = {image: 2100000, audio: 2400000};
const db = new Promise(resolve => {
  try {
    const open = indexedDB.open('slop-reserve',1);
    open.onupgradeneeded = () => open.result.createObjectStore('cards',{keyPath:'id'});
    open.onsuccess = () => resolve(open.result);
    open.onerror = open.onblocked = () => resolve(null);
  } catch { resolve(null); }
});

async function storage(action, value) {
  const connection = await db;
  if (!connection) return [];
  return new Promise(resolve=>{
    const store = connection.transaction('cards',action==='getAll'?'readonly':'readwrite').objectStore('cards');
    const op = store[action](value);
    op.onsuccess = ()=>resolve(op.result);
    op.onerror = ()=>resolve([]);
  }).catch(()=>[]);
}

export async function media(card) {
  const audio = card.type==='audio';
  const max = limits[card.type];
  const headers = {};
  // Skip spoken chapter introductions in constant bitrate MP3s.
  const offset = card.wave ? card.wave.pos+card.wave.speed*card.offsetSeconds :
    card.id.startsWith('lv-') ? 800000+cryptoIndex(200000) : 0;
  if (audio) headers.Range = `bytes=${offset}-${offset+(card.wave?Math.min(max,card.wave.speed*18):/\.mp3$/i.test(new URL(card.audio).pathname)?475000:max)-1}`;
  const r = await fetch(card[card.type],{headers,signal:AbortSignal.timeout(12000),credentials:'omit',priority:'low'});
  if (!r.ok || (audio && r.status!==206) || +r.headers.get('content-length')>max) {
    await r.body?.cancel();
    return;
  }
  const reader = r.body.getReader(), chunks=[];
  let total=0;
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    total+=value.length;
    if (total>max) {await reader.cancel(); return;}
    chunks.push(value);
  }
  if(card.wave){
    const header=await fetch(card.audio,{headers:{Range:'bytes=0-'+(card.wave.pos-1)},signal:AbortSignal.timeout(7000),credentials:'omit'});
    if(header.status!==206){await header.body?.cancel();return;}
    const buffer=await header.arrayBuffer();
    if(buffer.byteLength!==card.wave.pos || !r.headers.get('content-type')?.includes('wav'))return;
    chunks.unshift(buffer);
  }
  const blob = new Blob(chunks,{type:r.headers.get('content-type')});
  if (!audio) {
    const bitmap=await createImageBitmap(blob);
    const canvas=document.createElement('canvas');
    canvas.width=9;canvas.height=8;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(bitmap,0,0,9,8);

    const pixels=ctx.getImageData(0,0,9,8).data;
    card.hash='';
    for(let i=0;i<72;i++) if(i%9!==8) card.hash+=Number(pixels[i*4+1]>pixels[i*4+5]);
    const scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.round(bitmap.width*scale);
    canvas.height=Math.round(bitmap.height*scale);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    return new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.87));
  }
  // Normalize the short excerpt into a complete, seekable mono WAV.
  const rate=22050, samples=rate*11;
  const ctx=new OfflineAudioContext(1,samples,rate);
  const bytes=await blob.arrayBuffer();
  const view=new DataView(bytes);
  if (view.getUint32(0)===0x52494646) {
    view.setUint32(4,bytes.byteLength-8,true);
    for(let i=12;i+8<bytes.byteLength;) {
      if(view.getUint32(i)===0x64617461){view.setUint32(i+4,bytes.byteLength-i-8,true);break;}
      const n=view.getUint32(i+4,true);i+=8+n+n%2;
    }
  }
  const decoded=await ctx.decodeAudioData(bytes);
  if(decoded.duration<11) return;
  const source=ctx.createBufferSource();
  source.buffer=decoded; source.connect(ctx.destination); source.start(0,Math.min(6,decoded.duration-11));
  const data=(await ctx.startRendering()).getChannelData(0);
  const buffer=new ArrayBuffer(44+samples*2), wav=new DataView(buffer);
  for(const [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']]) for(let j=0;j<s.length;j++)wav.setUint8(i+j,s.charCodeAt(j));
  for(const [i,v] of [[4,buffer.byteLength-8],[16,16],[24,rate],[28,rate*2],[40,samples*2]])wav.setUint32(i,v,true);
  for(const [i,v] of [[20,1],[22,1],[32,2],[34,16]])wav.setUint16(i,v,true);
  card.peaks=Array(32).fill(0);
  for(let i=0;i<samples;i++){
    wav.setInt16(44+i*2,Math.max(-1,Math.min(1,data[i]))*32767,true);
    const k=Math.floor(i*32/samples);card.peaks[k]=Math.max(card.peaks[k],Math.abs(data[i]));
  }
  if(Math.max(...card.peaks)<.02)return;
  return new Blob([buffer],{type:'audio/wav'});
}

function similar(a,b) {
  let distance=0;
  for(let i=0;i<64;i++) if(a[i]!==b[i] && ++distance>4)return false;
  return true;
}

export function reservoir(state, update) {
  const pool=state.livePool;
  const add = row=>{
    const card={...row,live:true};
    if(card.blob)card[card.type]=URL.createObjectURL(card.blob);
    delete card.blob;
    pool.push(card);
  };
  const ready=storage('getAll').then(rows=>{rows.forEach(row=>{
    if(row.type==='image' && row.label==='ai' && (row.difficulty==='hard')!==hardPhotos.includes(Number(row.id.slice(7))))storage('delete',row.id);
    else add(row);
  }); update();});
  let manifest;
  const queues=new Map();
  async function batch(key){
    manifest ??= await fetch('data/library/index.json').then(r=>r.json());
    const parts=manifest[key]?.parts;
    if(!parts)return [];
    if(!queues.get(key)?.length)queues.set(key,cryptoShuffle(Array.from({length:parts},(_,i)=>i)));
    const part=queues.get(key).pop();
    const response=await fetch('data/library/'+key+'-'+part+'.json',{priority:'low'});
    return response.ok ? response.json() : [];
  }
  const running=new Set(),last=new Map(), failed=new Map();
  async function fill(type,difficulty){
    await ready;
    const key=type==='image'?difficulty:type;
    if(running.has(key)|| Date.now()-(last.get(key)||0)<12000)return;
    const fresh=pool.filter(x=>x.type===type&&!state.seen.has(x.id)&&(type!=='image'||x.difficulty===difficulty));
    const enough=label=>fresh.filter(x=>x.label===label).length>=(type==='text'?18:7);
    if(enough('human')&&enough('ai'))return;
    for(const [id,until] of failed)if(until<Date.now())failed.delete(id);
    running.add(key);last.set(key,Date.now());
    try{
      const ids=new Set([...state.seen,...pool.map(x=>x.id)]);
      const prints=new Set([...state.prints,...pool.map(x=>x.fp)]);
      const partKey=type==='image'?'image-'+difficulty:type;
      const batchRows=await batch(partKey).catch(()=>[]);
      const candidates=batchRows.filter(x=>!ids.has(x.id));
      // Skip depleted pages before falling back to slower network discovery.
      for(let retry=0;retry<3 && batchRows.length && candidates.length<10;retry++){
        const next=await batch(partKey).catch(()=>[]);
        candidates.push(...next.filter(x=>!ids.has(x.id)));
      }
      const needsHelp=['human','ai'].some(label=>!enough(label)&&candidates.filter(x=>x.label===label).length<4);
      const jobs=!needsHelp?[]:type==='image'?[fetchLiveImages(ids,prints,18,difficulty)]:
        type==='audio'?[fetchLiveAudio(ids,prints,16),...(enough('human')?[]:[narratedCards()])]:
        [bookCards(),fetchLiveHumanTexts(ids,prints,3)];
      const cards=cryptoShuffle([...candidates,...(await Promise.allSettled(jobs)).flatMap(r=>r.value||[])]);
      // Alternate attempts so failed requests cannot exhaust one label's entire budget.
      const split=['ai','human'].map(label=>cards.filter(x=>x.label===label));
      const queue=Array.from({length:Math.max(...split.map(list=>list.length))},(_,i)=>[split[0][i],split[1][i]]).flat().filter(Boolean);
      const known=new Set([...state.catalog,...pool].map(x=>x.sourceUrl));
      const used={ai:0,human:0};
      const photographers=new Set();
      let attempts=0;
      for(const x of queue){
        if(ids.has(x.id)||enough(x.label)||used[x.label]>=(type==='text'?24:3))continue;
        if(type==='image' && photographers.has(x.creator))continue;
        if(x.id.startsWith('lv-') && pool.filter(y=>y.sourceUrl===x.sourceUrl&&!state.seen.has(y.id)).length>=2)continue;
        if(type==='image'&&known.has(x.sourceUrl))continue;
        if(type==='audio'&&pool.some(other=>other.audioSource===x.audio&&!state.seen.has(other.id)))continue;
        if(type==='audio')x.audioSource=x.audio;
        if(type!=='text'){
          if((failed.get(x.id)||0)>Date.now())continue;
          if(++attempts>8)break;
          try{x.blob=await media(x);}catch{x.blob=null;}
          if(!x.blob){failed.set(x.id,Date.now()+300000);continue;}
          if(x.hash&&pool.some(y=>y.hash&&similar(x.hash,y.hash)))continue;
        }
        // Another difficulty can finish the same download while this one decodes.
        if(state.seen.has(x.id)||pool.some(y=>y.id===x.id||(x.type==='text'&&x.text===y.text)))continue;
        if(type==='image')photographers.add(x.creator);
        x.saved=Date.now();
        add(x);known.add(x.sourceUrl);used[x.label]++;
        await storage('put',x);
      }
      const cap=type==='text'?120:type==='image'?24:40;
      const group=pool.filter(x=>x.type===type&&(type!=='image'||x.difficulty===difficulty)).sort((a,b)=>Number(state.seen.has(b.id))-Number(state.seen.has(a.id))||a.saved-b.saved);
      let excess=group.length-cap;
      for(const x of group){
        if(excess<=0)break;
        if(state.deck.includes(x))continue;
        pool.splice(pool.indexOf(x),1);
        if(type!=='text')URL.revokeObjectURL(x[type]);
        await storage('delete',x.id);excess--;
      }
      update();
    }finally{running.delete(key);}
  }
  async function topUp(){
    if(state.demoMode||navigator.onLine===false||navigator.connection?.saveData)return;
    const types=state.mode==='all'?['image','text','audio']:[state.mode];
    const diff=state.difficulty;
    await Promise.allSettled(types.map(type=>fill(type,diff)));
  };
  // Warm a text page alongside the bundled catalog, without waiting for remote media.
  const warmed=ready.then(async()=>{
    if(!['text','all'].includes(state.mode))return;
    const rows=await batch('text').catch(()=>[]);
    const loaded=new Set(pool.map(x=>x.id));
    for(const x of rows){
      if(loaded.has(x.id)||state.seen.has(x.id)||pool.filter(y=>y.type==='text').length>=120)continue;
      add({...x,saved:Date.now()});
    }
    if(rows.length)update();
  });
  return Object.assign(topUp,{ready:warmed});
}
