const HUMAN_IMAGE_CATS = [
  'Featured_pictures_of_architecture',
  'Featured_pictures_of_landscapes',
  'Featured_pictures_of_bridges',
  'Featured_pictures_of_food',
  'Featured_pictures_of_people',
  'Featured_pictures_of_flowers',
  'Featured_pictures_of_birds',
  'Featured_pictures_of_mammals',
  'Featured_pictures_of_cities',
  'Featured_pictures_of_streets',
  'Featured_pictures_of_night_shots',
  'Featured_pictures_of_trains',
  'Featured_pictures_of_mountains',
  'Featured_pictures_of_oceans',
  'Featured_pictures_of_interiors',
  'Featured_pictures_of_markets',
  'Quality_images_of_streets',
  'Quality_images_of_food',
];

const AI_IMAGE_CATS = {
  easy: [
    'Images_generated_by_DALL-E_2',
    'Images_generated_by_Craiyon',
  ],
  medium: [
    'AI-generated_photographs',
    'AI-generated_landscapes',
    'AI-generated_buildings',
    'AI-generated_food',
    'AI-generated_nature',
    'AI-generated_cities',
    'AI-generated_automobiles',
    'AI-generated_cats',
    'AI-generated_dogs',
    'Images_generated_by_Midjourney',
    'Images_generated_by_Stable_Diffusion',
  ],
};

// Commons page IDs screened visually. Keep the original attribution on every fetch.
export const hardPhotos = [203803366,176864058,168083506,137182293,133961773,181904772,106658163,130344798];
const HUMAN_AUDIO_CATS = ['Spoken_Wikipedia_-_English', 'LibriVox_recordings_in_English'];
const AI_AUDIO_CATS = ['Audio_generated_by_Gemini_Notebook','AI-generated_conversations','Audio_generated_by_ChatGPT'];

async function request(url, options = {}) {
  return fetch(url, {signal: AbortSignal.timeout(11000), credentials: 'omit', ...options});
}

const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWYZ0123456789';

function cryptoIndex(max) {
  if (max <= 1) return 0;
  if (window.crypto && window.crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function pickRandom(arr) {
  return arr[cryptoIndex(arr.length)];
}

function randomPrefix() {
  return pickRandom(LETTERS) + (cryptoIndex(3) === 0 ? pickRandom('aeioulnrst') : '');
}

function stripHtml(s) {
  if (!s) return '';
  return String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function isOpenLicense(short) {
  const low = short.toLowerCase();
  const ok = ['cc0', 'cc by', 'cc-by', 'public domain', 'pd-', 'pd '].some((k) => low.includes(k));
  const bad = ['nc', 'non-commercial', 'fair use', 'copyrighted', 'restricted'].some((k) => low.includes(k));
  return ok && !bad;
}

function fingerprintItem(type, creator, title) {
  const norm = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 28);
  return `${type}:${norm(creator)}:${norm(title)}`;
}

async function fetchCommonsCategory(cat, { cursor, prefix, dir, pageids, limit = 28, extraProps = 'imageinfo|categories', iiProps = 'url|size|mime|extmetadata|metadata', iiWidth = 800 }) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'categorymembers',
    gcmtitle: `Category:${cat}`,
    gcmtype: 'file',
    gcmlimit: String(limit),
    ...(prefix ? {gcmstartsortkeyprefix: prefix} : {}),
    gcmdir: dir,
    ...(cursor?.next?{gcmcontinue:cursor.next}:{}),
    prop: extraProps,
    iiprop: iiProps,
    cllimit: 'max',
    format: 'json',
    origin: '*',
  });
  if(cat.startsWith('search:')){
    for(const key of [...params.keys()])if(key.startsWith('gcm')||key==='generator')params.delete(key);
    params.set('generator','search');
    params.set('gsrnamespace','6');
    params.set('gsrsearch',cat.slice(7)+' filetype:bitmap');
    params.set('gsrlimit','50');
    params.set('gsroffset',String(cursor.next||0));
  }
  if(pageids){
    for(const key of [...params.keys()])if(key.startsWith('gcm')||key==='generator')params.delete(key);
    params.set('pageids',pageids.join('|'));
  }
  if (iiWidth) params.set('iiurlwidth', String(iiWidth));
  const res = await request(`https://commons.wikimedia.org/w/api.php?${params}`);
  if (!res.ok) return [];
  const data = await res.json();
  if(cursor) cursor.next=data.continue?.gcmcontinue || data.continue?.gsroffset;
  return Object.values(data?.query?.pages || {});
}

