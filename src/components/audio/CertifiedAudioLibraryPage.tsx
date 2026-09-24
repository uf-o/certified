import React, { useEffect, useMemo, useState } from 'react';
import { AUDIO_TAXONOMY, ASSET_TYPES, EFFECTS, HARMONIC_LANGUAGES, MELODIC_BEHAVIORS, MUSICAL_MOODS, SPATIAL_CHARACTER, TEXTURES } from '../../data/universalAudioTaxonomy.js';
import { Copy, Search, ChevronRight, ChevronDown, Upload, Music2, Check, Download, Sparkles, X } from 'lucide-react';
import { db, getStorage } from '../../lib/firebase.js';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { buildKaizenGuidance, emptyKaizenProfile, kaizenBaseVersion, learnKaizen, type KaizenDimension, type KaizenProfile } from '../../lib/kaizen.js';

type SavedAudio = { id:string; files:Array<{name:string,url:string,size:number}>; updatedAt:string };
type ReferenceTrack = { name:string; mimeType:string; data:string };

const ROOT_PROMPTS:Record<string,string> = {
  'BOOM BAP':'swung, humanized breakbeat pocket, punchy kick and snare, ghost notes, microtiming, chopped breaks',
  'TRAP':'bouncy 808 rolls, crisp snare/clap, fast hi-hat subdivisions, triplets, rolls, stutters and controlled negative space',
  'DRILL':'syncopated kicks, sliding 808 bass, triplet hats, irregular accents, rhythmic displacement and deliberate negative space',
  'AFROBEAT':'layered interlocking percussion, syncopation, polyrhythm, cross-rhythm, cyclic groove and humanized dance feel'
};
const styleSentence=(root:string)=>root==='TRAP'
?'Dreamy post-genre trap with bouncy 808 rolls, soft crystal bells, luminous synth layers, ethereal pads, rising synth and distant choir; weightless half-time bridge with a beat drop; wide airy mix with soft tape saturation and layered final chorus.'
:root==='DRILL'
?'Dark atmospheric drill with elastic sliding 808s, syncopated kicks, tight triplet hats, haunting melodic motif, spacious negative space, evolving pads, a restrained breakdown and a powerful final return.'
:root==='BOOM BAP'
?'Dusty cinematic boom bap with a deep pocket, swung breakbeat drums, chopped melodic motif, warm bass, textured samples, subtle tape character, a stripped bridge and a layered final return.'
:'Organic futuristic Afrobeat with interlocking percussion, syncopated groove, melodic guitar and keys, deep bass, luminous textures, call-and-response motifs, a spacious breakdown and a celebratory final return.';

const makePrompt=(root:string,genre:string,subgenre:string,element:string,p:any,reference:string,kaizenGuidance:string)=>{
return 'CERTIFIED AUDIO MASTER PROMPT — END-TO-END INSTRUMENTAL GENERATION\n\n'+
'Create an ORIGINAL, finished instrumental composition for the Certified Audio Library.\n\n'+
'DURATION: approximately '+p.duration+' seconds, strictly within the 2–3 minute range.\nINSTRUMENTAL ONLY: no lead vocals, no lyrics, no spoken words, no vocal performance.\n\n'+
'TAXONOMY\nDrum Root: '+root+'\nDrum Language: '+ROOT_PROMPTS[root]+'\nMelodic Genre: '+genre+'\nSubgenre: '+subgenre+'\nConcrete Musical Element: '+element+'\nAsset Type: '+p.assetType+'\n\n'+
'MUSICAL PARAMETERS\nHarmonic Language: '+p.harmonic+'\nMelodic Behavior: '+p.melodicBehavior+'\nBass Language: '+p.bassLanguage+'\nTexture: '+p.texture+'\nSpatial Character: '+p.spatial+'\nEffects: '+p.effects+'\nMood: '+p.mood+'\nEnergy: '+p.energy+'\nDensity: '+p.density+'\nTempo: '+p.bpm+' BPM\n\n'+
'CORE SONIC IDENTITY\n'+styleSentence(root)+'\n\n'+
'COMPOSITIONAL LOGIC\nUse the selected drum root as the rhythmic identity and the selected melodic genre/subgenre as the melodic vocabulary. Make the concrete musical element the recognizable sonic focal point. Build original motifs, chord movement, counter-melody and rhythmic variation rather than generic stock loops. Maintain a strong central hook and enough arrangement space for a future vocal.\n\n'+
'ARRANGEMENT\n[INTRO] establish the sonic world and primary motif.\n[MAIN GROOVE A] introduce the complete drum/bass relationship.\n[DEVELOPMENT] add melodic layers, counter-melody and controlled variation.\n[BREAKDOWN / BRIDGE] reduce density, create contrast and prepare a beat drop or rhythmic return.\n[MAIN GROOVE B] return with stronger bass, drums and layered melodic material.\n[FINAL CHORUS / OUTRO] deliver the fullest variation, then resolve naturally with a clean ending.\nThe sections must feel like one continuous composition rather than unrelated generated fragments.\n\n'+
'PRODUCTION\nProfessional 44.1 kHz stereo character; controlled low end; punchy transients; coherent dynamics; intentional depth; wide but stable stereo image; tasteful saturation; no clipping; no excessive loudness; clean beginning and ending.\n\n'+
'REFERENCE TRANSFORMATION\n'+(reference||'No reference track supplied.')+'\nUse reference analysis only as high-level sonic guidance. Do not reproduce identifiable melodies, lyrics, samples, recordings, artist signatures or composition fingerprints.\n\n'+
'KAIZEN CONTINUOUS IMPROVEMENT\nThe Certified Kaizen brain may improve micro-details from accumulated feedback, but it MUST NOT change the selected taxonomy, drum-root identity, melodic genre hierarchy, or base audio grammar.\n'+kaizenGuidance+'\n\n'+
'FINAL CONSTRAINT\nGenerate a coherent, original, production-ready instrumental track lasting 2–3 minutes.';
};

