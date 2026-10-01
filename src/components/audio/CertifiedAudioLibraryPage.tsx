import React, { useEffect, useMemo, useState } from 'react';
import { AUDIO_TAXONOMY, ASSET_TYPES, EFFECTS, HARMONIC_LANGUAGES, MELODIC_BEHAVIORS, MUSICAL_MOODS, SPATIAL_CHARACTER, TEXTURES } from '../../data/universalAudioTaxonomy.js';
import { getAudioDesignGrammar } from '../../data/audioDesignGrammar.js';
import { Copy, Search, ChevronRight, ChevronDown, Upload, Music2, Check, Download, Sparkles, X } from 'lucide-react';
import { db, getStorage } from '../../lib/firebase.js';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

type SavedAudio = { id:string; files:Array<{name:string,url:string,size:number}>; updatedAt:string };
type ReferenceTrack = { name:string; mimeType:string; data:string };


const pick = (items:string[], index:number) => items.length ? items[index % items.length] : '';

const buildMasterStyleLine = (root:string, genre:string, subgenre:string, element:string, p:any) => {
 const grammar = getAudioDesignGrammar(root, genre, subgenre);
 const rg = grammar.root;
 const gg = grammar.genre;
 const drum = pick([...rg.rhythm, ...rg.groove], Math.max(0, Math.floor(Number(p.bpm) / 10)));
 const bass = pick(rg.bass, element.length);
 const melodicInstrument = gg.characteristicInstruments.includes(element) ? element : pick([element, ...gg.characteristicInstruments], genre.length + subgenre.length);
 const motif = pick([...gg.melodic, ...gg.motifBehavior], element.length + Number(p.bpm));
 const harmony = pick([...gg.harmonic, ...rg.harmonic], genre.length);
 const texture = pick(rg.texture, p.texture.length);
 const space = pick(rg.spatial, p.spatial.length);
 const arrangement = pick(rg.arrangement, Number(p.duration));
 const energyWord = String(p.energy).toLowerCase();
 const moodWord = String(p.mood).toLowerCase();
 const densityWord = String(p.density).toLowerCase();
 return moodWord+' '+(subgenre || genre.toLowerCase())+' with '+drum+', '+bass+', '+melodicInstrument.toLowerCase()+' as the focal melodic voice, '+motif+'; '+harmony+'; '+densityWord+' '+energyWord+' development with '+arrangement+'; '+space+', '+texture+', '+p.effects.toLowerCase()+', and a layered final return.';
};