export async function fetchLiveImages(seenIds, seenPrints, needed = 16, difficulty = 'medium', batch=null) {
  const seen = new Set(seenIds);
  const prints = new Set(seenPrints || []);
  const out = [];
  const targetEach = Math.ceil(needed / 2);
  const aiPool = AI_IMAGE_CATS[difficulty] || AI_IMAGE_CATS.medium;

  try {
    const reviewed = hardPhotos.filter(id=>!seen.has("live-a-"+id));
    const [h1, h2, a1, a2] = batch || await Promise.allSettled([
      fetchCommonsCategory(pickRandom(difficulty==='hard' ? ['Featured_pictures_of_night_shots','Featured_pictures_of_mountains','Featured_pictures_of_landscapes','Featured_pictures_of_people'] : HUMAN_IMAGE_CATS), { prefix: randomPrefix(), dir: pickRandom(['ascending', 'descending']) }),
      fetchCommonsCategory(pickRandom(HUMAN_IMAGE_CATS), { prefix: randomPrefix(), dir: pickRandom(['ascending', 'descending']) }),
      difficulty==='hard' ? (reviewed.length ? fetchCommonsCategory('',{pageids:reviewed}) : [])
        : fetchCommonsCategory(aiPool[0], {limit: 40, prefix:'', dir:pickRandom(['ascending','descending'])}),
      difficulty==='hard' ? [] : fetchCommonsCategory(pickRandom(aiPool), {prefix:randomPrefix(),dir:pickRandom(['ascending','descending'])}),
    ]).then(rows=>rows.map(row=>row.value || []));

    const humanPages = cryptoShuffle([...h1, ...h2]);
    if(!batch && !humanPages.length)humanPages.push(...await fetchCommonsCategory('Featured_pictures_of_landscapes',{prefix:'',dir:'ascending'}).catch(()=>[]));
    let hCount = 0;
    for (const p of humanPages) {
      if (hCount >= targetEach) break;
      const id = `live-h-${p.pageid}`;
      if (seen.has(id)) continue;
      const ii = p.imageinfo?.[0];
      if (!ii || !['image/jpeg', 'image/png'].includes(ii.mime)) continue;
      if (ii.width < 800 || ii.height < 600) continue;
      const ar = ii.width / ii.height;
      if (ar < 0.78 || ar > 1.8 || ii.width*ii.height>50000000 && !ii.thumburl) continue;
      const ext = ii.extmetadata || {};
      const lic = stripHtml(ext.LicenseShortName?.value || '');
      if (!isOpenLicense(lic)) continue;
      const artist = stripHtml(ext.Artist?.value || '');
      if (!artist || artist.length > 85) continue;
      const meta = Array.isArray(ii.metadata) ? ii.metadata : [];
      const getMeta = (name) => {
        const hit = meta.find((m) => m?.name === name);
        return typeof hit?.value === 'string' ? hit.value.trim() : '';
      };
      const camera = [getMeta('Make'), getMeta('Model')].filter(Boolean).join(' ').trim();
      if (!camera || /ai.generated|synthetic|midjourney|stable diffusion/i.test(JSON.stringify(p.categories))) continue;
      const title = (p.title || '').replace(/^File:/, '').replace(/\.[^.]+$/, '');
      if (/painting|engraving|drawing|diagram|map|poster|cartoon|cgi|render|logo|flag|coat of arms/i.test(title)) continue;
      const fp = fingerprintItem('image', artist, title);
      if (prints.has(fp)) continue;

      seen.add(id);
      prints.add(fp);
      hCount++;
      out.push({
        id,
        fp,
        type: 'image',
        label: 'human',
        difficulty,
        verified: true,
        live: true,
        title: title.slice(0, 66),
        image: ii.thumburl || ii.url,
        focal: '50% 42%',
        creator: artist.slice(0, 72),
        origin: `${camera} (Live Wikimedia EXIF)`,
        license: lic,
        sourceUrl: ii.descriptionurl,
        explanation: `Live Wikimedia Commons photograph verified with ${camera} camera EXIF metadata.`,
      });
    }

    const aiPages = cryptoShuffle([...new Map([...a1,...a2].map(p=>[p.pageid,p])).values()]);
    let aCount = 0;
    for (const p of aiPages) {
      if (aCount >= targetEach) break;
      const id = `live-a-${p.pageid}`;
      if (seen.has(id)) continue;
      const ii = p.imageinfo?.[0];
      if (!ii || !['image/jpeg', 'image/png', 'image/webp'].includes(ii.mime)) continue;
      if (ii.width < 640 || ii.height < 480) continue;
      const ar = ii.width / ii.height;
      if (ar < 0.78 || ar > 1.8 || ii.width*ii.height>50000000 && !ii.thumburl) continue;
      const ext = ii.extmetadata || {};
      const lic = stripHtml(ext.LicenseShortName?.value || '');
      if (!isOpenLicense(lic)) continue;
      const title = (p.title || '').replace(/^File:/, '').replace(/\.[^.]+$/, '');
      const desc = stripHtml(ext.ImageDescription?.value || '');
      const cats = (p.categories || []).map(c=>c.title.replace(/^Category:/,''))
        .concat((ext.Categories?.value || '').split('|'));
      const blob = [title,desc,...cats.filter(c=>!/license|copyright|review|metadata|template|uploaded|maintenance/i.test(c))].join(' ').toLowerCase();
      if (/\b(?:porn(?:ography)?|sexual|naked|nudity|gore|bloody|illustration|fantasy|surrealist|3d render|anime|manga|cartoon|comic|logo|flag|diagram|chart|screenshot|meme|nude|nsfw|inpaint|edited|hybrid|watercolor|painting|sketch|comparison|collage|trump|biden|putin|musk|politician)s?\b/i.test(blob)) {
        continue;
      }
      if (difficulty==='hard' && !cats.some(c=>/^(images generated by |ai.generated )/i.test(c))) continue;
      if (difficulty!=='hard' && hardPhotos.includes(p.pageid)) continue;
      const genCat = cats.find((c) => /^Images generated by /i.test(c));
      const model = genCat ? genCat.replace(/^Images generated by /i, '') : 'AI generator (Wikimedia Commons)';
      const uploader = stripHtml(ext.Artist?.value || '') || model;
      const fp = fingerprintItem('image', uploader, title);
      if (prints.has(fp)) continue;

      seen.add(id);
      prints.add(fp);
      aCount++;
      out.push({
        id,
        fp,
        type: 'image',
        label: 'ai',
        difficulty,
        verified: true,
        live: true,
        title: title.slice(0, 66),
        image: ii.thumburl || ii.url,
        focal: '50% 35%',
        creator: uploader.slice(0, 72),
        origin: `${model} (Live Wikimedia)`,
        license: lic,
        sourceUrl: ii.descriptionurl,
        explanation: `Live Wikimedia Commons image catalogued as AI-generated using ${model}.`,
      });
    }
  } catch {
    return out;
  }

  return out;
}

