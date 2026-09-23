import React, { useMemo, useState } from 'react';
import { BEYOND_CATEGORIES, BEYOND_SUB_CATEGORIES, BEYOND_CATALOG_ITEMS } from '../../data/beyond2126Catalog.js';
import { BEYOND2126_MASTER_PROMPTS, BEYOND2126_CATEGORY_LABELS, buildBeyond2126ImagePrompt } from '../../data/beyond2126ImagePrompts.js';
import { Beyond3DItem, BeyondCategoryType } from '../../types.js';
import { Beyond2DDesignSheetViewport } from './Beyond2DDesignSheetViewport.js';
import { TaxonomyExplorerSection } from './TaxonomyExplorerSection.js';
import { Boxes, CheckCircle2, Download, Filter, Image as ImageIcon, Loader2, Search, Sparkles, Wand2 } from 'lucide-react';
import { useApp } from '../../context/AppContext.js';

export const CertifiedMediatheque3DPage: React.FC = () => {
  const { language } = useApp();
  const isFr = language !== 'en';
  const [activeCategory, setActiveCategory] = useState<BeyondCategoryType>('objets');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('obj_vehicules');
  const [selectedItemId, setSelectedItemId] = useState('item-hubless-moto-2126');
  const [searchQuery, setSearchQuery] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [generatedModel, setGeneratedModel] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [conceptOverride, setConceptOverride] = useState<string | null>(null);
  const [promptDraft, setPromptDraft] = useState('');

  const currentItem = useMemo<Beyond3DItem>(() => (
    BEYOND_CATALOG_ITEMS.find((item) => item.id === selectedItemId) ||
    BEYOND_CATALOG_ITEMS.find((item) => item.categoryId === activeCategory) ||
    BEYOND_CATALOG_ITEMS[0]
  ), [selectedItemId, activeCategory]);

  const availableSubCategories = useMemo(
    () => BEYOND_SUB_CATEGORIES.filter((sub) => sub.categoryId === activeCategory),
    [activeCategory]
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return BEYOND_CATALOG_ITEMS.filter((item) => {
      if (item.categoryId !== activeCategory || item.subCategoryId !== selectedSubCategoryId) return false;
      if (!query) return true;
      return item.name.toLowerCase().includes(query) ||
        item.nameEn.toLowerCase().includes(query) ||
        item.modelCode.toLowerCase().includes(query) ||
        item.shortDesc.toLowerCase().includes(query);
    });
  }, [activeCategory, selectedSubCategoryId, searchQuery]);

  const basePrompt = useMemo(
    () => buildBeyond2126ImagePrompt(currentItem, activeCategory),
    [currentItem, activeCategory]
  );
  const activePrompt = promptDraft || basePrompt;
  const imageSubject = conceptOverride || currentItem.name;

  const selectItem = (item: Beyond3DItem) => {
    setSelectedItemId(item.id);
    setConceptOverride(null);
    setGeneratedImage(null);
    setGeneratedModel(null);
    setGenerationError(null);
    setPromptDraft('');
  };

  const selectCategory = (category: BeyondCategoryType) => {
    const firstSub = BEYOND_SUB_CATEGORIES.find((sub) => sub.categoryId === category);
    const firstItem = firstSub
      ? BEYOND_CATALOG_ITEMS.find((item) => item.subCategoryId === firstSub.id)
      : BEYOND_CATALOG_ITEMS.find((item) => item.categoryId === category);
    setActiveCategory(category);
    if (firstSub) setSelectedSubCategoryId(firstSub.id);
    if (firstItem) selectItem(firstItem);
  };

  const selectSubCategory = (subId: string) => {
    const firstItem = BEYOND_CATALOG_ITEMS.find((item) => item.subCategoryId === subId);
    setSelectedSubCategoryId(subId);
    if (firstItem) selectItem(firstItem);
  };

  const handleSelectTaxonomyConcept = (conceptName: string, subCategory: any) => {
    const category = subCategory.categoryId as BeyondCategoryType;
    setActiveCategory(category);
    setSelectedSubCategoryId(subCategory.id);
    setConceptOverride(conceptName);
    setGeneratedImage(null);
    setGeneratedModel(null);
    setGenerationError(null);
    const matchingItem =
      BEYOND_CATALOG_ITEMS.find((item) => item.name.toLowerCase().includes(conceptName.toLowerCase())) ||
      BEYOND_CATALOG_ITEMS.find((item) => item.subCategoryId === subCategory.id);
    if (matchingItem) {
      setSelectedItemId(matchingItem.id);
      setPromptDraft('');
    } else {
      setPromptDraft(BEYOND2126_MASTER_PROMPTS[category].replace('[OBJET]', conceptName));
    }
    window.setTimeout(() => {
      document.getElementById('beyond-image-prompt-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const generateProductImage = async () => {
    setIsGeneratingImage(true);
    setGenerationError(null);
    try {
      const prompt = activePrompt.replace('[OBJET]', imageSubject);
      const response = await fetch('/api/mediatheque/generate-product-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          itemName: imageSubject,
          category: BEYOND2126_CATEGORY_LABELS[activeCategory]
        })
      });
      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await response.json() : { error: await response.text() };
      if (!response.ok || !data.success || !data.imageDataUrl) {
        throw new Error(data.error || data.detail || (isFr ? 'La génération de l’image a échoué.' : 'Image generation failed.'));
      }
      setGeneratedImage(data.imageDataUrl);
      setGeneratedModel(data.model || null);
    } catch (error: any) {
      setGenerationError(error?.message || (isFr ? 'Impossible de générer l’image pour le moment.' : 'Unable to generate the image right now.'));
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const downloadGeneratedImage = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `BEYOND_2126_${currentItem.modelCode}_PRODUCT.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6 animate-fadeIn pb-16">
      <section className="bg-white border border-[#CBD5E1] p-6 shadow-sm relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#EFF6FF] rounded-full blur-3xl opacity-70 pointer-events-none" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-[#2563EB] text-white text-[10px] font-mono font-black tracking-widest">MEDIA LIBRARY</span>
            <span className="px-2 py-0.5 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-[10px] font-mono font-bold tracking-widest">BEYOND 2126</span>
            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-400 text-emerald-800 text-[10px] font-mono font-bold tracking-widest">2D + PRODUCT IMAGE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight text-[#0F172A] uppercase">BEYOND 2126 // MEDIA LIBRARY</h1>
          <p className="text-xs sm:text-sm font-sans text-[#475569] max-w-4xl mt-2 leading-relaxed">
            {isFr
              ? 'Explorez les 4 familles de design, sélectionnez un asset, consultez sa fiche 2D orthographique puis générez une image produit premium qui montre clairement l’objet fini, dans l’esprit des planches de présentation Beyond 2126.'
              : 'Explore the four design families, select an asset, inspect its 2D orthographic sheet, then generate a premium hero product image that clearly presents the finished asset in the Beyond 2126 presentation language.'}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {BEYOND_CATEGORIES.map((category) => {
          const active = activeCategory === category.id;
          return (
            <button key={category.id} type="button" onClick={() => selectCategory(category.id)}
              className={`p-4 text-left border transition-all cursor-pointer ${active ? 'bg-white border-[#2563EB] ring-2 ring-[#2563EB]/15 shadow-sm border-b-4 border-b-[#2563EB]' : 'bg-white border-[#CBD5E1] hover:border-[#94A3B8]'}`}>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono font-black px-1.5 py-0.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#64748B]">{category.badge}</span>
                {active && <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />}
              </div>
              <h2 className="mt-2 text-sm font-display font-black uppercase text-[#0F172A]">{isFr ? category.name : category.nameEn}</h2>
              <p className="mt-1 text-[10px] text-[#64748B] leading-relaxed">{isFr ? category.description : category.descriptionEn}</p>
            </button>
          );
        })}
      </section>

      <section className="bg-white border border-[#CBD5E1] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2"><Filter className="w-3.5 h-3.5 text-[#2563EB]" /><span className="text-xs font-mono font-black uppercase text-[#0F172A]">{isFr ? 'SOUS-CATÉGORIES' : 'SUB-CATEGORIES'} ({availableSubCategories.length})</span></div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder={isFr ? 'Rechercher un asset...' : 'Search an asset...'} className="pl-8 pr-3 py-1.5 w-56 bg-[#F8FAFC] border border-[#CBD5E1] text-[11px] font-mono focus:outline-none focus:border-[#2563EB]" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {availableSubCategories.map((sub) => (
            <button key={sub.id} type="button" onClick={() => selectSubCategory(sub.id)}
              className={`px-3 py-2 border text-left text-xs font-mono cursor-pointer ${selectedSubCategoryId === sub.id ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:bg-white'}`}>
              <div className="font-black">{isFr ? sub.name : sub.nameEn}</div>
              <div className={`text-[9px] mt-0.5 ${selectedSubCategoryId === sub.id ? 'text-blue-100' : 'text-[#64748B]'}`}>{sub.designRules}</div>
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white border border-[#CBD5E1] p-4 space-y-3">
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2"><Boxes className="w-3.5 h-3.5 text-[#2563EB]" /><span className="text-xs font-mono font-black uppercase text-[#0F172A]">{isFr ? 'ASSETS DISPONIBLES' : 'AVAILABLE ASSETS'} ({filteredItems.length})</span></div>
          <span className="text-[10px] font-mono text-[#64748B] hidden sm:block">{currentItem.name}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredItems.map((item) => {
            const active = item.id === currentItem.id;
            return (
              <button key={item.id} type="button" onClick={() => selectItem(item)}
                className={`p-3 text-left border transition-all cursor-pointer ${active ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/15' : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'}`}>
                <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-mono font-black text-[#2563EB]">{item.modelCode}</span><span className="text-[9px] font-mono text-[#64748B]">{item.year}</span></div>
                <h3 className="mt-1 text-xs font-display font-black uppercase text-[#0F172A]">{isFr ? item.name : item.nameEn}</h3>
                <p className="mt-1 text-[10px] text-[#64748B] leading-relaxed line-clamp-3">{isFr ? item.shortDesc : item.shortDescEn}</p>
              </button>
            );
          })}
        </div>
        {filteredItems.length === 0 && <div className="p-6 border border-dashed border-[#CBD5E1] text-center text-xs font-mono text-[#64748B]">Aucun asset trouvé dans cette sous-catégorie avec ce filtre.</div>}
      </section>

      <TaxonomyExplorerSection onSelectConcept={handleSelectTaxonomyConcept} />

      <section id="beyond-viewport-section" className="space-y-3 scroll-mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#CBD5E1] px-3 py-2">
          <div className="flex items-center gap-2 text-xs font-mono font-black uppercase text-[#0F172A]"><ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />FICHE 2D // {currentItem.modelCode}</div>
          <span className="text-[10px] font-mono text-[#64748B]">{isFr ? currentItem.name : currentItem.nameEn}</span>
        </div>
        <Beyond2DDesignSheetViewport item={currentItem} />
      </section>

      <section id="beyond-image-prompt-section" className="bg-white border border-[#CBD5E1] p-5 space-y-4 scroll-mt-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-[#2563EB]" /><h2 className="text-sm font-display font-black uppercase text-[#0F172A]">MASTER PROMPT // {BEYOND2126_CATEGORY_LABELS[activeCategory]}</h2></div>
            <p className="mt-1 text-[10px] font-mono text-[#64748B]">{isFr ? 'Le prompt maître est automatiquement adapté au nom de l’asset sélectionné. Vous pouvez le retoucher avant génération.' : 'The master prompt is automatically adapted to the selected asset. You can edit it before generation.'}</p>
          </div>
          <button type="button" onClick={generateProductImage} disabled={isGeneratingImage}
            className="shrink-0 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] text-white text-[10px] font-mono font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:cursor-wait">
            {isGeneratingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {isGeneratingImage ? (isFr ? 'GÉNÉRATION...' : 'GENERATING...') : (isFr ? 'GÉNÉRER IMAGE PRODUIT' : 'GENERATE PRODUCT IMAGE')}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
          <textarea value={activePrompt} onChange={(event) => setPromptDraft(event.target.value)} rows={13}
            className="w-full resize-y bg-[#F8FAFC] border border-[#CBD5E1] p-4 text-[11px] leading-relaxed font-mono text-[#334155] focus:outline-none focus:border-[#2563EB]"
            aria-label="Beyond 2126 master image prompt" />
          <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
            <div className="text-[9px] font-mono font-black uppercase text-[#2563EB]">IMAGE BRIEF</div>
            <div className="space-y-2 text-[10px] font-mono text-[#475569]">
              <div><span className="text-[#94A3B8]">ASSET</span><br /><strong className="text-[#0F172A]">{imageSubject}</strong></div>
              <div><span className="text-[#94A3B8]">FAMILY</span><br /><strong className="text-[#0F172A]">{BEYOND2126_CATEGORY_LABELS[activeCategory]}</strong></div>
              <div><span className="text-[#94A3B8]">FORMAT</span><br /><strong className="text-[#0F172A]">4:5 · 2K · PHOTOREAL</strong></div>
              <div><span className="text-[#94A3B8]">COMPOSITION</span><br /><strong className="text-[#0F172A]">SINGLE CLEAN HERO PRODUCT RENDER</strong></div>
            </div>
          </div>
        </div>

        {generationError && <div className="border border-red-300 bg-red-50 p-3 text-[10px] font-mono text-red-700">{generationError}</div>}

        {generatedImage && (
          <div className="border border-[#CBD5E1] bg-[#F8FAFC] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <div className="text-[10px] font-mono font-black uppercase text-[#0F172A]">GENERATED PRODUCT PRESENTATION</div>
                {generatedModel && <div className="text-[9px] font-mono text-[#64748B] mt-0.5">MODEL: {generatedModel}</div>}
              </div>
              <button type="button" onClick={downloadGeneratedImage} className="px-3 py-1.5 bg-white border border-[#CBD5E1] hover:border-[#2563EB] text-[#334155] text-[10px] font-mono font-bold uppercase flex items-center gap-1.5 cursor-pointer">
                <Download className="w-3.5 h-3.5 text-[#2563EB]" />DOWNLOAD PNG
              </button>
            </div>
            <div className="bg-white border border-[#E2E8F0] flex justify-center">
              <img src={generatedImage} alt={`Beyond 2126 product presentation for ${imageSubject}`} className="w-full max-w-[680px] h-auto object-contain" />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
