import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.js';
import { GeneratedOpportunity, CreativeSkill } from '../../types.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Layers,
  CheckCircle2,
  Cpu,
  Box,
  Briefcase,
  Sliders,
  TrendingUp,
  Target,
  Palette,
  Lightbulb,
  Building2,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';

export const Phase2IdeasGenerator: React.FC = () => {
  const {
    selectedCompany,
    selectedSkill,
    setSelectedSkill,
    customDiscipline,
    setCustomDiscipline,
    skillCategories,
    skills,
    generatedOpportunities,
    isGeneratingOpps,
    generateOpportunities,
    loadProjectBrief,
    setMarketPhase
  } = useApp();

  const [selectedCatId, setSelectedCatId] = useState<string>(skillCategories[0]?.id || 'cat_vis');
  const [useCustomDiscipline, setUseCustomDiscipline] = useState(false);

  // Filter skills by active category
  const filteredSkills = skills.filter(s => s.category_id === selectedCatId);

  // If no opportunities generated yet and company is selected, auto-trigger generation on first mount
  useEffect(() => {
    if (selectedCompany && generatedOpportunities.length === 0 && !isGeneratingOpps) {
      generateOpportunities();
    }
  }, [selectedCompany]);

  if (!selectedCompany) {
    return (
      <div className="bg-white border border-[#E2E8F0] p-12 text-center shadow-sm">
        <Building2 className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
        <h3 className="font-display font-black text-xl text-[#0F172A] uppercase tracking-tight">Aucun Dossier Entreprise Sélectionné</h3>
        <p className="text-xs font-mono text-[#64748B] mt-1 uppercase">Veuillez revenir à l'Étape 01 pour sélectionner un dossier entreprise.</p>
        <button
          onClick={() => setMarketPhase(1)}
          className="mt-4 px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black uppercase tracking-wider shadow-sm cursor-pointer"
        >
          Retour à l'Étape 01
        </button>
      </div>
    );
  }

  const getClassificationBadge = (classification: string) => {
    switch (classification) {
      case 'TECH PRODUCT':
        return (
          <span className="flex items-center space-x-1 px-2.5 py-0.5 bg-blue-50 text-[#2563EB] border border-blue-200 text-[9px] font-mono font-black uppercase tracking-wider">
            <Cpu className="w-3 h-3" />
            <span>Produit Tech</span>
          </span>
        );
      case 'PHYSICAL PRODUCT':
        return (
          <span className="flex items-center space-x-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-mono font-black uppercase tracking-wider">
            <Box className="w-3 h-3" />
            <span>Produit Physique</span>
          </span>
        );
      case 'SPECIALIZED SERVICE':
      default:
        return (
          <span className="flex items-center space-x-1 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 text-[9px] font-mono font-black uppercase tracking-wider">
            <Briefcase className="w-3 h-3" />
            <span>Service Spécialisé</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* Enterprise Dossier Banner Header */}
      <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#2563EB] uppercase tracking-widest mb-1.5 font-black">
              <OfficialCertificationBadge size="xs" />
              <span>ÉTAPE 02 / 05 — GÉNÉRATION DE 7 CONCEPTS CRÉATIFS & STRATÉGIQUES</span>
            </div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl lg:text-4xl font-display font-black text-[#0F172A] uppercase tracking-tighter leading-none">
                {selectedCompany.name}
              </h1>
              <span className="px-2.5 py-0.5 bg-[#F1F5F9] text-[#2563EB] border border-[#CBD5E1] text-[10px] font-mono font-bold uppercase tracking-wider">
                {selectedCompany.entity_type}
              </span>
            </div>
            <p className="text-xs text-[#64748B] font-mono mt-1 uppercase">
              PAYS : {selectedCompany.country_name} ({selectedCompany.country_id}) • SECTEUR : {selectedCompany.sector_name}
            </p>
          </div>

          <button
            onClick={() => setMarketPhase(1)}
            className="flex items-center space-x-1.5 text-xs font-mono uppercase font-bold text-[#475569] hover:text-[#0F172A] border border-[#CBD5E1] px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] transition-colors self-start cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Changer d'Entreprise</span>
          </button>
        </div>

        {/* Company Core Dossier Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-red-50/50 p-4 border border-red-200">
            <span className="text-[9px] font-mono text-red-700 uppercase font-black tracking-wider block mb-1">
              Goulot d'Étranglement Identifié
            </span>
            <p className="font-bold text-[#0F172A] leading-snug">
              {selectedCompany.problem_key_title || selectedCompany.problem_title}
            </p>
            {selectedCompany.problem_solved && (
              <p className="text-[11px] text-[#475569] mt-1.5 pt-1 border-t border-red-100">
                <span className="font-bold text-red-700 uppercase text-[10px]">Objectif Cible :</span> {selectedCompany.problem_solved}
              </p>
            )}
          </div>

          <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
            <span className="text-[9px] font-mono text-[#2563EB] uppercase font-black tracking-wider block mb-1">
              Mandat de Mission Stratégique
            </span>
            <p className="font-bold text-[#0F172A] leading-snug">
              {selectedCompany.mission_title}
            </p>
            <p className="text-[11px] text-[#64748B] mt-1.5 pt-1 border-t border-[#E2E8F0]">
              <span className="font-bold text-[#2563EB] uppercase text-[10px]">Horizon :</span> Leadership de marché & expansion sectorielle.
            </p>
          </div>
        </div>
      </div>

      {/* SELECT YOUR CREATIVE SKILL / CRAFT */}
      <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#E2E8F0] pb-4 mb-6 gap-3">
          <div>
            <span className="text-[10px] font-mono text-[#2563EB] uppercase tracking-widest font-black block mb-0.5">
              MATRICE DE SÉLECTION ICC
            </span>
            <h2 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
              Sélectionnez votre Métier ou Savoir-Faire Créatif
            </h2>
            <p className="text-xs text-[#64748B] font-mono mt-0.5">
              Le moteur d'opportunités synthétise 7 concepts sur-mesure cartographiés directement sur votre discipline.
            </p>
          </div>

          <button
            onClick={() => setUseCustomDiscipline(!useCustomDiscipline)}
            className={`text-xs font-mono uppercase font-bold px-3.5 py-2 border transition-colors cursor-pointer ${
              useCustomDiscipline
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
            }`}
          >
            {useCustomDiscipline ? '← Utiliser le Catalogue ICC' : 'Discipline Personnalisée...'}
          </button>
        </div>

        {useCustomDiscipline ? (
          <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-3 font-mono text-xs">
            <label className="block text-[#0F172A] uppercase font-bold">
              Entrez une Discipline Créative ou Technique :
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customDiscipline}
                onChange={e => setCustomDiscipline(e.target.value)}
                placeholder="ex: Scénographie Architecturale & Éclairage Interactif pour Pavillon XR"
                className="flex-1 px-3.5 py-2.5 bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
              <button
                onClick={generateOpportunities}
                disabled={isGeneratingOpps || !customDiscipline.trim()}
                className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black uppercase tracking-wider flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Re-Synthétiser</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Category Tabs */}
            <div className="flex flex-wrap gap-1.5 border-b border-[#E2E8F0] pb-3">
              {skillCategories.map(cat => {
                const isActive = selectedCatId === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCatId(cat.id);
                      const firstInCat = skills.find(s => s.category_id === cat.id);
                      if (firstInCat) setSelectedSkill(firstInCat);
                    }}
                    className={`px-3 py-1.5 text-xs font-mono uppercase font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]'
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* Skills in Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredSkills.map(skill => {
                const isSelected = selectedSkill?.id === skill.id;
                return (
                  <div
                    key={skill.id}
                    onClick={() => setSelectedSkill(skill)}
                    className={`p-4 border transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB]/[0.03] ring-2 ring-[#2563EB]/40'
                        : 'border-[#E2E8F0] hover:border-[#2563EB] bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <h4 className="font-display font-black text-base text-[#0F172A] uppercase tracking-tight">
                        {skill.name}
                      </h4>
                      {isSelected && (
                        <span className="w-2.5 h-2.5 bg-[#2563EB]" />
                      )}
                    </div>
                    <p className="text-xs text-[#475569] mt-1 line-clamp-2 leading-relaxed font-mono">
                      {skill.description}
                    </p>

                    <div className="mt-3 pt-3 border-t border-[#F1F5F9]">
                      <span className="text-[9px] font-mono text-[#64748B] uppercase font-bold tracking-wider block mb-1">
                        Capacités Clés
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {skill.capabilities.slice(0, 3).map((cap, i) => (
                          <span key={i} className="text-[9px] font-mono uppercase tracking-wider bg-[#F1F5F9] text-[#334155] px-1.5 py-0.5 border border-[#E2E8F0]">
                            {cap}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Re-Synthesize Button */}
            <div className="flex items-center justify-between pt-2">
              <div className="text-xs font-mono text-[#64748B] uppercase">
                MÉTIER ACTIF : <span className="font-black text-[#2563EB]">{selectedSkill?.name || 'Standard'}</span>
              </div>

              <button
                id="btn-resynthesize-opps"
                onClick={generateOpportunities}
                disabled={isGeneratingOpps}
                className="flex items-center space-x-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-mono font-black uppercase tracking-wider px-5 py-3 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingOpps ? 'animate-spin' : ''}`} />
                <span>{isGeneratingOpps ? 'Génération...' : 'Re-Générer 7 Concepts'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 7 SPECIALIZED AI GENERATED OPPORTUNITIES */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
              7 Opportunités Spécialisées Produits & Services
            </h2>
            <p className="text-xs text-[#64748B] font-mono">
              Formulées spécifiquement pour {selectedCompany.name} avec le savoir-faire {selectedSkill?.name || 'Sélectionné'}.
            </p>
          </div>

          <span className="text-xs font-mono bg-[#2563EB]/10 text-[#2563EB] px-3 py-1 border border-[#2563EB]/30 font-black uppercase tracking-wider">
            7 sur 7 Concepts Prêts
          </span>
        </div>

        {isGeneratingOpps ? (
          <div className="bg-white border border-[#E2E8F0] p-16 text-center space-y-4 shadow-sm">
            <div className="w-10 h-10 border-2 border-[#2563EB] border-t-transparent animate-spin mx-auto" />
            <div>
              <h3 className="font-display font-black text-lg text-[#0F172A] uppercase tracking-tight">
                SYNTHÈSE STRATÉGIQUE EN COURS...
              </h3>
              <p className="text-xs font-mono text-[#64748B] mt-1 max-w-md mx-auto">
                Croisement des goulots d'étranglement, des mandats de mission et des compétences ICC en 7 offres viables.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {generatedOpportunities.map((opp, index) => (
              <div
                key={opp.id || index}
                className="bg-white border border-[#E2E8F0] hover:border-[#2563EB] p-6 transition-all shadow-sm space-y-4 group"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
                  <div>
                    <div className="flex items-center space-x-2.5">
                      <span className="text-xs font-mono font-black text-[#2563EB]">
                        #{String(index + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-display font-black text-xl text-[#0F172A] uppercase tracking-tight">
                        {opp.name}
                      </h3>
                      {getClassificationBadge(opp.product_classification)}
                    </div>
                    <p className="text-xs text-[#475569] font-mono mt-1">
                      {opp.tagline}
                    </p>
                  </div>

                  <div className="flex items-center space-x-4 text-xs font-mono">
                    <div className="text-right">
                      <div className="text-[9px] text-[#64748B] uppercase font-bold tracking-wider">Score Impact</div>
                      <div className="font-black text-[#2563EB] text-sm">{opp.impact_potential}/100</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[9px] text-[#64748B] uppercase font-bold tracking-wider">Innovation</div>
                      <div className="font-black text-[#0F172A] text-sm">{opp.innovation_score}/100</div>
                    </div>
                  </div>
                </div>

                {/* Narrative Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-[#F8FAFC] p-3.5 border border-[#E2E8F0]">
                    <span className="text-[9px] font-mono text-[#2563EB] uppercase font-black tracking-wider block mb-1">
                      Angle d'Exécution Métier
                    </span>
                    <p className="text-[#334155] leading-relaxed font-mono">
                      {opp.creative_skill_angle}
                    </p>
                  </div>

                  <div className="bg-red-50/40 p-3.5 border border-red-200">
                    <span className="text-[9px] font-mono text-red-700 uppercase font-black tracking-wider block mb-1">
                      Résolution du Goulot
                    </span>
                    <p className="text-[#334155] leading-relaxed font-mono">
                      {opp.how_it_solves_problem}
                    </p>
                  </div>

                  <div className="bg-blue-50/40 p-3.5 border border-blue-200">
                    <span className="text-[9px] font-mono text-[#2563EB] uppercase font-black tracking-wider block mb-1">
                      Alignement Mission
                    </span>
                    <p className="text-[#334155] leading-relaxed font-mono">
                      {opp.how_it_supports_mission}
                    </p>
                  </div>
                </div>

                {/* Key Features & Visual Direction */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs pt-1">
                  <div className="md:col-span-8">
                    <span className="text-[9px] font-mono text-[#64748B] uppercase font-black tracking-wider block mb-2">
                      Livrables Fonctionnels & Spécifications
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {opp.key_features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start space-x-2 text-[#334155]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                          <span className="text-[11px] leading-tight font-mono">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-4 bg-[#F8FAFC] p-3.5 border border-[#E2E8F0]">
                    <span className="text-[9px] font-mono text-[#475569] uppercase font-black tracking-wider flex items-center space-x-1 mb-1">
                      <Palette className="w-3 h-3 text-[#2563EB]" />
                      <span>Orientation Visuelle & Esthétique</span>
                    </span>
                    <p className="text-[11px] text-[#334155] font-mono">
                      {opp.recommended_visual_vibe}
                    </p>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="flex items-center justify-between pt-3.5 border-t border-[#E2E8F0]">
                  <div className="text-[10px] font-mono text-[#64748B] uppercase">
                    CATÉGORIE : {opp.category} • AUDIENCE : {opp.target_audience}
                  </div>

                  <button
                    onClick={() => loadProjectBrief(opp)}
                    className="flex items-center space-x-2 px-5 py-2.5 bg-[#2563EB] text-white hover:bg-[#1D4ED8] text-xs font-mono font-black uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                  >
                    <span>Générer Brief Exhaustif (Étape 03)</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