export async function fetchLiveAudio(seenIds, seenPrints, needed = 8) {
  const seen = new Set(seenIds);
  const prints = new Set(seenPrints || []);
  const out = [];
  const targetEach = Math.ceil(needed / 2);

  try {
    const speech = cat => fetchCommonsCategory(cat,{
      prefix:'', dir:pickRandom(['ascending','descending']), limit:50,
      extraProps:'imageinfo', iiProps:'url|size|mime|extmetadata', iiWidth:0
    }).catch(()=>[]);
    const [spoken,readings,dialogues,other] = await Promise.all([
      ...HUMAN_AUDIO_CATS.map(speech),speech(AI_AUDIO_CATS[0]),speech(pickRandom(AI_AUDIO_CATS.slice(1)))
    ]);
    const humanPages = [...spoken,...readings];
    const aiPages = [...dialogues,...other];

    const ingest = (pages, label, originLabel, maxCount) => {
      let c = 0;
      for (const p of cryptoShuffle(pages)) {
        if (c >= maxCount) break;
        const id = `live-${label === 'human' ? 'ha' : 'aa'}-${p.pageid}`;
        if (seen.has(id)) continue;
        const ii = p.imageinfo?.[0];
        if (!ii) continue;
        const mime = ii.mime || '';
        const url = ii.url || '';
        // Favor widely playable mp3/wav/ogg
        if (!/\.(mp3|wav|ogg|oga)$/i.test(url) && !mime.includes('mpeg') && !mime.includes('wav')) continue;
        if (ii.size < 45000 || !document.createElement('audio').canPlayType(mime)) continue;
        const ext = ii.extmetadata || {};
        const lic = stripHtml(ext.LicenseShortName?.value || '');
        if (!isOpenLicense(lic)) continue;
        const title = (p.title || '').replace(/^File:/, '').replace(/\.[^.]+$/, '');
        if (/deepfake|soundtrack|singing|instrumental|melody|music|song|concert|opera|piano|symphony|shit|fuck|nsfw|anthem|trump|biden/i.test(title)) continue;
        const artist = stripHtml(ext.Artist?.value || '') || (label === 'ai' ? 'AI audio generator' : 'Wikimedia Commons contributor');
        const fp = fingerprintItem('audio', artist, title);
        if (prints.has(fp)) continue;

        seen.add(id);
        prints.add(fp);
        c++;
        // Deterministic pseudo-waveform bars seeded from pageid
        const peaks = Array.from({ length: 32 }, (_, i) => {
          const v = Math.abs(Math.sin((p.pageid + i * 19) * 0.43) * 0.65 + Math.cos(i * 0.8 + p.pageid) * 0.25);
          return Math.round(Math.max(0.15, Math.min(0.95, v)) * 100) / 100;
        });

        out.push({
          id,
          fp,
          type: 'audio',
          label,
          difficulty: 'medium',
          verified: true,
          live: true,
          title: title.slice(0, 62),
          audio: url,
          bytes: ii.size,
          duration: 11,
          clipStart: 0,
          peaks,
          creator: artist.slice(0, 72),
          origin: `${originLabel} (Live Wikimedia)`,
          license: lic,
          sourceUrl: ii.descriptionurl,
          explanation: `Live 11-second audio excerpt from Wikimedia Commons (${originLabel}).`,
        });
      }
    };

    ingest(humanPages, 'human', 'Human audio recording', targetEach);
    ingest(aiPages, 'ai', 'AI-generated audio', targetEach);
  } catch {
    return out;
  }

  return out;
}

