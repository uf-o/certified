import React, { useEffect, useMemo, useState } from 'react';
import { AUDIO_TAXONOMY, ASSET_TYPES, EFFECTS, HARMONIC_LANGUAGES, INSTRUMENT_FAMILIES, MELODIC_BEHAVIORS, MUSICAL_MOODS, SPATIAL_CHARACTER, TEXTURES } from '../../data/universalAudioTaxonomy.js';
import { Copy, Search, ChevronRight, ChevronDown, Upload, Music2, Check, Download } from 'lucide-react';
import { db, getStorage } from '../../lib/firebase.js';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

type SavedAudio = { id:string; files:Array<{name:string,url:string,size:number}>; updatedAt:string };
const ROOT_PROMPTS: Record<string,string> = {
  'BOOM BAP':'Boom Bap drum language: swung, humanized, sampled/live breakbeat pocket, punchy kick and snare, ghost notes, microtiming, chopped breaks. ',
  'TRAP':'Trap drum language: 808-centered low end, crisp snare/clap, fast hi-hat subdivisions, triplets, rolls, stutters, sparse kick placement and controlled rhythmic space. ',
  'DRILL':'Drill drum language: syncopated kick, sliding 808 bass, triplet hats, irregular accents, rhythmic displacement, sparse arrangement and deliberate negative space. ',
  'AFROBEAT':'Afrobeat drum language: layered live/electronic percussion, interlocking patterns, syncopation, polyrhythm, cross-rhythm, cyclic groove and humanized dance feel. '
};

const makePrompt = (root:string, genre:string, subgenre:string, element:string) => {
  const harmonic = root === 'AFROBEAT' ? 'modal/pentatonic harmony with African rhythmic interplay' : root === 'BOOM BAP' ? 'minor, blues, jazz or soul harmonic vocabulary' : root === 'DRILL' ? 'minor/modal harmony with dark chromatic tension' : 'minor/modal or soulful harmonic vocabulary';
  return 'MASTER PROMPT — CERTIFIED AUDIO LIBRARY\n\nCreate a production-ready instrumental audio asset.\nDRUM ROOT: '+root+'\nDRUM CHARACTER: '+ROOT_PROMPTS[root]+'\nMELODIC GENRE: '+genre+'\nSUBGENRE: '+subgenre+'\nCONCRETE MUSICAL ELEMENT: '+element+'\nHARMONIC LANGUAGE: '+harmonic+'\nMELODIC LANGUAGE: repetitive, loop-based, memorable, rhythmically coherent, with controlled variation.\nBASS LANGUAGE: deep, rhythmically locked to the drum root, complementary to the melodic element.\nINSTRUMENTATION: '+element+' plus only supporting instruments that reinforce the selected genre.\nTEXTURE: warm, detailed, clean-to-processed according to the selected sound.\nSONIC CHARACTER: professional, coherent, musical, spacious, production-ready.\nARRANGEMENT: establish the primary element clearly, leave usable space for vocals, preserve a strong loop point and provide clean endings.\nOUTPUT: isolated audio asset with no watermark, no spoken explanation, no unrelated instruments. The asset must remain faithful to the selected root, genre, subgenre and element.';
};

