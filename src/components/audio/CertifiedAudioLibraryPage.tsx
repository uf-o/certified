import React, { useEffect, useMemo, useState } from 'react';
import { AUDIO_TAXONOMY, ASSET_TYPES, EFFECTS, HARMONIC_LANGUAGES, MELODIC_BEHAVIORS, MUSICAL_MOODS, SPATIAL_CHARACTER, TEXTURES } from '../../data/universalAudioTaxonomy.js';
import { Copy, Search, ChevronRight, ChevronDown, Upload, Music2, Check, Download, X } from 'lucide-react';
import { db, getStorage } from '../../lib/firebase.js';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { buildKaizenGuidance, emptyKaizenProfile, kaizenBaseVersion, learnKaizen, type KaizenDimension, type KaizenProfile } from '../../lib/kaizen.js';
import { renderSampledInstrumental, type MelodySample, type DrumSample } from '../../lib/audioSampler.js';

type SavedAudio = { id:string; files:Array<{name:string,url:string,size:number}>; updatedAt:string };

const ROOT_PROMPTS:Record<string,string> = {
  'BOOM BAP':'swung, humanized breakbeat pocket, punchy kick and snare, ghost notes, microtiming, chopped breaks',
  'TRAP':'bouncy 808 rolls, crisp snare/clap, fast hi-hat subdivisions, triplets, rolls, stutters and controlled negative space',
  'DRILL':'syncopated kicks, sliding 808 bass, triplet hats, irregular accents, rhythmic displacement and deliberate negative space',
  'AFROBEAT':'layered interlocking percussion, syncopation, polyrhythm, cross-rhythm, cyclic groove and humanized dance feel'
};

const makeCompositionBlueprint=(root:string,genre:string,subgenre:string,element:string,p:any,kaizenGuidance:string)=>{
  return 'CERTIFIED AUDIO COMPOSITION BLUEPRINT — MELODY SAMPLE + DRUM APPLICATION\\n\\n'+
  'Do NOT generate a new melody with an AI model.\\n'+
  'MELODY SOURCE: SAMPLE one existing Certified melodic sample from the selected melodic genre/subgenre bank. Do not compose or generate a new melody.\\n'+
  'DRUM SOURCE: SAMPLE one existing Certified percussion/drum pattern from the selected PRIMARY DRUM ROOT category. Do not synthesize or invent a new drum pattern.\\n'+
  'TEMPO SYNCHRONIZATION: assign one COMMON BPM to both sampled sources. Time-stretch/quantize the melody sample and drum sample as needed so both follow the exact same tempo, bar length and downbeat grid.\\n'+
  'JOINING: combine the sampled melodic source and sampled percussion source into one synchronized instrumental while preserving the identity of each source.\\n\\n'+
  'TAXONOMY\\nDrum Root: '+root+'\\nDrum Language: '+ROOT_PROMPTS[root]+'\\nMelodic Genre: '+genre+'\\nSubgenre: '+subgenre+'\\nConcrete Musical Element: '+element+'\\nAsset Type: '+p.assetType+'\\n\\n'+
  'MUSICAL PARAMETERS\\nHarmonic Language: '+p.harmonic+'\\nMelodic Behavior: '+p.melodicBehavior+'\\nBass Language: '+p.bassLanguage+'\\nTexture: '+p.texture+'\\nSpatial Character: '+p.spatial+'\\nEffects: '+p.effects+'\\nMood: '+p.mood+'\\nEnergy: '+p.energy+'\\nDensity: '+p.density+'\\nTempo: '+p.bpm+' BPM\\nDuration: '+p.duration+' seconds\\n\\n'+
  'APPLICATION LOGIC\\n1. Sample one melodic motif belonging to the selected melodic genre.\\n2. Preserve the sampled motif identity; do not invent a replacement melody.\\n3. Adapt only key, octave and playback placement when necessary.\\n4. Apply the selected Drum Root rhythmic grammar underneath the sampled melody.\\n5. Keep melody and drums locked to the selected BPM.\\n6. Preserve the selected genre/subgenre identity throughout the arrangement.\\n'+
  'KAIZEN\\n'+kaizenGuidance+'\\n\\n'+
  'FINAL RESULT\\nA 2–3 minute instrumental assembled from a genre-specific melodic sample plus the selected drum-root grammar.';};