export async function fetchLiveHumanTexts(seenIds, seenPrints, needed = 8) {
  const seen = new Set(seenIds);
  const prints = new Set(seenPrints || []);
  const out = [];

  try {
    const randRes = await request(
      'https://en.wikipedia.org/w/api.php?action=query&list=random&rnnamespace=0&rnlimit=10&format=json&origin=*'
    );
    if (!randRes.ok) return out;
    const randData = await randRes.json();
    const titles = (randData?.query?.random || []).map((x) => x.title).slice(0, 8);

    const pages = (await Promise.all(titles.slice(0,3).map(async title=>{
      const r = await request('https://en.wikipedia.org/w/api.php?' + new URLSearchParams({
        action:'query',prop:'revisions',titles:title,rvlimit:'1',rvstart:'2019-12-31T23:59:59Z',
        rvdir:'older',rvprop:'ids|timestamp',format:'json',origin:'*'
      }));
      if(!r.ok)return [];
      return Object.values((await r.json()).query?.pages || {});
    }))).flat();

    const candidates = pages
      .filter((p) => p.revisions?.[0]?.revid && !seen.has(`live-ht-${p.revisions[0].revid}`))
      .slice(0, Math.min(3, needed));

    await Promise.all(candidates.map(async (p) => {
      const rev = p.revisions[0];
      const id = `live-ht-${rev.revid}`;
      try {
        const parseRes = await request(
          'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({
            action: 'parse',
            oldid: String(rev.revid),
            prop: 'text',
            section: '0',
            format: 'json',
            origin: '*',
          })
        );
        if (!parseRes.ok) return;
        const parsed = await parseRes.json();
        const html = parsed?.parse?.text?.['*'] || '';
        const matches = html.match(/<p[^>]*>[\s\S]*?<\/p>/g) || [];
        let excerpt = '';
        for (const rawP of matches) {
          let txt = rawP
            .replace(/<sup[\s\S]*?<\/sup>/g, '')
            .replace(/<style[\s\S]*?<\/style>/g, '')
            .replace(/<[^>]+>/g, '');
          const el = document.createElement('textarea');
          el.innerHTML = txt;
          txt = el.value.replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim();
          if (txt.length >= 165 && !/may refer to:|is a disambiguation/i.test(txt)) {
            const sents = txt.match(/[^.!?]+[.!?]+/g) || [txt];
            let buf = '';
            for (const s of sents) {
              if (buf.length + s.length < 380) buf += s;
              else break;
            }
            if (buf.trim().length >= 150) {
              excerpt = buf.trim();
              break;
            }
          }
        }
        if (!excerpt) return;
        const fp = fingerprintItem('text', 'wikipedia', p.title);
        if (prints.has(fp)) return;
        const date = (rev.timestamp || '').slice(0, 10);
        seen.add(id);
        prints.add(fp);
        out.push({
          id,
          fp,
          type: 'text',
          label: 'human',
          difficulty: excerpt.length >= 260 ? 'hard' : 'medium',
          verified: true,
          live: true,
          title: p.title,
          text: excerpt,
          creator: `Wikipedia contributors (rev. ${date})`,
          origin: `English Wikipedia — pre-2020 random article (${date})`,
          license: 'CC BY-SA 4.0',
          sourceUrl: `https://en.wikipedia.org/w/index.php?oldid=${rev.revid}`,
          explanation: `Live verbatim excerpt from the ${date} pre-LLM revision of Wikipedia's '${p.title}' article.`,
        });
      } catch {
        // skip single failed page
      }
    }));
  } catch {
    return out;
  }

  return out;
}

