import React, { useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  BEYOND_CATEGORIES,
  BEYOND_SUB_CATEGORIES,
  BEYOND_CATALOG_ITEMS,
  CERTIFIED_MASTER_PROMPTS
} from '../../data/beyond2126Catalog.js';
import { BeyondCategoryType, Beyond3DItem, BeyondModelParams } from '../../types.js';
import { Beyond3DViewport } from './Beyond3DViewport.js';
import { Beyond3DViewportDark } from './Beyond3DViewportDark.js';
import { Beyond2DDesignSheetViewport } from './Beyond2DDesignSheetViewport.js';
import { Sam3DInferenceModal } from './Sam3DInferenceModal.js';
import { BeyondEmbedModal } from './BeyondEmbedModal.js';
import { StudioProceduralArchitectureModal } from './StudioProceduralArchitectureModal.js';
import { BeyondModelControls } from './BeyondModelControls.js';
import { BeyondExportPanel } from './BeyondExportPanel.js';
import { TaxonomyExplorerSection } from './TaxonomyExplorerSection.js';
import { useApp } from '../../context/AppContext.js';
import {
  Box,
  Boxes,
  Sparkles,
  ShieldCheck,
  Zap,
  Layers,
  Compass,
  Download,
  Info,
  Sliders,
  ChevronRight,
  Filter,
  CheckCircle2,
  Wand2,
  Search,
  Share2,
  Cpu,
  Eye,
  Maximize2
} from 'lucide-react';