const buildMasterCoverPrompt = (root:string, genre:string, subgenre:string, element:string, audioMasterPrompt:string) => {
 const g = getAudioDesignGrammar(root, genre, subgenre);
 const audioSignals = [
  genre,
  subgenre,
  element,
  g.root.rhythm.join(', '),
  g.root.bass.join(', '),
  g.genre.harmonic.join(', '),
  g.genre.melodic.join(', '),
  g.genre.characteristicInstruments.join(', '),
  g.root.texture.join(', '),
  g.root.spatial.join(', ')
 ].filter(Boolean).join('; ');
 return 'CERTIFIED VISUAL MASTER PROMPT — SINGLE / ALBUM COVER\\n\\n'+
 'Create an ORIGINAL, finished square cover artwork for a music release whose visual identity is derived directly from the sonic master prompt.\\n\\n'+
 'SOURCE AUDIO CLASSIFICATION\\nDrum Root: '+root+'\\nMelodic Genre: '+genre+'\\nSubgenre: '+subgenre+'\\nConcrete Musical Element: '+element+'\\n\\n'+
 'SONIC CHARACTERISTICS TO TRANSLATE INTO VISUAL LANGUAGE\\n'+audioSignals+'.\\n\\n'+
 'VISUAL TRANSLATION\\nTranslate the rhythm into composition, the bass into visual weight and depth, the harmonic language into color relationships, the melodic language into shapes or gestures, the characteristic instruments into subtle visual motifs, and the texture/spatial character into material, atmosphere, lighting and negative space. The artwork must immediately feel coherent with the selected musical genre without using generic music-cover clichés.\\n\\n'+
 'GENRE VISUAL IDENTITY\\nCreate a distinctive visual vocabulary appropriate to '+genre+(subgenre?' / '+subgenre:'')+' while preserving the specific identity of the '+root+' rhythmic foundation. Use a sophisticated combination of subject matter, geometry, environment, materiality, lighting, perspective, typography-safe composition and visual rhythm.\\n\\n'+
 'ART DIRECTION\\nPremium single-cover / album-cover composition, square 1:1 format, strong focal point, intentional negative space, cinematic depth, refined detail, coherent color palette, tactile materials, controlled contrast, memorable silhouette, contemporary art direction, professional music-industry finish.\\n\\n'+
 'TEXT / TITLE SAFETY\\nLeave a clean, intentional area where the artist and release title can be placed later. Do not generate fake logos, random lettering, watermarks or illegible text.\\n\\n'+
 'ORIGINALITY\\nDo not imitate an existing artist, album cover, photographer, designer or identifiable artwork. Do not reproduce recognizable characters or copyrighted visual signatures. Create a new visual identity from the musical characteristics above.\\n\\n'+
 'AUDIO MASTER PROMPT REFERENCE\\n'+audioMasterPrompt+'\\n\\n'+
 'FINAL CONSTRAINT\\nThe final cover must look like the visual counterpart of this exact instrumental: '+genre+' / '+subgenre+' / '+element+' over a '+root+' rhythmic identity, with every major visual decision serving the sonic character rather than decorating it generically.';
};
\nconst makePrompt=(root:string,genre:string,subgenre:string,element:string,p:any,reference:string)=>{
 const grammar = getAudioDesignGrammar(root, genre, subgenre);
 const styleLine = buildMasterStyleLine(root, genre, subgenre, element, p);
 const avoid = grammar.genre.avoid.length ? grammar.genre.avoid.join('; ') : 'none';
 return 'CERTIFIED AUDIO MASTER PROMPT — MODULAR MUSIC COMPOSITION\\n\\n'+
 'Create an ORIGINAL, finished instrumental composition for the Certified Audio Library.\\n\\n'+
 'GENERATION MODEL: ACE-Step 1.5\\nUse ACE-Step 1.5 to generate the final instrumental. Apply all musical instructions below exactly as the generation specification. ACE-Step 1.5 supports long-form music generation; target a finished 2–3 minute instrumental. Respect the selected BPM, key/scale and time signature when specified. Preserve the selected Drum Root, Melodic Genre, Subgenre and Concrete Musical Element.\\n\\n'+
 'DURATION: approximately '+p.duration+' seconds, strictly within the 2–3 minute range.\\nINSTRUMENTAL ONLY: no lead vocals, no lyrics, no spoken words, no vocal performance.\\n\\n'+
 'TAXONOMY\\nDrum Root: '+root+'\\nMelodic Genre: '+genre+'\\nSubgenre: '+subgenre+'\\nConcrete Musical Element: '+element+'\\nAsset Type: '+p.assetType+'\\nDesign Grammar: '+grammar.version+'\\n\\n'+
 'MASTER STYLE MODULE\\n'+styleLine+'\\n\\n'+
 'MODULE 01 — DRUM IDENTITY\\n'+grammar.root.rhythm.join(', ')+'. Groove: '+grammar.root.groove.join(', ')+'.\\n\\n'+
 'MODULE 02 — BASS IDENTITY\\n'+grammar.root.bass.join(', ')+'.\\n\\n'+
 'MODULE 03 — HARMONIC LANGUAGE\\n'+grammar.genre.harmonic.join(', ')+'. Selected harmonic language: '+p.harmonic+'.\\n\\n'+
 'MODULE 04 — MELODIC LANGUAGE\\n'+grammar.genre.melodic.join(', ')+'. Selected behavior: '+p.melodicBehavior+'. The concrete musical element '+element+' must remain recognizable and central.\\n\\n'+
 'MODULE 05 — INSTRUMENTATION\\nUse '+grammar.genre.characteristicInstruments.join(', ')+', adapted around '+element+'. Do not force instruments that conflict with the selected genre grammar.\\n\\n'+
 'MODULE 06 — TEXTURE / SPACE / EFFECTS\\nTexture: '+p.texture+'. Spatial character: '+p.spatial+'. Effects: '+p.effects+'. Mood: '+p.mood+'. Energy: '+p.energy+'. Density: '+p.density+'.\\n\\n'+
 'MODULE 07 — MOTIF / HOOK\\n'+grammar.genre.motifBehavior.join(', ')+'. Build a memorable central motif, counter-melody and controlled variation. Avoid: '+avoid+'.\\n\\n'+
 'COMPOSITIONAL LOGIC\\nThe Drum Root controls rhythmic identity. The Melodic Genre controls harmonic and melodic vocabulary. The Subgenre refines both without overriding them. The Concrete Musical Element is the recognizable focal point. Preserve the selected grammar while varying micro-details, motifs, voicings, fills, transitions and arrangement. Do not collapse every genre into the same generic sound.\\n\\n'+
 'ARRANGEMENT MODULES\\n[INTRO] establish the selected texture, space and primary motif.\\n[MAIN GROOVE A] introduce the complete '+root+' drum/bass relationship.\\n[DEVELOPMENT] add '+element+', counter-melody and genre-specific instrumentation.\\n[BREAKDOWN / BRIDGE] reduce '+p.density.toLowerCase()+' density and create contrast before the rhythmic return.\\n[MAIN GROOVE B] return with stronger bass, drums and transformed melodic material.\\n[FINAL CHORUS / OUTRO] deliver the fullest variation using the same musical identity, then resolve naturally with a clean ending.\\n\\n'+
 'PRODUCTION\\nProfessional 44.1 kHz stereo character; controlled low end; punchy transients; coherent dynamics; intentional depth; '+p.spatial+'; tasteful '+p.texture.toLowerCase()+' character; no clipping; no excessive loudness; clean beginning and ending.\\n\\n'+
 'REFERENCE TRANSFORMATION\\n'+(reference||'No reference track supplied.')+'\\nUse reference analysis only as high-level sonic guidance. Do not reproduce identifiable melodies, lyrics, samples, recordings, artist signatures or composition fingerprints.\\n\\n'+
 'FINAL CONSTRAINT\\nGenerate a coherent, original, production-ready instrumental track lasting 2–3 minutes while preserving every selected module and the Certified audio design grammar.';
};