export const CertifiedAudioLibraryPage:React.FC=()=>{
 const [root,setRoot]=useState(AUDIO_TAXONOMY.drumRoots[0]);
 const [family,setFamily]=useState(AUDIO_TAXONOMY.genreFamilies[0]);
 const [subgenre,setSubgenre]=useState(family.children?.[0]);
 const [element,setElement]=useState(family.children?.[0]?.elements?.[0]||'Piano');
 const [query,setQuery]=useState(''); const [openRoot,setOpenRoot]=useState(true);
 const [files,setFiles]=useState<SavedAudio['files']>([]); const [references,setReferences]=useState<ReferenceTrack[]>([]);
 const [generatedUrl,setGeneratedUrl]=useState(''); const [copied,setCopied]=useState(false); const [loading,setLoading]=useState(false);
 const [assetType,setAssetType]=useState('Full Instrumental Loop'); const [mood,setMood]=useState('Dreamy'); const [texture,setTexture]=useState('Warm');
 const [harmonic,setHarmonic]=useState('Minor'); const [melodicBehavior,setMelodicBehavior]=useState('Loop-Based'); const [spatial,setSpatial]=useState('Wide Stereo'); const [effects,setEffects]=useState('Tape Delay');
 const [energy,setEnergy]=useState('Medium'); const [density,setDensity]=useState('Moderate'); const [bpm,setBpm]=useState(140); const [duration,setDuration]=useState(150);
 const [referenceAnalysis,setReferenceAnalysis]=useState(''); const [generatedPrompt,setGeneratedPrompt]=useState('');
 const [kaizenProfile,setKaizenProfile]=useState<KaizenProfile|null>(null); const [kaizenSaved,setKaizenSaved]=useState(false); const [kaizenDiagnosis,setKaizenDiagnosis]=useState<any>(null);

 useEffect(()=>{setSubgenre(family.children?.[0]);},[family.id]);
 useEffect(()=>{setElement(subgenre?.elements?.[0]||'Piano');},[subgenre?.id]);
 const currentSubgenres=family.children||[];
 const filteredFamilies=AUDIO_TAXONOMY.genreFamilies.filter(g=>g.title.toLowerCase().includes(query.toLowerCase())||g.children?.some(s=>s.title.toLowerCase().includes(query.toLowerCase())||s.elements?.some(e=>e.toLowerCase().includes(query.toLowerCase()))));
 const params={assetType,mood,texture,harmonic,melodicBehavior,bassLanguage:'deep, rhythmically locked to the selected drum root and complementary to the melodic element',spatial,effects,energy,density,bpm,duration};
 const kaizenScope='audio__'+root.id+'__'+family.id+'__'+(subgenre?.id||'root');
 const kaizenGuidance=useMemo(()=>buildKaizenGuidance(kaizenProfile,'audio'),[kaizenProfile]);
 const prompt=useMemo(()=>makePrompt(root.title,family.title,subgenre?.title||'',element,params,referenceAnalysis,kaizenGuidance),[root,family,subgenre,element,assetType,mood,texture,harmonic,melodicBehavior,spatial,effects,energy,density,bpm,duration,referenceAnalysis,kaizenGuidance]);

 const loadSaved=async()=>{try{const snap=await getDoc(doc(db,'certified_audio_assets',root.id+'__'+family.id+'__'+(subgenre?.id||'')));if(snap.exists()){const d=snap.data() as any;setFiles(d.files||[]);}}catch(e){console.warn(e);}};
 useEffect(()=>{loadSaved();},[root.id,family.id,subgenre?.id]);
 useEffect(()=>{(async()=>{try{const snap=await getDoc(doc(db,'certified_kaizen_brain',kaizenScope));if(snap.exists())setKaizenProfile(snap.data() as KaizenProfile);else setKaizenProfile(emptyKaizenProfile(kaizenScope,kaizenBaseVersion('audio')));}catch{setKaizenProfile(emptyKaizenProfile(kaizenScope,kaizenBaseVersion('audio')));}})();},[kaizenScope]);
 const copyPrompt=async()=>{await navigator.clipboard.writeText(generatedPrompt||prompt);setCopied(true);setTimeout(()=>setCopied(false),1400);};
 const readReference=async(file:File):Promise<ReferenceTrack>=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve({name:file.name,mimeType:file.type||'audio/mpeg',data:String(reader.result).split(',')[1]||''});reader.onerror=reject;reader.readAsDataURL(file);});
 const addReferences=async(e:React.ChangeEvent<HTMLInputElement>)=>{const selected=Array.from(e.target.files||[]);if(!selected.length)return;try{const next=await Promise.all(selected.slice(0,4).map(readReference));setReferences(prev=>[...prev,...next].slice(0,4));}catch(err){console.error(err);}finally{e.target.value='';}};
 const generate=async()=>{
  setLoading(true);setGeneratedUrl('');
  try{
   const response=await fetch('/api/audio/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({root:root.title,genre:family.title,subgenre:subgenre?.title||'',element,assetType,harmonic,melodicBehavior,bassLanguage:params.bassLanguage,texture,spatial,effects,mood,energy,density,bpm,durationSeconds:duration,referenceTracks:references,kaizenGuidance})});
   const data=await response.json(); if(!response.ok)throw new Error(data.error||'Generation failed');
   setGeneratedPrompt(data.masterPrompt||prompt);setReferenceAnalysis(data.referenceAnalysis||'');setKaizenDiagnosis(data.kaizenDiagnosis||null);
   if(data.kaizenDiagnosis?.components){
    const ratings:Partial<Record<KaizenDimension,number>>={};
    for(const key of ['rhythm','melody','texture','arrangement'] as KaizenDimension[]){const score=Number(data.kaizenDiagnosis.components[key]?.score);if(score>=1&&score<=5)ratings[key]=score;}
    if(Object.keys(ratings).length){const base=kaizenProfile||emptyKaizenProfile(kaizenScope,kaizenBaseVersion('audio'));const learned=learnKaizen(base,ratings,kaizenBaseVersion('audio'));setKaizenProfile(learned);try{await setDoc(doc(db,'certified_kaizen_brain',kaizenScope),learned,{merge:true});}catch{}}
   }
   const blob=await(await fetch('data:'+data.mimeType+';base64,'+data.audioBase64)).blob();
   const filename='certified-'+root.id+'-'+family.id+'-'+Date.now()+'.mp3';
   const storagePath='audio-library/generated/'+root.id+'/'+family.id+'/'+(subgenre?.id||'root')+'/'+filename;
   const snapshot=await uploadBytes(ref(getStorage(),storagePath),blob); const url=await getDownloadURL(snapshot.ref); setGeneratedUrl(url);
   const next=[...files,{name:filename,url,size:blob.size}];
   await setDoc(doc(db,'certified_audio_assets',root.id+'__'+family.id+'__'+(subgenre?.id||'')),{root:root.title,genre:family.title,subgenre:subgenre?.title||'',element,assetType,mood,texture,harmonic,melodicBehavior,spatial,effects,energy,density,bpm,durationTargetSeconds:duration,prompt:data.masterPrompt||prompt,files:next,referenceAnalysis:data.referenceAnalysis||'',updatedAt:new Date().toISOString()},{merge:true}); setFiles(next);
  }catch(err:any){alert(err.message||'Audio generation failed.');}finally{setLoading(false);}
 };
 const rateKaizen=async(ratings:Partial<Record<KaizenDimension,number>>)=>{const base=kaizenProfile||emptyKaizenProfile(kaizenScope,kaizenBaseVersion('audio'));const next=learnKaizen(base,ratings,kaizenBaseVersion('audio'));setKaizenProfile(next);setKaizenSaved(true);setTimeout(()=>setKaizenSaved(false),1600);try{await setDoc(doc(db,'certified_kaizen_brain',kaizenScope),next,{merge:true});}catch(e){console.warn('Kaizen persistence failed',e);}};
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
     <textarea readOnly value={generatedPrompt||prompt} className="w-full min-h-[330px] border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-[10px] leading-relaxed resize-y"/>
     <button onClick={generate} disabled={loading} className="w-full flex items-center justify-center gap-2 bg-[#2563EB] text-white p-3 text-[11px] font-black uppercase disabled:opacity-50"><Sparkles className="w-4 h-4"/>{loading?'Generating 2–3 minute instrumental...':'Generate Instrumental'}</button>
     <div className="text-[9px] text-[#64748B] uppercase text-center">End-to-End Audio Generation · target duration {Math.floor(duration/60)}:{String(duration%60).padStart(2,'0')} · instrumental only</div>
     {kaizenDiagnosis&&<div className="border border-[#0F172A] bg-[#F8FAFC] p-3 mb-3"><div className="text-[9px] font-black uppercase text-[#0F172A]">KAIZEN AGENT // AUTOMATIC DIAGNOSIS</div><div className="text-[9px] text-[#475569] mt-1">{kaizenDiagnosis.overallDiagnosis||kaizenDiagnosis.diagnosis||'Analysis completed.'}</div>{kaizenDiagnosis.microImprovement&&<div className="mt-2 text-[9px]"><span className="font-black">NEXT MICRO-IMPROVEMENT:</span> {kaizenDiagnosis.microImprovement}</div>}<div className="mt-2 text-[8px] font-black uppercase">{kaizenDiagnosis.validation?.testResult||kaizenDiagnosis.testResult||'ANALYZED'} // {kaizenDiagnosis.validation?.grammarSafety||kaizenDiagnosis.grammarSafety||'GRAMMAR CHECKED'}</div></div>}{generatedUrl&&<div className="border border-[#2563EB] bg-[#EFF6FF] p-3"><div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">Generated Instrumental</div><audio controls src={generatedUrl} className="w-full"/><a href={generatedUrl} target="_blank" rel="noreferrer" className="text-[10px] text-[#2563EB]">Open generated audio</a><div className="mt-4 border-t border-[#CBD5E1] pt-3"><div className="text-[9px] font-black uppercase text-[#2563EB]">KAIZEN BRAIN // LEARN FROM THIS RESULT</div><div className="text-[9px] text-[#64748B] mt-1">Rate the component quality. The base taxonomy and sonic grammar remain immutable; only micro-detail guidance is learned.</div><div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2">{([['rhythm','Drums'],['melody','Melody / Harmony'],['texture','Texture / Mix'],['arrangement','Arrangement']] as [KaizenDimension,string][]).map(([dimension,label])=><div key={dimension} className="border border-[#E2E8F0] p-2"><div className="text-[8px] font-black uppercase mb-1">{label}</div><div className="flex gap-1">{[1,2,3,4,5].map(score=><button key={score} onClick={()=>rateKaizen({[dimension]:score})} className="w-5 h-5 border border-[#CBD5E1] text-[8px] hover:bg-[#2563EB] hover:text-white">{score}</button>)}</div></div>)}</div>{kaizenSaved&&<div className="mt-2 text-[9px] font-black text-[#2563EB]">KAIZEN MEMORY UPDATED</div>}</div></div>}
     <label className="flex items-center justify-center gap-2 border border-dashed border-[#CBD5E1] p-3 cursor-pointer text-[10px] font-black uppercase"><Upload className="w-4 h-4"/> Upload existing audio<input type="file" multiple accept="audio/*,.mid,.midi" onChange={upload} className="hidden"/></label>
     {files.length>0&&<div className="space-y-2">{files.map((f,i)=><div key={i} className="border border-[#E2E8F0] p-2"><audio controls src={f.url} className="w-full"/><div className="text-[9px] mt-1">{f.name}</div></div>)}</div>}
    </div>
   </div>
  </div>}
 </section>;
};