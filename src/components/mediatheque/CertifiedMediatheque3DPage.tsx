import React, { useMemo, useState } from 'react';
import { BeyondCategoryType } from '../../types.js';
import {
  EXHAUSTIVE_VISUAL_ASSETS,
  EXHAUSTIVE_VISUAL_SUBCATEGORIES,
  VISUAL_CATEGORY_LABELS,
  VISUAL_CATEGORY_MASTER_PROMPTS
} from '../../data/beyond2126ExhaustiveTaxonomy.js';
import { Download, Image as ImageIcon, Search, Sparkles, Loader2, CheckCircle2, LibraryBig, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext.js';

const categories: BeyondCategoryType[] = ['objets', 'personnages', 'animaux', 'paysages'];
const shortLabels: Record<BeyondCategoryType, string> = {
  objets: 'MONOCOQUE // 01',
  personnages: 'HUMANITÉ 2126 // 02',
  animaux: 'BIOMIMICRY // 03',
  paysages: 'ARCHITECTURAL // 04'
};

const slugify = (value: string) => value.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const localHero = (name: string, category: BeyondCategoryType, prompt: string) => {
  const accent = category === 'objets' ? '#2563EB' : category === 'personnages' ? '#2563EB' : category === 'animaux' ? '#8B5CF6' : '#9D7CFF';
  const shell = category === 'animaux' ? '#F1F0EA' : '#F5F5F3';
  const objectShape = category === 'paysages'
    ? '<path d="M245 445 C280 250 320 145 400 92 C480 145 520 250 555 445 Z" fill="url(#shell)" stroke="#CBD5E1" stroke-width="3"/><ellipse cx="400" cy="420" rx="220" ry="30" fill="none" stroke="' + accent + '" stroke-width="12"/>'
    : category === 'personnages'
      ? '<path d="M400 100 C350 100 325 140 335 195 L355 240 L300 335 Q290 360 315 395 L355 430 L445 430 L485 395 Q510 360 500 335 L445 240 L465 195 C475 140 450 100 400 100Z" fill="url(#shell)" stroke="#CBD5E1" stroke-width="3"/><circle cx="365" cy="170" r="8" fill="' + accent + '"/><circle cx="435" cy="170" r="8" fill="' + accent + '"/>'
      : category === 'animaux'
        ? '<path d="M185 345 C225 245 315 205 400 245 C485 205 575 245 615 345 C555 370 515 365 470 340 L430 405 L370 405 L330 340 C285 365 245 370 185 345Z" fill="url(#shell)" stroke="#CBD5E1" stroke-width="3"/><path d="M280 275 Q400 205 520 275" fill="none" stroke="' + accent + '" stroke-width="9"/><circle cx="350" cy="292" r="10" fill="#2563EB"/><circle cx="450" cy="292" r="10" fill="#2563EB"/>'
        : '<path d="M180 345 C220 235 305 180 400 200 C495 180 580 235 620 345 C560 370 515 360 465 340 L430 405 L370 405 L335 340 C285 360 240 370 180 345Z" fill="url(#shell)" stroke="#CBD5E1" stroke-width="3"/><circle cx="300" cy="300" r="72" fill="none" stroke="' + accent + '" stroke-width="18"/><circle cx="500" cy="300" r="72" fill="none" stroke="' + accent + '" stroke-width="18"/><ellipse cx="400" cy="300" rx="54" ry="30" fill="#2B2E33"/>';
  const safeName = name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safePrompt = prompt.slice(0, 160).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="960" viewBox="0 0 800 640">',
    '<defs><linearGradient id="bg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#F8FAFC"/><stop offset="1" stop-color="#E2E8F0"/></linearGradient><linearGradient id="shell" x1="0" x2="1"><stop offset="0" stop-color="', shell, '"/><stop offset="1" stop-color="#E2E8F0"/></linearGradient><filter id="shadow"><feGaussianBlur stdDeviation="16"/></filter></defs>',
    '<rect width="800" height="640" fill="url(#bg)"/><ellipse cx="400" cy="465" rx="250" ry="35" fill="#64748B" opacity=".18" filter="url(#shadow)"/>',
    objectShape,
    '<path d="M110 105 H690" stroke="', accent, '" stroke-width="2" opacity=".45"/>',
    '<text x="110" y="82" font-family="Arial" font-size="17" font-weight="800" letter-spacing="3" fill="#0F172A">CERTIFIED // BEYOND 2126</text>',
    '<text x="110" y="535" font-family="Arial" font-size="25" font-weight="800" fill="#0F172A">', safeName, '</text>',
    '<text x="110" y="563" font-family="monospace" font-size="12" letter-spacing="2" fill="#64748B">', shortLabels[category], ' · LOCAL ZERO-CREDIT HERO</text>',
    '<text x="110" y="600" font-family="monospace" font-size="8" fill="#94A3B8">', safePrompt, '</text>',
    '</svg>'
  ].join('');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
};