export const CertifiedAudioLibraryPage:React.FC=()=>{
 const [root,setRoot]=useState(AUDIO_TAXONOMY.drumRoots[0]);
 const [family,setFamily]=useState(AUDIO_TAXONOMY.genreFamilies[0]);
 const [subgenre,setSubgenre]=useState(family.children?.[0]);
 const [element,setElement]=useState(family.children?.[0]?.elements?.[0]||'Piano');
 const [query,setQuery]=useState(''); const [openRoot,setOpenRoot]=useState(true);
 const [files,setFiles]=useState<SavedAudio['files']>([]); const [references,setReferences]=useState<ReferenceTrack[]>([]);
 const [copied,setCopied]=useState(false); const [loading,setLoading]=useState(false);
 const [assetType,setAssetType]=useState('Full Instrumental Loop'); const [mood,setMood]=useState('Dreamy'); const [texture,setTexture]=useState('Warm');
 const [harmonic,setHarmonic]=useState('Minor'); const [melodicBehavior,setMelodicBehavior]=useState('Loop-Based'); const [spatial,setSpatial]=useState('Wide Stereo'); const [effects,setEffects]=useState('Tape Delay');
 const [energy,setEnergy]=useState('Medium'); const [density,setDensity]=useState('Moderate'); const [bpm,setBpm]=useState(140); const [duration,setDuration]=useState(150);
 const [referenceAnalysis,setReferenceAnalysis]=useState(''); useEffect(()=>{setSubgenre(family.children?.[0]);},[family.id]);
 useEffect(()=>{setElement(subgenre?.elements?.[0]||'Piano');},[subgenre?.id]);
 const currentSubgenres=family.children||[];
 const filteredFamilies=AUDIO_TAXONOMY.genreFamilies.filter(g=>g.title.toLowerCase().includes(query.toLowerCase())||g.children?.some(s=>s.title.toLowerCase().includes(query.toLowerCase())||s.elements?.some(e=>e.toLowerCase().includes(query.toLowerCase()))));
 const params={assetType,mood,texture,harmonic,melodicBehavior,bassLanguage:'deep, rhythmically locked to the selected drum root and complementary to the melodic element',spatial,effects,energy,density,bpm,duration};
 const prompt=useMemo(()=>makePrompt(root.title,family.title,subgenre?.title||'',element,params,referenceAnalysis),[root,family,subgenre,element,assetType,mood,texture,harmonic,melodicBehavior,spatial,effects,energy,density,bpm,duration,referenceAnalysis]);
 const coverPrompt=useMemo(()=>buildMasterCoverPrompt(root.title,family.title,subgenre?.title||'',element,prompt),[root,family,subgenre,element,prompt]);

 const loadSaved=async()=>{try{const snap=await getDoc(doc(db,'certified_audio_assets',root.id+'__'+family.id+'__'+(subgenre?.id||'')));if(snap.exists()){const d=snap.data() as any;setFiles(d.files||[]);}}catch(e){console.warn(e);}};
 useEffect(()=>{loadSaved();},[root.id,family.id,subgenre?.id]);
 const copyPrompt=async()=>{await navigator.clipboard.writeText(prompt);setCopied(true);setTimeout(()=>setCopied(false),1400);};
 const readReference=async(file:File):Promise<ReferenceTrack>=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({name:file.name,mimeType:file.type||'audio/mpeg',data:String(reader.result).split(',')[1]||''});reader.onerror=reject;reader.readAsDataURL(file);});
 const addReferences=async(e:React.ChangeEvent<HTMLInputElement>)=>{const selected=Array.from(e.target.files||[]);if(!selected.length)return;try{const next=await Promise.all(selected.slice(0,4).map(readReference));setReferences(prev=>[...prev,...next].slice(0,4));}catch(err){console.error(err);}finally{e.target.value='';}};
 const upload=async(e:React.ChangeEvent<HTMLInputElement>)=>{const selected=Array.from(e.target.files||[]);if(!selected.length)return;setLoading(true);try{const next=[...files];for(const file of selected){const path='audio-library/'+root.id+'/'+family.id+'/'+(subgenre?.id||'root')+'/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');const snapshot=await uploadBytes(ref(getStorage(),path),file);const url=await getDownloadURL(snapshot.ref);next.push({name:file.name,url,size:file.size});}await setDoc(doc(db,'certified_audio_assets',root.id+'__'+family.id+'__'+(subgenre?.id||'')),{files:next,updatedAt:new Date().toISOString()},{merge:true});setFiles(next);}catch(err){console.error(err);}finally{setLoading(false);e.target.value='';}};
 const exportTaxonomy=()=>{const blob=new Blob([JSON.stringify(AUDIO_TAXONOMY,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='certified-universal-audio-taxonomy.json';a.click();URL.revokeObjectURL(a.href);};

 return <section className="bg-white border border-[#CBD5E1] shadow-xs font-mono text-[#0F172A]">
  <header className="p-5 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
   <div className="flex items-center gap-3"><div className="w-9 h-9 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] flex items-center justify-center"><Music2 className="w-4 h-4"/></div><div><div className="font-display font-black uppercase text-sm">Universal Audio Library</div><div className="text-[10px] text-[#64748B] uppercase">Drum Root → Melodic Genre → Subgenre → Musical Element → Master Prompt → 2–3 min Instrumental</div></div></div>
   <div className="flex gap-2"><button onClick={exportTaxonomy} className="px-3 py-2 border border-[#CBD5E1] text-[10px] uppercase font-black"><Download className="w-3 h-3 inline mr-1"/>Export JSON</button><button onClick={()=>setOpenRoot(!openRoot)} className="px-3 py-2 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-[10px] uppercase font-black">{openRoot?'Réduire':'Déplier'}</button></div>
  </header>
  {openRoot&&<div className="p-5 space-y-5">
   <div className="flex flex-wrap gap-2">{AUDIO_TAXONOMY.drumRoots.map(r=><button key={r.id} onClick={()=>setRoot(r)} className={'px-3 py-2 border text-[10px] font-black uppercase '+(root.id===r.id?'bg-[#2563EB] text-white border-[#2563EB]':'border-[#CBD5E1] bg-white')}>{r.title}</button>)}</div>
   <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search genre, subgenre or musical element..." className="w-full pl-9 pr-3 py-2 border border-[#CBD5E1] bg-[#F8FAFC] text-xs"/></div>
   <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
    <div className="border border-[#CBD5E1] p-3 max-h-[520px] overflow-auto"><div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">{root.title} // Drum Families</div>{root.children?.map(c=><button key={c.id} onClick={()=>setElement(c.elements?.[0]||element)} className="w-full text-left px-2 py-2 border-b border-[#E2E8F0] text-[10px]">{c.title}</button>)}</div>
    <div className="border border-[#CBD5E1] p-3 max-h-[520px] overflow-auto"><div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">Melodic Genre // Family</div>{filteredFamilies.map(g=><button key={g.id} onClick={()=>setFamily(g)} className={'w-full text-left px-2 py-2 border-b border-[#E2E8F0] text-[10px] '+(family.id===g.id?'bg-[#EFF6FF] font-black':'')}>{g.title}<ChevronRight className="inline w-3 h-3 ml-1"/></button>)}</div>
    <div className="border border-[#CBD5E1] p-3 max-h-[520px] overflow-auto"><div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">{family.title} // Subgenres</div>{currentSubgenres.map(s=><button key={s.id} onClick={()=>setSubgenre(s)} className={'w-full text-left px-2 py-2 border-b border-[#E2E8F0] text-[10px] '+(subgenre?.id===s.id?'bg-[#EFF6FF] font-black':'')}>{s.title}<ChevronDown className="inline w-3 h-3 ml-1"/></button>)}</div>
   </div>
   <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.4fr] gap-4">
    <div className="border border-[#CBD5E1] p-4 space-y-4">
     <div className="text-[10px] font-black uppercase text-[#2563EB]">Musical Parameters</div><div className="text-[10px] text-[#64748B] uppercase">Selected element: <b>{element}</b></div>
     <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <select value={assetType} onChange={e=>setAssetType(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{ASSET_TYPES.map(x=><option key={x}>{x}</option>)}</select>
      <select value={harmonic} onChange={e=>setHarmonic(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{HARMONIC_LANGUAGES.map(x=><option key={x}>{x}</option>)}</select>
      <select value={melodicBehavior} onChange={e=>setMelodicBehavior(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{MELODIC_BEHAVIORS.map(x=><option key={x}>{x}</option>)}</select>
      <select value={texture} onChange={e=>setTexture(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{TEXTURES.map(x=><option key={x}>{x}</option>)}</select>
      <select value={spatial} onChange={e=>setSpatial(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{SPATIAL_CHARACTER.map(x=><option key={x}>{x}</option>)}</select>
      <select value={effects} onChange={e=>setEffects(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{EFFECTS.map(x=><option key={x}>{x}</option>)}</select>
      <select value={mood} onChange={e=>setMood(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{MUSICAL_MOODS.map(x=><option key={x}>{x}</option>)}</select>
      <select value={energy} onChange={e=>setEnergy(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{['Minimal','Low','Medium','High','Extreme'].map(x=><option key={x}>{x}</option>)}</select>
      <select value={density} onChange={e=>setDensity(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{['Sparse','Light','Moderate','Dense','Maximal'].map(x=><option key={x}>{x}</option>)}</select>
      <select value={duration} onChange={e=>setDuration(Number(e.target.value))} className="border border-[#CBD5E1] p-2 text-[10px]"><option value={120}>2:00</option><option value={150}>2:30</option><option value={180}>3:00</option></select>
      <input type="number" min="60" max="220" value={bpm} onChange={e=>setBpm(Number(e.target.value))} className="border border-[#CBD5E1] p-2 text-[10px]" placeholder="BPM"/>
     </div>
     <div className="border border-[#E2E8F0] p-3">
      <div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">Reference Tracks</div><div className="text-[10px] text-[#64748B] mb-2">Up to 4 references. The system analyzes their production characteristics and transforms them into an original generation brief.</div>
      <label className="flex items-center justify-center gap-2 border border-dashed border-[#2563EB] bg-[#EFF6FF] p-3 cursor-pointer text-[10px] font-black uppercase"><Upload className="w-4 h-4"/> Add reference tracks<input type="file" multiple accept="audio/*" onChange={addReferences} className="hidden"/></label>
      {references.length>0&&<div className="mt-2 space-y-1">{references.map((r,i)=><div key={i} className="flex items-center justify-between border border-[#E2E8F0] p-2 text-[10px]"><span>{r.name}</span><button onClick={()=>setReferences(x=>x.filter((_,j)=>j!==i))}><X className="w-3 h-3"/></button></div>)}</div>}
     </div>
    </div>
    <div className="border border-[#CBD5E1] p-4 space-y-3">
     <div className="flex items-center justify-between gap-2"><div><div className="text-[10px] font-black uppercase text-[#2563EB]">Master Prompt</div><div className="text-xs font-black uppercase">{element}</div></div><button onClick={copyPrompt} className="px-2 py-1 border border-[#2563EB] text-[#2563EB] text-[10px]">{copied?<Check className="w-3 h-3 inline"/>:<Copy className="w-3 h-3 inline"/>} {copied?'Copied':'Copy Prompt'}</button></div>
     <textarea readOnly value={prompt} className="w-full min-h-[330px] border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-[10px] leading-relaxed resize-y"/>
     <div className="border-t border-[#E2E8F0] pt-3">
      <div className="text-[10px] font-black uppercase text-[#2563EB] mb-1">Master Cover Prompt</div>
      <div className="text-[9px] text-[#64748B] uppercase mb-2">Automatically derived from the instrumental master prompt and its genre characteristics</div>
      <textarea readOnly value={coverPrompt} className="w-full min-h-[260px] border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-[10px] leading-relaxed resize-y"/>
     </div>
     <label className="flex items-center justify-center gap-2 border border-dashed border-[#CBD5E1] p-3 cursor-pointer text-[10px] font-black uppercase"><Upload className="w-4 h-4"/> Upload existing audio<input type="file" multiple accept="audio/*,.mid,.midi" onChange={upload} className="hidden"/></label>
     {files.length>0&&<div className="space-y-2">{files.map((f,i)=><div key={i} className="border border-[#E2E8F0] p-2"><audio controls src={f.url} className="w-full"/><div className="text-[9px] mt-1">{f.name}</div></div>)}</div>}
    </div>
   </div>
  </div>}
 </section>;
};