export const CertifiedAudioLibraryPage: React.FC = () => {
  const [root,setRoot]=useState(AUDIO_TAXONOMY.drumRoots[0]);
  const [family,setFamily]=useState(AUDIO_TAXONOMY.genreFamilies[0]);
  const [subgenre,setSubgenre]=useState(family.children?.[0]);
  const [element,setElement]=useState(family.children?.[0]?.elements?.[0] || root.children?.[0]?.elements?.[0] || 'Piano');
  const [query,setQuery]=useState('');
  const [openRoot,setOpenRoot]=useState(true);
  const [files,setFiles]=useState<SavedAudio['files']>([]);
  const [copied,setCopied]=useState(false);
  const [assetType,setAssetType]=useState('Melody Loop');
  const [mood,setMood]=useState('Dreamy');
  const [texture,setTexture]=useState('Warm');
  const [loading,setLoading]=useState(false);

  const currentSubgenres = family.children || [];
  useEffect(()=>{ setSubgenre(family.children?.[0]); setElement(family.children?.[0]?.elements?.[0] || 'Piano'); },[family.id]);
  useEffect(()=>{ setElement(subgenre?.elements?.[0] || 'Piano'); },[subgenre?.id]);
  const prompt=useMemo(()=>makePrompt(root.title,family.title,subgenre?.title || '',element),[root,family,subgenre,element]);

  const filteredFamilies=AUDIO_TAXONOMY.genreFamilies.filter(g=>g.title.toLowerCase().includes(query.toLowerCase()) || g.children?.some(s=>s.title.toLowerCase().includes(query.toLowerCase()) || s.elements?.some(e=>e.toLowerCase().includes(query.toLowerCase()))));

  const loadSaved=async()=>{ try { const snap=await getDoc(doc(db,'certified_audio_assets',root.id+'__'+family.id+'__'+(subgenre?.id||''))); if(snap.exists()){ const d=snap.data() as any; setFiles(d.files||[]); } } catch(e){ console.warn(e); } };
  useEffect(()=>{loadSaved();},[root.id,family.id,subgenre?.id]);

  const copyPrompt=async()=>{await navigator.clipboard.writeText(prompt);setCopied(true);setTimeout(()=>setCopied(false),1400);};
  const upload=async(e:React.ChangeEvent<HTMLInputElement>)=>{
    const selected=Array.from(e.target.files||[]); if(!selected.length)return; setLoading(true);
    try {
      const next=[...files];
      for(const file of selected){
        const path='audio-library/'+root.id+'/'+family.id+'/'+(subgenre?.id||'root')+'/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');
        const snapshot=await uploadBytes(ref(getStorage(),path),file);
        const url=await getDownloadURL(snapshot.ref); next.push({name:file.name,url,size:file.size});
      }
      const record={id:root.id+'__'+family.id+'__'+(subgenre?.id||''),root:root.title,genre:family.title,subgenre:subgenre?.title||'',element,assetType,mood,texture,prompt,files:next,updatedAt:new Date().toISOString()};
      await setDoc(doc(db,'certified_audio_assets',record.id),record,{merge:true}); setFiles(next);
    } catch(err){ console.error(err); } finally { setLoading(false); e.target.value=''; }
  };

  const exportTaxonomy=()=>{const blob=new Blob([JSON.stringify(AUDIO_TAXONOMY,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='certified-universal-audio-taxonomy.json';a.click();URL.revokeObjectURL(a.href);};

  return <section className="bg-white border border-[#CBD5E1] shadow-xs font-mono text-[#0F172A]">
    <header className="p-5 border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex items-center gap-3"><div className="w-9 h-9 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] flex items-center justify-center"><Music2 className="w-4 h-4"/></div><div><div className="font-display font-black uppercase text-sm">Universal Audio Library</div><div className="text-[10px] text-[#64748B] uppercase">Drum Root → Melodic Genre → Subgenre → Musical Element → Master Prompt → Audio Files</div></div></div>
      <div className="flex gap-2"><button onClick={exportTaxonomy} className="px-3 py-2 border border-[#CBD5E1] text-[10px] uppercase font-black"><Download className="w-3 h-3 inline mr-1"/>Export JSON</button><button onClick={()=>setOpenRoot(!openRoot)} className="px-3 py-2 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-[10px] uppercase font-black">{openRoot?'Réduire':'Déplier'}</button></div>
    </header>
    {openRoot && <div className="p-5 space-y-5">
      <div className="flex flex-wrap gap-2">{AUDIO_TAXONOMY.drumRoots.map(r=><button key={r.id} onClick={()=>setRoot(r)} className={'px-3 py-2 border text-[10px] font-black uppercase '+(root.id===r.id?'bg-[#2563EB] text-white border-[#2563EB]':'border-[#CBD5E1] bg-white')}>{r.title}</button>)}</div>
      <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B]"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search genre, subgenre or musical element..." className="w-full pl-9 pr-3 py-2 border border-[#CBD5E1] bg-[#F8FAFC] text-xs"/></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="border border-[#CBD5E1] p-3 max-h-[520px] overflow-auto"><div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">{root.title} // Drum Families</div>{root.children?.map(c=><button key={c.id} onClick={()=>setElement(c.elements?.[0]||element)} className="w-full text-left px-2 py-2 border-b border-[#E2E8F0] text-[10px] hover:bg-[#F8FAFC]">{c.title}</button>)}</div>
        <div className="border border-[#CBD5E1] p-3 max-h-[520px] overflow-auto"><div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">Melodic Genre // Family</div>{filteredFamilies.map(g=><button key={g.id} onClick={()=>setFamily(g)} className={'w-full text-left px-2 py-2 border-b border-[#E2E8F0] text-[10px] '+(family.id===g.id?'bg-[#EFF6FF] font-black':'')}>{g.title}<ChevronRight className="inline w-3 h-3 ml-1"/></button>)}</div>
        <div className="border border-[#CBD5E1] p-3 max-h-[520px] overflow-auto"><div className="text-[10px] font-black uppercase text-[#2563EB] mb-2">{family.title} // Subgenres</div>{currentSubgenres.map(s=><button key={s.id} onClick={()=>setSubgenre(s)} className={'w-full text-left px-2 py-2 border-b border-[#E2E8F0] text-[10px] '+(subgenre?.id===s.id?'bg-[#EFF6FF] font-black':'')}>{s.title}<ChevronDown className="inline w-3 h-3 ml-1"/></button>)}</div>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.4fr] gap-4">
        <div className="border border-[#CBD5E1] p-4 space-y-4"><div className="text-[10px] font-black uppercase text-[#2563EB]">Concrete Musical Elements</div><div className="grid grid-cols-2 gap-2">{(subgenre?.elements || root.children?.[0]?.elements || []).map(e=><button key={e} onClick={()=>setElement(e)} className={'px-2 py-2 border text-left text-[10px] '+(element===e?'bg-[#2563EB] text-white border-[#2563EB]':'border-[#CBD5E1]')}>{e}</button>)}</div><div className="grid grid-cols-1 sm:grid-cols-2 gap-2"><select value={assetType} onChange={e=>setAssetType(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{ASSET_TYPES.map(x=><option key={x}>{x}</option>)}</select><select value={mood} onChange={e=>setMood(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{MUSICAL_MOODS.map(x=><option key={x}>{x}</option>)}</select><select value={texture} onChange={e=>setTexture(e.target.value)} className="border border-[#CBD5E1] p-2 text-[10px]">{TEXTURES.map(x=><option key={x}>{x}</option>)}</select><select className="border border-[#CBD5E1] p-2 text-[10px]"><option>Harmonic Language</option>{HARMONIC_LANGUAGES.map(x=><option key={x}>{x}</option>)}</select></div></div>
        <div className="border border-[#CBD5E1] p-4 space-y-3"><div className="flex items-center justify-between"><div><div className="text-[10px] font-black uppercase text-[#2563EB]">Master Prompt</div><div className="text-xs font-black uppercase">{element}</div></div><button onClick={copyPrompt} className="px-2 py-1 border border-[#2563EB] text-[#2563EB] text-[10px]">{copied?<Check className="w-3 h-3 inline"/>:<Copy className="w-3 h-3 inline"/>} {copied?'Copied':'Copy Prompt'}</button></div><textarea readOnly value={prompt} className="w-full min-h-[260px] border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-[10px] leading-relaxed resize-y"/><label className="flex items-center justify-center gap-2 border border-dashed border-[#2563EB] bg-[#EFF6FF] p-4 cursor-pointer text-[10px] font-black uppercase"><Upload className="w-4 h-4"/> {loading?'Uploading...':'Upload one or more audio files'}<input type="file" multiple accept="audio/*,.mid,.midi" onChange={upload} className="hidden"/></label>{files.length>0&&<div className="space-y-2">{files.map((f,i)=><div key={i} className="flex items-center gap-2 text-[10px] border border-[#E2E8F0] p-2"><audio controls src={f.url} className="w-full"/><a href={f.url} target="_blank" rel="noreferrer" className="shrink-0 text-[#2563EB]">{f.name}</a></div>)}</div>}</div>
      </div>
    </div>}
  </section>;
};
