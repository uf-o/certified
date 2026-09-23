import React, { useMemo, useState } from 'react';
import * as THREE from 'three';
import {
  BEYOND_CATEGORIES,
  BEYOND_SUB_CATEGORIES,
  BEYOND_CATALOG_ITEMS
} from '../../data/beyond2126Catalog.js';
import { BeyondCategoryType, Beyond3DItem, BeyondModelParams } from '../../types.js';
import { Beyond3DViewport } from './Beyond3DViewport.js';
import { BeyondModelControls } from './BeyondModelControls.js';
import { BeyondExportPanel } from './BeyondExportPanel.js';
import { TaxonomyExplorerSection } from './TaxonomyExplorerSection.js';
import { BeyondMasterPromptLibrary } from './BeyondMasterPromptLibrary.js';
import { useApp } from '../../context/AppContext.js';
import { Boxes, Filter, Search, Sparkles } from 'lucide-react';

export const CertifiedMediatheque3DPage: React.FC = () => {
  const { language } = useApp();
  const isFr = language !== 'en';

  const [activeCategory, setActiveCategory] = useState<BeyondCategoryType>('objets');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('obj_vehicules');
  const [selectedItemId, setSelectedItemId] = useState('item-gw-2126');
  const [searchQuery, setSearchQuery] = useState('');
  const [customPrompt, setCustomPrompt] = useState(
    'Vaisseau spatial Beyond 2126, monocoque blanc perle, anneaux de lévitation magnétique bleu roi #2563EB, cœur d’énergie vert #059669.'
  );
  const [generatedModelGroup, setGeneratedModelGroup] = useState<THREE.Group | null>(null);

  const currentItem = useMemo(() => {
    return BEYOND_CATALOG_ITEMS.find((item) => item.id === selectedItemId) || BEYOND_CATALOG_ITEMS[0];
  }, [selectedItemId]);

  const [modelParams, setModelParams] = useState<BeyondModelParams>(currentItem.defaultParams);

  const availableSubCategories = useMemo(
    () => BEYOND_SUB_CATEGORIES.filter((sub) => sub.categoryId === activeCategory),
    [activeCategory]
  );

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return BEYOND_CATALOG_ITEMS.filter((item) => {
      if (item.categoryId !== activeCategory || item.subCategoryId !== selectedSubCategoryId) return false;
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.modelCode.toLowerCase().includes(query) ||
        item.shortDesc.toLowerCase().includes(query)
      );
    });
  }, [activeCategory, selectedSubCategoryId, searchQuery]);

  const selectItem = (item: Beyond3DItem) => {
    setSelectedItemId(item.id);
    setModelParams(item.defaultParams);
  };

  const selectCategory = (category: BeyondCategoryType) => {
    setActiveCategory(category);
    const firstSub = BEYOND_SUB_CATEGORIES.find((sub) => sub.categoryId === category);
    if (firstSub) {
      setSelectedSubCategoryId(firstSub.id);
      const firstItem = BEYOND_CATALOG_ITEMS.find((item) => item.subCategoryId === firstSub.id);
      if (firstItem) selectItem(firstItem);
    }
  };

  const selectSubCategory = (subId: string) => {
    setSelectedSubCategoryId(subId);
    const firstItem = BEYOND_CATALOG_ITEMS.find((item) => item.subCategoryId === subId);
    if (firstItem) selectItem(firstItem);
  };

  const generateFromPrompt = () => {
    const prompt = customPrompt.toLowerCase();
    let materialFinish: BeyondModelParams['materialFinish'] = 'pearl_white';
    let energyColor: BeyondModelParams['energyColor'] = 'royal_blue';
    let ringCount = 2;

    if (prompt.includes('noir') || prompt.includes('black') || prompt.includes('obsidienne')) {
      materialFinish = 'obsidian_black';
    } else if (prompt.includes('titane') || prompt.includes('titanium')) {
      materialFinish = 'titanium_brushed';
    }

    if (prompt.includes('vert') || prompt.includes('green') || prompt.includes('émeraude')) {
      energyColor = 'success_green';
    } else if (prompt.includes('violet') || prompt.includes('ultraviolet')) {
      energyColor = 'ultraviolet';
    } else if (prompt.includes('blanc') || prompt.includes('pure')) {
      energyColor = 'pure_white';
    }

    if (prompt.includes('triple') || prompt.includes('3 anneaux')) ringCount = 3;
    if (prompt.includes('simple') || prompt.includes('1 anneau')) ringCount = 1;
    if (prompt.includes('sans anneau')) ringCount = 0;

    setModelParams((previous) => ({
      ...previous,
      materialFinish,
      energyColor,
      ringCount,
      coreIntensity: 1.5,
      levitationAnimation: true,
      pulseAnimation: true
    }));
  };

  const selectTaxonomyConcept = (conceptName: string, subCat: any) => {
    setActiveCategory(subCat.categoryId);
    setSelectedSubCategoryId(subCat.id || selectedSubCategoryId);
    setCustomPrompt(
      conceptName +
        ' — Univers Beyond 2126, sous-catégorie ' +
        subCat.code +
        ' ' +
        subCat.title +
        '. Respect strict de la charte Certified et de la Design Grammar : ' +
        subCat.rules
    );
    setModelParams((previous) => ({
      ...previous,
      ringCount: subCat.categoryId === 'animaux' ? 1 : subCat.categoryId === 'objets' ? 2 : 3,
      hullMaterial: subCat.categoryId === 'paysages' ? 'composite' : 'ceramic',
      primaryColor: '#FFFFFF',
      ringColor: '#2563EB',
      coreColor: '#059669',
      levitationAnimation: true,
      pulseAnimation: true
    }));
    document.getElementById('beyond-3d-viewport-container')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  };

  return (
    <main id="certified-mediatheque-3d-root" className="w-full max-w-7xl mx-auto space-y-6 pb-16">
      <section className="bg-white border border-[#CBD5E1] p-6">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-2 py-1 bg-[#2563EB] text-white text-[10px] font-mono font-black uppercase">
            MÉDIATHÈQUE 3D
          </span>
          <span className="px-2 py-1 bg-[#EFF6FF] border border-[#2563EB] text-[#2563EB] text-[10px] font-mono font-bold">
            BEYOND 2126
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-display font-black text-[#0F172A] uppercase">
          Galerie & générateur 3D procédural
        </h1>
        <p className="mt-2 text-sm text-[#475569]">
          {isFr
            ? 'Explorez les assets Beyond 2126, visualisez leur modèle 3D et ajustez leur grammaire de design.'
            : 'Explore Beyond 2126 assets, preview their 3D model and adjust their design grammar.'}
        </p>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {BEYOND_CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => selectCategory(category.id)}
            className={
              'p-4 text-left border font-mono text-xs transition-all ' +
              (activeCategory === category.id
                ? 'bg-[#EFF6FF] border-[#2563EB] text-[#0F172A]'
                : 'bg-white border-[#CBD5E1] text-[#475569] hover:bg-slate-50')
            }
          >
            <div className="font-black uppercase">{category.badge}</div>
            <div className="mt-2 font-display font-black uppercase">{category.name}</div>
            <div className="mt-1 text-[10px]">{category.description}</div>
          </button>
        ))}
      </section>

      <section className="bg-white border border-[#CBD5E1] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono font-black uppercase">
            <Filter className="w-4 h-4 text-[#2563EB]" />
            Sous-catégories
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Rechercher un modèle..."
              className="pl-8 pr-3 py-2 bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-mono w-56"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {availableSubCategories.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => selectSubCategory(sub.id)}
              className={
                'px-3 py-2 border text-xs font-mono ' +
                (selectedSubCategoryId === sub.id
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1]')
              }
            >
              {sub.name}
            </button>
          ))}
        </div>
      </section>

      <section className="bg-white border border-[#CBD5E1] p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono font-black uppercase">
          <Boxes className="w-4 h-4 text-[#2563EB]" />
          Catalogue — {filteredItems.length} modèle(s)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectItem(item)}
              className={
                'p-3 text-left border ' +
                (item.id === currentItem.id
                  ? 'border-[#2563EB] bg-[#EFF6FF]'
                  : 'border-[#E2E8F0] bg-white hover:bg-slate-50')
              }
            >
              <div className="text-[10px] font-mono font-black text-[#2563EB]">{item.modelCode}</div>
              <div className="mt-1 text-sm font-display font-black uppercase text-[#0F172A]">{item.name}</div>
              <div className="mt-1 text-[10px] text-[#64748B]">{item.shortDesc}</div>
            </button>
          ))}
        </div>
      </section>

      <TaxonomyExplorerSection onSelectConcept={selectTaxonomyConcept} />
      <BeyondMasterPromptLibrary onSelectObject={selectTaxonomyConcept} />

      <section id="beyond-3d-viewport-container" className="space-y-3">
        <div className="text-xs font-mono text-[#64748B]">
          CANVAS 3D WEBGL — <strong className="text-[#2563EB]">{currentItem.name}</strong>
        </div>
        <Beyond3DViewport
          item={currentItem}
          params={modelParams}
          onModelGenerated={(group) => setGeneratedModelGroup(group)}
        />
      </section>

      <section className="bg-white border border-[#CBD5E1] p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-mono font-black uppercase">
          <Sparkles className="w-4 h-4 text-[#8B5CF6]" />
          Générateur libre
        </div>
        <textarea
          rows={3}
          value={customPrompt}
          onChange={(event) => setCustomPrompt(event.target.value)}
          className="w-full p-3 bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-mono resize-none"
          placeholder="Décrivez le modèle Beyond 2126 à sculpter..."
        />
        <button
          type="button"
          onClick={generateFromPrompt}
          className="px-4 py-3 bg-[#2563EB] text-white font-mono font-black text-xs uppercase"
        >
          SCULPTER EN 3D
        </button>
      </section>

      <BeyondModelControls
        item={currentItem}
        params={modelParams}
        onChange={(updated) => setModelParams(updated)}
        onReset={() => setModelParams(currentItem.defaultParams)}
      />

      <BeyondExportPanel
        item={currentItem}
        params={modelParams}
        modelGroup={generatedModelGroup}
      />
    </main>
  );
};