export const CertifiedMediatheque3DPage: React.FC = () => {
  const { language } = useApp();
  const isFr = language !== 'en';
  const [activeCategory, setActiveCategory] = useState<BeyondCategoryType>('objets');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('mono_01');
  const [selectedAssetId, setSelectedAssetId] = useState('asset-mono_01-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationMode, setGenerationMode] = useState<'local' | 'ai' | null>(null);

  const subCategories = useMemo(
    () => EXHAUSTIVE_VISUAL_SUBCATEGORIES.filter(s => s.categoryId === activeCategory),
    [activeCategory]
  );

  const assets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXHAUSTIVE_VISUAL_ASSETS.filter(a =>
      a.categoryId === activeCategory &&
      a.subCategoryId === selectedSubCategoryId &&
      (!q || a.name.toLowerCase().includes(q) || a.code.toLowerCase().includes(q))
    );
  }, [activeCategory, selectedSubCategoryId, searchQuery]);

  const currentAsset = useMemo(
    () => EXHAUSTIVE_VISUAL_ASSETS.find(a => a.id === selectedAssetId) || assets[0] || EXHAUSTIVE_VISUAL_ASSETS[0],
    [selectedAssetId, assets]
  );

  const resolvedPrompt = VISUAL_CATEGORY_MASTER_PROMPTS[currentAsset.categoryId].replace('[OBJET]', currentAsset.name);

  const selectCategory = (category: BeyondCategoryType) => {
    const sub = EXHAUSTIVE_VISUAL_SUBCATEGORIES.find(s => s.categoryId === category);
    const asset = EXHAUSTIVE_VISUAL_ASSETS.find(a => a.categoryId === category);
    setActiveCategory(category);
    setSelectedSubCategoryId(sub?.id || '');
    setSelectedAssetId(asset?.id || '');
    setGeneratedImage(null);
  };

  const selectSubCategory = (id: string) => {
    const asset = EXHAUSTIVE_VISUAL_ASSETS.find(a => a.subCategoryId === id);
    setSelectedSubCategoryId(id);
    if (asset) setSelectedAssetId(asset.id);
    setGeneratedImage(null);
  };

  const generateHeroLocal = () => {
    setIsGenerating(true);
    setGeneratedImage(null);
    // Deterministic local renderer: no API key, no integration credits, no network call.
    window.setTimeout(() => {
      setGeneratedImage(localHero(currentAsset.name, currentAsset.categoryId, resolvedPrompt));
      setGenerationMode('local');
      setIsGenerating(false);
    }, 80);
  };

  const generateHeroAI = async () => {
    setIsGenerating(true);
    setGeneratedImage(null);
    try {
      const response = await fetch('/api/mediatheque/generate-product-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: resolvedPrompt, itemName: currentAsset.name, category: VISUAL_CATEGORY_LABELS[currentAsset.categoryId], zeroCreditMode: false })
      });
      if (response.ok) {
        const data = await response.json();
        if (data?.success && data.imageDataUrl) {
          setGeneratedImage(data.imageDataUrl);
          setGenerationMode('ai');
          setIsGenerating(false);
          return;
        }
      }
    } catch {
      // Optional AI endpoint unavailable.
    }
    setGeneratedImage(localHero(currentAsset.name, currentAsset.categoryId, resolvedPrompt));
    setGenerationMode('local');
    setIsGenerating(false);
  };

  const downloadHero = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = 'CERTIFIED_BEYOND_2126_' + slugify(currentAsset.name) + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const copyPrompt = () => navigator.clipboard?.writeText(resolvedPrompt);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 animate-fadeIn pb-16">
      <section className="bg-white border border-[#CBD5E1] p-6 shadow-sm">
        <div className="flex flex-wrap gap-2 mb-3">
          <span className="px-2 py-0.5 bg-[#2563EB] text-white text-[10px] font-mono font-black tracking-widest">MÉDIATHÈQUE VISUELLE</span>
          <span className="px-2 py-0.5 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-[10px] font-mono font-bold tracking-widest">4 CATÉGORIES · 71 SOUS-CATÉGORIES</span>
          <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-400 text-emerald-800 text-[10px] font-mono font-bold tracking-widest">{EXHAUSTIVE_VISUAL_ASSETS.length} ASSETS INDEXÉS</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight text-[#0F172A] uppercase">CERTIFIED // VISUAL MEDIA LIBRARY</h1>
        <p className="text-xs sm:text-sm text-[#475569] max-w-4xl mt-2 leading-relaxed">
          {isFr ? 'Taxonomie Beyond 2126 complète. Choisissez une famille, une sous-catégorie puis n’importe quel asset listé dans le cahier des charges. Le prompt maître correspondant est automatiquement adapté et la sortie est affichée dans le viewport 2D.' : 'Complete Beyond 2126 taxonomy. Choose a family, sub-category and any listed asset. The matching master prompt is automatically adapted and the result is displayed in the 2D viewport.'}
        </p>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {categories.map(category => {
          const active = activeCategory === category;
          const count = EXHAUSTIVE_VISUAL_ASSETS.filter(a => a.categoryId === category).length;
          return (
            <button key={category} type="button" onClick={() => selectCategory(category)}
              className={'p-4 text-left border transition-all cursor-pointer ' + (active ? 'bg-white border-[#2563EB] ring-2 ring-[#2563EB]/15 border-b-4 border-b-[#2563EB]' : 'bg-white border-[#CBD5E1] hover:border-[#94A3B8]')}>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono font-black text-[#64748B]">{shortLabels[category]}</span>
                {active && <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />}
              </div>
              <h2 className="mt-2 text-sm font-display font-black uppercase text-[#0F172A]">{VISUAL_CATEGORY_LABELS[category]}</h2>
              <div className="mt-1 text-[10px] font-mono text-[#64748B]">{EXHAUSTIVE_VISUAL_SUBCATEGORIES.filter(s => s.categoryId === category).length} sous-catégories · {count} assets</div>
            </button>
          );
        })}
      </section>

      <section className="bg-white border border-[#CBD5E1] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2"><LibraryBig className="w-4 h-4 text-[#2563EB]" /><span className="text-xs font-mono font-black uppercase">SOUS-CATÉGORIES EXHAUSTIVES · {subCategories.length}</span></div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Rechercher un asset..." className="pl-8 pr-3 py-1.5 w-64 bg-[#F8FAFC] border border-[#CBD5E1] text-[11px] font-mono focus:outline-none focus:border-[#2563EB]" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 max-h-72 overflow-y-auto">
          {subCategories.map(sub => (
            <button key={sub.id} type="button" onClick={() => selectSubCategory(sub.id)}
              className={'px-3 py-2 border text-left cursor-pointer ' + (selectedSubCategoryId === sub.id ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:bg-white')}>
              <div className="text-[10px] font-mono font-black">{sub.name}</div>
              <div className="text-[9px] mt-0.5 opacity-70">{sub.items.length} assets</div>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white border border-[#CBD5E1] p-4">
        <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#2563EB]" /><span className="text-xs font-mono font-black uppercase">ASSETS · {currentAsset.subCategoryName}</span></div>
          <span className="text-[10px] font-mono text-[#64748B]">{assets.length} résultats</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 max-h-96 overflow-y-auto">
          {assets.map(asset => (
            <button key={asset.id} type="button" onClick={() => { setSelectedAssetId(asset.id); setGeneratedImage(null); }}
              className={'p-3 text-left border cursor-pointer transition-all ' + (asset.id === currentAsset.id ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]' : 'border-[#E2E8F0] hover:border-[#94A3B8] bg-white')}>
              <div className="text-[8px] font-mono text-[#2563EB] font-black">{asset.code}</div>
              <div className="mt-1 text-[10px] font-display font-black uppercase text-[#0F172A] line-clamp-3">{asset.name}</div>
            </button>
          ))}
        </div>
      </section>

      <section id="visual-asset-viewport" className="bg-white border border-[#CBD5E1] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2"><ImageIcon className="w-4 h-4 text-[#2563EB]" /><span className="text-xs font-mono font-black uppercase">VIEWPORT 2D // HERO IMAGE</span></div>
          <span className="text-[10px] font-mono text-[#64748B]">{currentAsset.code} · {currentAsset.name}</span>
        </div>
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] min-h-[420px] flex items-center justify-center">
          {generatedImage ? <img src={generatedImage} alt={'Hero image ' + currentAsset.name} className="w-full max-h-[720px] object-contain" /> : (
            <div className="text-center p-12">
              <ImageIcon className="w-12 h-12 mx-auto text-[#2563EB]" />
              <div className="mt-3 text-sm font-display font-black uppercase">{currentAsset.name}</div>
              <div className="mt-1 text-[10px] font-mono text-[#64748B]">SÉLECTIONNÉ · HERO IMAGE NON ENCORE GÉNÉRÉE</div>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white border border-[#CBD5E1] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#2563EB]" /><h2 className="text-sm font-display font-black uppercase">PROMPT MAÎTRE · {shortLabels[currentAsset.categoryId]}</h2></div>
            <p className="text-[10px] font-mono text-[#64748B] mt-1">[OBJET] = {currentAsset.name}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={copyPrompt} className="px-3 py-2 bg-white border border-[#CBD5E1] text-[10px] font-mono font-bold flex items-center gap-2 cursor-pointer"><Copy className="w-3.5 h-3.5 text-[#2563EB]" />COPIER</button>
            <button type="button" onClick={generateHeroLocal} disabled={isGenerating} className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] text-white text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer">
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {isGenerating ? 'GÉNÉRATION...' : 'GÉNÉRER HERO · 0 CRÉDIT'}
            </button>
            <button type="button" onClick={generateHeroAI} disabled={isGenerating} className="px-3 py-2.5 bg-white hover:bg-[#EFF6FF] disabled:bg-[#F8FAFC] text-[#2563EB] border border-[#2563EB] text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer" title="Optionnel : utilise la clé GEMINI_API_KEY du serveur si elle est configurée.">
              <Sparkles className="w-3.5 h-3.5" />IA OPTIONNELLE
            </button>
          </div>
        </div>
        <textarea readOnly value={resolvedPrompt} rows={8} className="w-full resize-y bg-[#F8FAFC] border border-[#CBD5E1] p-4 text-[10px] leading-relaxed font-mono text-[#334155] focus:outline-none" />
        {generatedImage && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
            <div className="text-[10px] font-mono text-[#64748B]">MODE: <span className="font-black text-[#059669]">{generationMode === 'ai' ? 'OPTIONAL AI ENDPOINT' : 'LOCAL ZERO-CREDIT · NO INTEGRATION CREDITS'}</span></div>
            <button type="button" onClick={downloadHero} className="px-3 py-2 bg-white border border-[#CBD5E1] text-[10px] font-mono font-bold flex items-center gap-2 cursor-pointer"><Download className="w-3.5 h-3.5 text-[#2563EB]" />TÉLÉCHARGER PNG</button>
          </div>
        )}
      </section>
    </div>
  );
};