export const CertifiedMediatheque3DPage: React.FC = () => {
  const { language } = useApp();
  const isFr = language !== 'en';

  // 1. Navigation State
  const [activeCategory, setActiveCategory] = useState<BeyondCategoryType>('objets');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState<string>('obj_vehicules');
  const [selectedItemId, setSelectedItemId] = useState<string>('item-hubless-moto-2126');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Viewport Display Mode: 'split' | '2d' | '3d'
  const [viewportMode, setViewportMode] = useState<'split' | '2d' | '3d'>('split');

  // Modals state
  const [isSamModalOpen, setIsSamModalOpen] = useState<boolean>(false);
  const [isEmbedModalOpen, setIsEmbedModalOpen] = useState<boolean>(false);
  const [isArchModalOpen, setIsArchModalOpen] = useState<boolean>(false);

  // 2. Custom Prompt State for Free Generation
  const [customPrompt, setCustomPrompt] = useState<string>(
    "Vaisseau spatial de l'univers Beyond 2126, monocoque blanc perle, double anneau de lévitation magnétique bleu roi #2563EB, cœur d'énergie vert émeraude 0.00% Zero-Fee, silhouette de raie manta, aucune vis apparente."
  );

  // 3. Current Active Item
  const currentItem = useMemo(() => {
    const found = BEYOND_CATALOG_ITEMS.find((i) => i.id === selectedItemId);
    return found || BEYOND_CATALOG_ITEMS[0];
  }, [selectedItemId]);

  // 4. Procedural Parameters State
  const [modelParams, setModelParams] = useState<BeyondModelParams>(currentItem.defaultParams);

  // 5. When item changes, sync default params
  const handleSelectItem = (item: Beyond3DItem) => {
    setSelectedItemId(item.id);
    setModelParams(item.defaultParams);
  };

  // 6. When category changes, update sub-category and first item
  const handleCategoryChange = (cat: BeyondCategoryType) => {
    setActiveCategory(cat);
    const subCats = BEYOND_SUB_CATEGORIES.filter((s) => s.categoryId === cat);
    if (subCats.length > 0) {
      setSelectedSubCategoryId(subCats[0].id);
      const firstItemInSub = BEYOND_CATALOG_ITEMS.find((i) => i.subCategoryId === subCats[0].id);
      if (firstItemInSub) {
        handleSelectItem(firstItemInSub);
      }
    }
  };

  const handleSubCategoryChange = (subId: string) => {
    setSelectedSubCategoryId(subId);
    const firstItemInSub = BEYOND_CATALOG_ITEMS.find((i) => i.subCategoryId === subId);
    if (firstItemInSub) {
      handleSelectItem(firstItemInSub);
    }
  };

  // 7. Sub-categories for active category
  const availableSubCategories = useMemo(() => {
    return BEYOND_SUB_CATEGORIES.filter((s) => s.categoryId === activeCategory);
  }, [activeCategory]);

  // 8. Filtered items
  const filteredItems = useMemo(() => {
    return BEYOND_CATALOG_ITEMS.filter((item) => {
      const matchCategory = item.categoryId === activeCategory;
      const matchSub = item.subCategoryId === selectedSubCategoryId;
      if (!matchCategory || !matchSub) return false;

      if (searchQuery.trim() === '') return true;
      const q = searchQuery.toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.modelCode.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, selectedSubCategoryId, searchQuery]);

  // 9. Reference to generated Three.js group for exporting
  const [generatedModelGroup, setGeneratedModelGroup] = useState<THREE.Group | null>(null);

  // 10. Free generation trigger
  const handleGenerateFromPrompt = () => {
    const promptLower = customPrompt.toLowerCase();

    let finish: BeyondModelParams['materialFinish'] = 'pearl_white';
    if (promptLower.includes('titane') || promptLower.includes('titanium')) finish = 'titanium_brushed';
    if (promptLower.includes('noir') || promptLower.includes('obsidienne') || promptLower.includes('black')) finish = 'obsidian_black';

    let energy: BeyondModelParams['energyColor'] = 'royal_blue';
    if (promptLower.includes('vert') || promptLower.includes('green') || promptLower.includes('émeraude')) energy = 'success_green';
    if (promptLower.includes('violet') || promptLower.includes('ultraviolet')) energy = 'ultraviolet';
    if (promptLower.includes('blanc') || promptLower.includes('pure')) energy = 'pure_white';

    let ringCount = 2;
    if (promptLower.includes('triple') || promptLower.includes('3 anneaux')) ringCount = 3;
    if (promptLower.includes('simple') || promptLower.includes('1 anneau')) ringCount = 1;
    if (promptLower.includes('sans anneau')) ringCount = 0;

    setModelParams((prev) => ({
      ...prev,
      materialFinish: finish,
      energyColor: energy,
      ringCount: ringCount,
      coreIntensity: 1.5,
      levitationAnimation: true,
      pulseAnimation: true
    }));
  };

  const handleSelectTaxonomyConcept = (conceptName: string, subCat: any) => {
    setActiveCategory(subCat.categoryId);
    setCustomPrompt(
      `${conceptName} (Univers Beyond 2126, sous-catégorie ${subCat.code} ${subCat.title}). Coque monocoque moulée en polymère blanc perle, lévitation magnétique, anneaux supraconducteurs Bleu Roi #2563EB, cœur d'énergie vert #059669 0.00% Zero-Fee, respect strict de la charte : ${subCat.rules}`
    );
    setModelParams((prev) => ({
      ...prev,
      ringCount: subCat.categoryId === 'animaux' ? 1 : subCat.categoryId === 'objets' ? 2 : 3,
      hullMaterial: subCat.categoryId === 'paysages' ? 'composite' : 'ceramic',
      primaryColor: '#FFFFFF',
      ringColor: '#2563EB',
      coreColor: '#059669',
      levitationAnimation: true,
      pulseAnimation: true
    }));
    const vp = document.getElementById('beyond-viewport-section');
    if (vp) {
      vp.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Convert 2D to 3D Trigger
  const handleConvertTo3D = () => {
    setIsSamModalOpen(true);
  };

  const handleSamComplete = () => {
    setViewportMode('3d');
    const vp = document.getElementById('beyond-viewport-section');
    if (vp) {
      vp.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="certified-mediatheque-3d-root" className="w-full max-w-7xl mx-auto space-y-6 animate-fadeIn pb-16">
      {/* 1. Header Banner adhering to Certified Graphic Chart */}
      <div className="bg-white border border-[#CBD5E1] p-6 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#EFF6FF] rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none opacity-60" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2 py-0.5 bg-[#2563EB] text-white text-[10px] font-mono font-black uppercase tracking-widest">
                MÉDIATHÈQUE NUMÉRIQUE 3D
              </span>
              <span className="px-2 py-0.5 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-[10px] font-mono font-bold tracking-widest">
                UNIVERS BEYOND 2126
              </span>
              <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-400 text-emerald-800 text-[10px] font-mono font-bold tracking-widest">
                CHARTE CERTIFIED // 0.00% ZERO-FEE
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-display font-black tracking-tight text-[#0F172A] uppercase">
              STUDIO 2D DESIGN SHEET & GÉNÉRATEUR 3D PROCEDURAL // BEYOND 2126
            </h1>

            <p className="text-xs sm:text-sm font-sans text-[#334155] max-w-3xl mt-1 leading-relaxed">
              Explorez les fiches de design industriel 2D sous éclairage studio blanc, convertissez-les en modèles 3D volumiques via le moteur d'inférence <strong className="text-[#2563EB]">SAM 3D</strong>, visualisez-les dans le <strong className="text-[#0F172A]">viewport 3D sombre</strong> avec shaders PBR blanc laqué et néons émissifs, et exportez aux formats <strong className="text-[#2563EB]">.glb</strong>, <strong className="text-[#0F172A]">.gltf</strong>, <strong className="text-[#0F172A]">.ply</strong> et <strong className="text-amber-700">.b3d</strong>.
            </p>
          </div>

          {/* Quick External Actions: Embed & Architecture */}
          <div className="shrink-0 flex flex-wrap md:flex-col items-end gap-2 font-mono text-[11px]">
            <button
              onClick={() => setIsEmbedModalOpen(true)}
              className="px-3 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold uppercase flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>🔗 EXPORTER / EMBED LE STUDIO</span>
            </button>

            <button
              onClick={() => setIsArchModalOpen(true)}
              className="px-3 py-1.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Cpu className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>ARCHITECTURE LOGICIELLE THREE.JS</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main 4 Categories Navigation */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {BEYOND_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`p-4 text-left border transition-all cursor-pointer relative ${
                isActive
                  ? 'bg-white border-[#2563EB] shadow-md ring-2 ring-[#2563EB]/20 border-b-4 border-b-[#2563EB]'
                  : 'bg-white hover:bg-slate-50 border-[#CBD5E1] text-[#475569]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-mono font-black uppercase px-1.5 py-0.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#64748B]">
                  {cat.badge}
                </span>
                {isActive && <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />}
              </div>

              <h3 className="text-sm font-display font-black uppercase text-[#0F172A] mt-2 tracking-tight">
                {cat.name}
              </h3>

              <p className="text-[11px] font-sans text-[#64748B] mt-1 line-clamp-2 leading-snug">
                {cat.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* 3. Sub-Categories Navigation */}
      <div className="bg-white border border-[#CBD5E1] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="text-xs font-mono font-black uppercase tracking-wider text-[#0F172A]">
              SOUS-CATÉGORIES DISPONIBLES ({availableSubCategories.length})
            </span>
          </div>

          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filtrer un modèle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1 bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#2563EB] w-48 sm:w-60"
            />
          </div>
        </div>

        {/* Sub-Category Pills */}
        <div className="flex flex-wrap gap-2">
          {availableSubCategories.map((sub) => {
            const isSubActive = selectedSubCategoryId === sub.id;
            return (
              <button
                key={sub.id}
                onClick={() => handleSubCategoryChange(sub.id)}
                className={`px-3 py-2 text-left border text-xs font-mono transition-all cursor-pointer ${
                  isSubActive
                    ? 'bg-[#2563EB] text-white border-[#2563EB] font-bold shadow-xs'
                    : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-black">{sub.name}</span>
                </div>
                <div className={`text-[9px] mt-0.5 ${isSubActive ? 'text-blue-100' : 'text-[#64748B]'}`}>
                  {sub.designRules}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Items Carousel / Selector within Active Sub-Category */}
      <div className="bg-white border border-[#CBD5E1] p-4 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <Boxes className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="text-xs font-mono font-black uppercase tracking-wider text-[#0F172A]">
              CATALOGUE OFFICIEL BEYOND 2126 // SÉLECTIONNEZ POUR SCULPTER ({filteredItems.length} MODÈLES)
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#64748B]">
            Cliquez sur un objet pour charger sa géométrie 2D / 3D
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredItems.map((item) => {
            const isSelected = item.id === currentItem.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectItem(item)}
                className={`p-3 text-left border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/20 shadow-xs'
                    : 'border-[#E2E8F0] bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono font-black text-[#2563EB]">
                      {item.modelCode}
                    </span>
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 bg-white border border-[#CBD5E1] text-[#0F172A]">
                      {item.year}
                    </span>
                  </div>

                  <h4 className="text-xs font-display font-black uppercase text-[#0F172A] mt-1">
                    {item.name}
                  </h4>

                  <p className="text-[10px] font-sans text-[#64748B] mt-1 line-clamp-2 leading-relaxed">
                    {item.shortDesc}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E2E8F0]/70 flex items-center justify-between text-[9px] font-mono text-[#64748B]">
                  <span>{item.dimensions.length} × {item.dimensions.width}</span>
                  <span className={`font-bold ${isSelected ? 'text-[#2563EB]' : 'text-[#334155]'}`}>
                    {isSelected ? '● ACTIF DANS LE STUDIO' : 'SÉLECTIONNER →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4.b Universal Taxonomy Explorer */}
      <TaxonomyExplorerSection onSelectConcept={handleSelectTaxonomyConcept} />

      {/* 5. VIEWPORT SECTION (2D DESIGN SHEET & 3D DARK VIEWPORT) */}
      <div id="beyond-viewport-section" className="space-y-3">
        {/* Viewport Mode Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-2 bg-white border border-[#CBD5E1] text-xs font-mono">
          <div className="flex items-center space-x-2">
            <span className="text-[#64748B] uppercase font-bold">Mode d'affichage :</span>
            <div className="flex items-center bg-[#F1F5F9] border border-[#CBD5E1] p-0.5">
              <button
                onClick={() => setViewportMode('split')}
                className={`px-3 py-1 font-bold uppercase transition-all cursor-pointer ${
                  viewportMode === 'split'
                    ? 'bg-[#2563EB] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Vue Double (2D + 3D)
              </button>
              <button
                onClick={() => setViewportMode('2d')}
                className={`px-3 py-1 font-bold uppercase transition-all cursor-pointer ${
                  viewportMode === '2d'
                    ? 'bg-[#2563EB] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Fiche 2D Studio Seule
              </button>
              <button
                onClick={() => setViewportMode('3d')}
                className={`px-3 py-1 font-bold uppercase transition-all cursor-pointer ${
                  viewportMode === '3d'
                    ? 'bg-[#0F172A] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                Viewport 3D Sombre Seul
              </button>
            </div>
          </div>

          <div className="text-[10px] text-[#64748B]">
            Asset actif : <strong className="text-[#2563EB]">{currentItem.name}</strong> ({currentItem.modelCode})
          </div>
        </div>

        {/* Viewport Content according to mode */}
        {viewportMode === 'split' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
            <Beyond2DDesignSheetViewport
              item={currentItem}
              params={modelParams}
              onConvertTo3D={handleConvertTo3D}
            />
            <Beyond3DViewportDark
              item={currentItem}
              params={modelParams}
              onModelGenerated={(group) => setGeneratedModelGroup(group)}
            />
          </div>
        )}

        {viewportMode === '2d' && (
          <Beyond2DDesignSheetViewport
            item={currentItem}
            params={modelParams}
            onConvertTo3D={handleConvertTo3D}
          />
        )}

        {viewportMode === '3d' && (
          <Beyond3DViewportDark
            item={currentItem}
            params={modelParams}
            onModelGenerated={(group) => setGeneratedModelGroup(group)}
            onBackTo2D={() => setViewportMode('2d')}
          />
        )}
      </div>

      {/* 6. Technical Grammar Specifications Sheet */}
      <div className="bg-white border border-[#CBD5E1] p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
          <Info className="w-4 h-4 text-[#2563EB]" />
          <h3 className="text-xs font-mono font-black uppercase tracking-wider text-[#0F172A]">
            FICHE TECHNIQUE CERTIFIED // DESIGN GRAMMAR DU MODÈLE : {currentItem.modelCode}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* Monocoque */}
          <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[10px] font-mono font-bold text-[#2563EB] uppercase block mb-1">
              01. MONOCOQUE & CONTINUITÉ
            </span>
            <p className="text-[11px] font-sans text-[#334155] leading-relaxed">
              {currentItem.technicalGrammar.monocoque}
            </p>
          </div>

          {/* Levitation */}
          <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[10px] font-mono font-bold text-[#2563EB] uppercase block mb-1">
              02. LÉVITATION & MAGNÉTISME
            </span>
            <p className="text-[11px] font-sans text-[#334155] leading-relaxed">
              {currentItem.technicalGrammar.levitation}
            </p>
          </div>

          {/* Biomimicry */}
          <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[10px] font-mono font-bold text-[#2563EB] uppercase block mb-1">
              03. BIOMIMÉTISME ÉPURÉ
            </span>
            <p className="text-[11px] font-sans text-[#334155] leading-relaxed">
              {currentItem.technicalGrammar.biomimicry}
            </p>
          </div>

          {/* Energy Core */}
          <div className="p-3 bg-emerald-50/50 border border-emerald-200">
            <span className="text-[10px] font-mono font-bold text-[#059669] uppercase block mb-1">
              04. CŒUR D'ÉNERGIE RÉSONANT
            </span>
            <p className="text-[11px] font-sans text-[#334155] leading-relaxed">
              {currentItem.technicalGrammar.energyCore}
            </p>
          </div>

          {/* Interface */}
          <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[10px] font-mono font-bold text-[#2563EB] uppercase block mb-1">
              05. INTERFACE & CAPTEURS
            </span>
            <p className="text-[11px] font-sans text-[#334155] leading-relaxed">
              {currentItem.technicalGrammar.interface}
            </p>
          </div>

          {/* Dimensions & Materials */}
          <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
            <span className="text-[10px] font-mono font-bold text-[#0F172A] uppercase block mb-1">
              06. DIMENSIONS & MATÉRIAUX
            </span>
            <div className="text-[11px] font-mono text-[#334155] space-y-0.5">
              <div>L : {currentItem.dimensions.length} • l : {currentItem.dimensions.width} • H : {currentItem.dimensions.height}</div>
              <div>Masse : {currentItem.dimensions.mass}</div>
              <div className="text-[10px] text-[#64748B] pt-1">
                {currentItem.materials.join(', ')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Free Creative Prompt Studio */}
      <div className="bg-white border border-[#CBD5E1] p-5 space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-[#8B5CF6]" />
            <h3 className="text-xs font-mono font-black uppercase tracking-wider text-[#0F172A]">
              GÉNÉRATEUR LIBRE BEYOND 2126 // INSTRUCTIONS DE DESIGN
            </h3>
          </div>
          <span className="text-[10px] font-mono text-[#64748B]">
            Respect strict de la charte Certified & Design Grammar
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <textarea
            rows={2}
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            className="flex-1 p-3 bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#2563EB] resize-none"
            placeholder="Entrez vos spécifications (ex: Vaisseau monocoque blanc perle, anneaux supraconducteurs bleus, réacteur vert...)"
          />
          <button
            onClick={handleGenerateFromPrompt}
            className="sm:w-56 px-4 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-black text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xs active:scale-[0.98]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>SCULPTER EN 3D</span>
          </button>
        </div>
      </div>

      {/* 8. Procedural Model Controls */}
      <BeyondModelControls
        item={currentItem}
        params={modelParams}
        onChange={(updated) => setModelParams(updated)}
        onReset={() => setModelParams(currentItem.defaultParams)}
      />

      {/* 9. Export Panel (All 5 Formats: .glb, .gltf, .ply, .b3d, .json) */}
      <BeyondExportPanel
        item={currentItem}
        params={modelParams}
        modelGroup={generatedModelGroup}
      />

      {/* MODALS */}
      <Sam3DInferenceModal
        isOpen={isSamModalOpen}
        item={currentItem}
        params={modelParams}
        onClose={() => setIsSamModalOpen(false)}
        onComplete={handleSamComplete}
      />

      <BeyondEmbedModal
        isOpen={isEmbedModalOpen}
        onClose={() => setIsEmbedModalOpen(false)}
      />

      <StudioProceduralArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
      />
    </div>
  );
};