export { cryptoIndex, cryptoShuffle, fingerprintItem };

function cryptoShuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = cryptoIndex(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Public-domain prose. Only read paragraphs inside the book itself.
export const books = [
  ['Emma',158,'Jane Austen'],['Persuasion',105,'Jane Austen'],['Jane-Eyre',1260,'Charlotte Brontë'],
  ['Great-Expectations',1400,'Charles Dickens'],['Treasure-Island',120,'Robert Louis Stevenson'],
  ['The-Adventures-of-Tom-Sawyer',74,'Mark Twain'],['Little-Women',514,'Louisa May Alcott'],
  ['Dracula',345,'Bram Stoker'],['The-Jungle-Book',236,'Rudyard Kipling'],
  ['Middlemarch',145,'George Eliot'],['David-Copperfield',766,'Charles Dickens'],
  ['Pride-and-Prejudice',1342,'Jane Austen'],
  ['Alice-s-Adventures-in-Wonderland',11,'Lewis Carroll'],
  ['The-Adventures-of-Sherlock-Holmes',1661,'Arthur Conan Doyle'],
  ['The-Time-Machine',35,'H. G. Wells'],
  ['The-War-of-the-Worlds',36,'H. G. Wells'],
  ['The-Wonderful-Wizard-of-Oz',55,'L. Frank Baum'],
  ['A-Tale-of-Two-Cities',98,'Charles Dickens'],
  ['The-Secret-Garden',17396,'Frances Hodgson Burnett']
];
export async function bookCards(selection=cryptoShuffle(books).slice(0,3),limit=24) {
  for (const [slug,id,creator] of selection) {
    const base = `https://raw.githubusercontent.com/GITenberg/${slug}_${id}/master/${id}`;
    let r = await request(base+'-0.txt');
    if (!r.ok) r = await request(base+'.txt');
    if (!r.ok) continue;
    const body = (await r.text()).split(/\*\*\*\s*END OF/i)[0];
    const paragraphs = body.split(/\r?\n\s*\r?\n/).slice(40,-10)
      .map(t=>t.replace(/\s+/g,' ').trim())
      .filter(t=>t.length>=170 && t.length<=365 && /[.!?][”"’]?$/.test(t) && !/gutenberg|copyright|www\.|license|illustration/i.test(t));
    if (!paragraphs.length) continue;
    return cryptoShuffle(paragraphs.map((text,i)=>({
      id:`book-${id}-${i}`,type:'text',label:'human',text,creator,verified:true,
      title:slug.replaceAll('-',' '),origin:'Project Gutenberg via GITenberg',license:'Public domain (US)',
      sourceUrl:`https://www.gutenberg.org/ebooks/${id}`,explanation:'An excerpt from the original public-domain book.'
    }))).slice(0,limit);
  }
  return [];
}

export async function narratedCards(selected) {
  const fallback = ['pride_and_prejudice_librivox','secret_garden_librivox','adventures_sherlock_holmes_rg_librivox','jane_eyre_librivox'];
  let key=selected || pickRandom(fallback);
  if(!selected)try {
    const query=new URLSearchParams({
      q:'collection:librivoxaudio AND language:eng AND (subject:fiction OR subject:travel OR subject:history) AND NOT subject:music',
      'fl[]':'identifier',rows:'30',page:String(1+cryptoIndex(20)),output:'json'
    });
    const response=await request('https://archive.org/advancedsearch.php?'+query);
    const ids=(await response.json()).response.docs.map(d=>d.identifier).filter(id=>/^[a-z0-9_-]+$/i.test(id));
    if(ids.length)key=pickRandom(ids);
  }catch{ /* Fixed collection remains available if discovery is down. */ }
  const r = await request('https://archive.org/metadata/'+key);
  if (!r.ok) return [];
  const {metadata:m,files} = await r.json();
  if (/music|song|opera|hymns/i.test(String(m?.subject)) || !/publicdomain|\/zero\//i.test(m?.licenseurl) || !/librivox/i.test(JSON.stringify(m))) return [];
  return cryptoShuffle(files.filter(f=>/\.mp3$/i.test(f.name) && f.length>90 && f.source==='original')).slice(0,selected?40:8).map(f=>({
    id:'lv-'+key+'-'+f.name,type:'audio',label:'human',verified:true,title:f.title || m.title,
    audio:'https://archive.org/download/'+key+'/'+encodeURIComponent(f.name),bytes:Number(f.size),
    creator:String(f.artist || 'LibriVox volunteers'),origin:String(m.title),license:'Public domain (US)',
    sourceUrl:'https://archive.org/details/'+key,explanation:'A human narrator reading for LibriVox.',
    duration:11,clipStart:0
  }));
}

export async function imageBatch(category,label,tier,cursor){
  const pages=await fetchCommonsCategory(category,{cursor,dir:'ascending',limit:50,iiProps:'url|size|mime|extmetadata'+(label==='human'?'|metadata':'')});
  const filtered=label==='ai' ? pages.filter(p=>
    !category.startsWith('search:') || (p.categories||[]).some(c=>/^Category:(images generated by |ai.generated (?!content detection))/i.test(c.title)) ||
    /(^|[|])(images generated by |ai.generated (?!content detection))/i.test(p.imageinfo?.[0]?.extmetadata?.Categories?.value||'')) : pages;
  return fetchLiveImages([],[],100,tier,label==='human'?[filtered,[],[],[]]:[[],[],filtered,[]]);
}