export const CertifiedAudioLibraryPage:React.FC=()=>{
 const [root,setRoot]=useState(AUDIO_TAXONOMY.drumRoots[0]);
 const [family,setFamily]=useState(AUDIO_TAXONOMY.genreFamilies[0]);
 const [subgenre,setSubgenre]=useState(family.children?.[0]);
 const [element,setElement]=useState(family.children?.[0]?.elements?.[0]||'Piano');
 const [query,setQuery]=useState(''); const [openRoot,setOpenRoot]=useState(true);
 const [files,setFiles]=useState<SavedAudio['files']>([]);
 const [composedUrl,setComposedUrl]=useState(''); const [loading,setLoading]=useState(false);
 const [assetType,setAssetType]=useState('Full Instrumental Loop'); const [mood,setMood]=useState('Dreamy'); const [texture,setTexture]=useState('Warm');
 const [harmonic,setHarmonic]=useState('Minor'); const [melodicBehavior,setMelodicBehavior]=useState('Loop-Based'); const [spatial,setSpatial]=useState('Wide Stereo'); const [effects,setEffects]=useState('Tape Delay');
 const [energy,setEnergy]=useState('Medium'); const [density,setDensity]=useState('Moderate'); const [bpm,setBpm]=useState(140); const [duration,setDuration]=useState(150);
 const [copied,setCopied]=useState(false); const [compositionPrompt,setCompositionPrompt]=useState('');
 const [sampledMelody,setSampledMelody]=useState<MelodySample|null>(null); const [sampledDrums,setSampledDrums]=useState<DrumSample|null>(null);
 const [kaizenProfile,setKaizenProfile]=useState<KaizenProfile|null>(null); const [kaizenSaved,setKaizenSaved]=useState(false);

 useEffect(()=>{setSubgenre(family.children?.[0]);},[family.id]);
 useEffect(()=>{setElement(subgenre?.elements?.[0]||'Piano');},[subgenre?.id]);
 const currentSubgenres=family.children||[];
 const filteredFamilies=AUDIO_TAXONOMY.genreFamilies.filter(g=>g.title.toLowerCase().includes(query.toLowerCase())||g.children?.some(s=>s.title.toLowerCase().includes(query.toLowerCase())||s.elements?.some(e=>e.toLowerCase().includes(query.toLowerCase()))));
 const params={assetType,mood,texture,harmonic,melodicBehavior,bassLanguage:'deep, rhythmically locked to the selected drum root and complementary to the sampled melodic element',spatial,effects,energy,density,bpm,duration};
 const kaizenScope='audio__'+root.id+'__'+family.id+'__'+(subgenre?.id||'root');
 const kaizenGuidance=useMemo(()=>buildKaizenGuidance(kaizenProfile,'audio'),[kaizenProfile]);
 const compositionPrompt=useMemo(()=>makeCompositionBlueprint(root.title,family.title,subgenre?.title||'',element,params,kaizenGuidance),[root,family,subgenre,element,assetType,mood,texture,harmonic,melodicBehavior,spatial,effects,energy,density,bpm,duration,kaizenGuidance]);

 const loadSaved=async()=>{try{const snap=await getDoc(doc(db,'certified_audio_assets',root.id+'__'+family.id+'__'+(subgenre?.id||'')));if(snap.exists()){const d=snap.data() as any;setFiles(d.files||[]);}}catch(e){console.warn(e);}};
 useEffect(()=>{loadSaved();},[root.id,family.id,subgenre?.id]);
 useEffect(()=>{(async()=>{try{const snap=await getDoc(doc(db,'certified_kaizen_brain',kaizenScope));if(snap.exists())setKaizenProfile(snap.data() as KaizenProfile);else setKaizenProfile(emptyKaizenProfile(kaizenScope,kaizenBaseVersion('audio')));}catch{setKaizenProfile(emptyKaizenProfile(kaizenScope,kaizenBaseVersion('audio')));}})();},[kaizenScope]);

 const copyPrompt=async()=>{await navigator.clipboard.writeText(compositionPrompt);setCopied(true);setTimeout(()=>setCopied(false),1400);};

 const composeInstrumental=async()=>{
  setLoading(true); setComposedUrl('');
  try{
   const result=await renderSampledInstrumental({genre:family.title,subgenre:subgenre?.title||'',root:root.title as 'BOOM BAP'|'TRAP'|'DRILL'|'AFROBEAT',bpm,durationSeconds:duration});
   setSampledMelody(result.sample); setSampledDrums(result.drumSample);
   setCompositionPrompt(compositionPrompt);
   const filename='certified-'+root.id+'-'+family.id+'-'+result.sample.id+'-'+Date.now()+'.wav';
   const storagePath='audio-library/composed/'+root.id+'/'+family.id+'/'+(subgenre?.id||'root')+'/'+filename;
   const snapshot=await uploadBytes(ref(getStorage(),storagePath),result.blob);
   const url=await getDownloadURL(snapshot.ref);
   setComposedUrl(url);
   const next=[...files,{name:filename,url,size:result.blob.size}];
   await setDoc(doc(db,'certified_audio_assets',root.id+'__'+family.id+'__'+(subgenre?.id||'')),{
    root:root.title,genre:family.title,subgenre:subgenre?.title||'',element,assetType,mood,texture,harmonic,melodicBehavior,spatial,effects,energy,density,bpm,durationTargetSeconds:duration,
    compositionMethod:'MELODY_SAMPLE + DRUM_ROOT_APPLICATION',sampledMelodyId:result.sample.id,sampledMelodyDescription:result.sample.description,sampledDrumId:result.drumSample.id,sampledDrumDescription:result.drumSample.description,commonBpm:bpm,tempoSynchronization:'COMMON BPM / SHARED BAR GRID',prompt:compositionPrompt,files:next,updatedAt:new Date().toISOString()
   },{merge:true});
   setFiles(next);
  }catch(err:any){console.error(err);alert(err.message||'Composition failed.');}
  finally{setLoading(false);}
 };

 const rateKaizen=async(ratings:Partial<Record<KaizenDimension,number>>)=>{
  const base=kaizenProfile||emptyKaizenProfile(kaizenScope,kaizenBaseVersion('audio'));
  const next=learnKaizen(base,ratings,kaizenBaseVersion('audio')); setKaizenProfile(next); setKaizenSaved(true); setTimeout(()=>setKaizenSaved(false),1600);
  try{await setDoc(doc(db,'certified_kaizen_brain',kaizenScope),next,{merge:true});}catch(e){console.warn('Kaizen persistence failed',e);}
 };

 const upload=async(e:React.ChangeEvent<HTMLInputElement>)=>{
  const selected=Array.from(e.target.files||[]); if(!selected.length)return; setLoading(true);
  try{
   const next=[...files];
   for(const file of selected){
    const path='audio-library/'+root.id+'/'+family.id+'/'+(subgenre?.id||'root')+'/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');
    const snapshot=await uploadBytes(ref(getStorage(),path),file); const url=await getDownloadURL(snapshot.ref);
    next.push({name:file.name,url,size:file.size});
   }
   await setDoc(doc(db,'certified_audio_assets',root.id+'__'+family.id+'__'+(subgenre?.id||'')),{files:next,updatedAt:new Date().toISOString()},{merge:true}); setFiles(next);
  }catch(err){console.error(err);}finally{setLoading(false);e.target.value='';}
 };

 const exportTaxonomy=()=>{const blob=new Blob([JSON.stringify(AUDIO_TAXONOMY,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='certified-universal-audio-taxonomy.json';a.click();URL.revokeObjectURL(a.href);};

 return <section className="bg-white border border-[#CBD5E1] shadow-xs font-mono text-[#0F172A]">
  <header className="p-5 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
   <div className="flex items-center gap-3"><div className="w-9 h-9 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] flex items-center justify-center"><Music2 className="w-4 h-4"/></div><div><div className="font-display font-black uppercase text-sm">Universal Audio Library</div><div className="text-[10px] text-[#64748B] uppercase">Drum Root → Melodic Genre → Subgenre → Musical Element → Melody Sample → Drum Application</div></div></div>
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
    </div>
    <div className="border border-[#CBD5E1] p-4 space-y-3">
     <div className="flex items-center justify-between gap-2"><div><div className="text-[10px] font-black uppercase text-[#2563EB]">Composition Blueprint</div><div className="text-xs font-black uppercase">{element}</div></div><button onClick={copyPrompt} className="px-2 py-1 border border-[#2563EB] text-[#2563EB] text-[10px]">{copied?<Check className="w-3 h-3 inline"/>:<Copy className="w-3 h-3 inline"/>} {copied?'Copied':'Copy Blueprint'}</button></div>
     <textarea readOnly value={compositionPrompt} className="w-full min-h-[300px] border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-[10px] leading-relaxed resize-y"/>
     <button onClick={composeInstrumental} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-[#0F172A] text-white p-3 text-[11px] font-black uppercase disabled:opacity-50"><Music2 className="w-4 h-4"/>{loading?'Sampling melody + drums + synchronizing...':'Sample Melody + Sample Drums + Sync'}</button>
     <div className="text-[9px] text-[#64748B] uppercase text-center">No AI generation · melodic sample bank + Drum Root sample bank · common BPM synchronization · {Math.floor(duration/60)}:{String(duration%60).padStart(2,'0')}</div>
     {(sampledMelody||sampledDrums)&&<div className="border border-[#2563EB] bg-[#EFF6FF] p-3"><div className="text-[9px] font-black uppercase text-[#2563EB]">SAMPLED SOURCES // SYNCHRONIZED</div>{sampledMelody&&<div className="mt-2"><div className="text-[8px] font-black uppercase text-[#2563EB]">Melody Sample</div><div className="text-[11px] font-black mt-1">{sampledMelody.id}</div><div className="text-[9px] text-[#475569]">{sampledMelody.description}</div></div>}{sampledDrums&&<div className="mt-3"><div className="text-[8px] font-black uppercase text-[#2563EB]">Drum / Percussion Sample</div><div className="text-[11px] font-black mt-1">{sampledDrums.id}</div><div className="text-[9px] text-[#475569]">{sampledDrums.description}</div></div>}<div className="mt-3 text-[8px] font-mono uppercase">Common BPM: {bpm} · Shared 4/4 bar grid · Primary Drum Root: {root.title}</div></div>}
     {composedUrl&&<div className="border border-[#2563EB] bg-[#EFF6FF] p-3"><div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">Composed Instrumental</div><audio controls src={composedUrl} className="w-full"/><a href={composedUrl} target="_blank" rel="noreferrer" className="text-[10px] text-[#2563EB]">Open composed audio</a><div className="mt-4 border-t border-[#CBD5E1] pt-3"><div className="text-[9px] font-black uppercase text-[#2563EB]">KAIZEN BRAIN // LEARN FROM THIS RESULT</div><div className="text-[9px] text-[#64748B] mt-1">The taxonomy, sampled melody source and Drum Root grammar remain immutable; only micro-detail guidance is learned.</div><div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">{([['rhythm','Drums'],['melody','Melody / Harmony'],['texture','Texture / Mix'],['arrangement','Arrangement']] as [KaizenDimension,string][]).map(([dimension,label])=><div key={dimension} className="border border-[#E2E8F0] p-2"><div className="text-[8px] font-black uppercase mb-1">{label}</div><div className="flex gap-1">{[1,2,3,4,5].map(score=><button key={score} onClick={()=>rateKaizen({[dimension]:score})} className="w-5 h-5 border border-[#CBD5E1] text-[8px] hover:bg-[#2563EB] hover:text-white">{score}</button>)}</div></div>)}</div>{kaizenSaved&&<div className="mt-2 text-[9px] font-black text-[#2563EB]">KAIZEN MEMORY UPDATED</div>}</div></div>}
     <label className="flex items-center justify-center gap-2 border border-dashed border-[#CBD5E1] p-3 cursor-pointer text-[10px] font-black uppercase"><Upload className="w-4 h-4"/> Upload existing audio<input type="file" multiple accept="audio/*,.mid,.midi" onChange={upload} className="hidden"/></label>
     {files.length>0&&<div className="space-y-2">{files.map((f,i)=><div key={i} className="border border-[#E2E8F0] p-2"><audio controls src={f.url} className="w-full"/><div className="text-[9px] mt-1">{f.name}</div></div>)}</div>}
    </div>
   </div>
  </div>}
 </section>;
};
