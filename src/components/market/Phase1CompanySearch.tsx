import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Company } from '../../types.js';
import { CREATIVE_SKILLS_DATA, SKILL_CATEGORIES_DATA } from '../../data/creativeSkillsData.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  Search,
  Building2,
  Globe2,
  Briefcase,
  Plus,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Filter,
  X,
  FileSpreadsheet,
  Layers,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Palette,
  Eye
} from 'lucide-react';

export const Phase1CompanySearch: React.FC = () => {
  const {
    companies,
    sectors,
    countries,
    selectedCompany,
    setSelectedCompany,
    setMarketPhase,
    createCustomCompany,
    generateOpportunityChain,
    exportChainExcel,
    isGeneratingChain,
    setShowDataModal
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('ALL');
  const [selectedCountry, setSelectedCountry] = useState('ALL');
  const [selectedSkill, setSelectedSkill] = useState('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);

  // Custom company form state
  const [formData, setFormData] = useState({
    name: '',
    country_id: 'FR',
    sector_id: sectors[0]?.id || 'sec_tech',
    entity_type: 'Scaleup' as Company['entity_type'],
    description: '',
    problem_title: '',
    mission_title: '',
    tags: '',
    website: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Map skill id to skill object
  const activeSkillObj = useMemo(() => {
    if (selectedSkill === 'ALL') return null;
    return CREATIVE_SKILLS_DATA.find(s => s.id === selectedSkill) || null;
  }, [selectedSkill]);

  // Filter companies with the 3 search criteria + text search
  const filteredCompanies = useMemo(() => {
    return companies.filter(c => {
      const term = searchTerm.toLowerCase().trim();
      const matchesSearch =
        term === '' ||
        c.name.toLowerCase().includes(term) ||
        c.description.toLowerCase().includes(term) ||
        c.tags.some(t => t.toLowerCase().includes(term)) ||
        (c.problem_key_title && c.problem_key_title.toLowerCase().includes(term)) ||
        (c.mission_key_title && c.mission_key_title.toLowerCase().includes(term)) ||
        (c.country_name && c.country_name.toLowerCase().includes(term)) ||
        (c.sector_name && c.sector_name.toLowerCase().includes(term));

      const matchesSector = selectedSector === 'ALL' || c.sector_id === selectedSector;
      const matchesCountry = selectedCountry === 'ALL' || c.country_id === selectedCountry;

      // 3rd criterion: 91 ICC Creative Skills
      let matchesSkill = true;
      if (selectedSkill !== 'ALL' && activeSkillObj) {
        const skillName = activeSkillObj.name.toLowerCase();
        const skillKeywords = [
          ...activeSkillObj.capabilities.map(cap => cap.toLowerCase()),
          ...activeSkillObj.industries.map(ind => ind.toLowerCase()),
          ...activeSkillObj.business_problems.map(p => p.toLowerCase())
        ];

        const companyBlob = `
          ${c.name} 
          ${c.description} 
          ${c.tags.join(' ')} 
          ${c.problem_key_title || ''} 
          ${c.mission_key_title || ''} 
          ${c.sector_name || ''}
        `.toLowerCase();

        // Direct check or thematic matching
        matchesSkill =
          companyBlob.includes(skillName) ||
          c.tags.some(t => skillKeywords.some(kw => t.toLowerCase().includes(kw) || kw.includes(t.toLowerCase()))) ||
          skillKeywords.some(kw => companyBlob.includes(kw));
      }

      return matchesSearch && matchesSector && matchesCountry && matchesSkill;
    });
  }, [companies, searchTerm, selectedSector, selectedCountry, selectedSkill, activeSkillObj]);

  // Reset to page 1 whenever any filter changes
  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<any>>, value: any) => {
    setter(value);
    setCurrentPage(1);
  };

  // Total pages and Paginated Slice
  const totalPages = Math.max(1, Math.ceil(filteredCompanies.length / itemsPerPage));
  const paginatedCompanies = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCompanies.slice(start, start + itemsPerPage);
  }, [filteredCompanies, currentPage, itemsPerPage]);

  const handleSelect = (company: Company) => {
    setSelectedCompany(company);
  };

  const handleProceed = () => {
    if (selectedCompany) {
      setMarketPhase(2);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const tagsArray = formData.tags.split(',').map(t => t.trim()).filter(Boolean);
    const created = await createCustomCompany({
      ...formData,
      tags: tagsArray.length > 0 ? tagsArray : ['Dossier Entreprise Certifié']
    });
    setIsSubmitting(false);
    if (created) {
      setShowCreateModal(false);
      setFormData({
        name: '',
        country_id: 'FR',
        sector_id: sectors[0]?.id || 'sec_tech',
        entity_type: 'Scaleup',
        description: '',
        problem_title: '',
        mission_title: '',
        tags: '',
        website: ''
      });
    }
  };

  // Group the 91 creative skills by categories for clean organized dropdown display
  const skillsByCategory = useMemo(() => {
    const map = new Map<string, typeof CREATIVE_SKILLS_DATA>();
    SKILL_CATEGORIES_DATA.forEach(cat => {
      const skillsInCat = CREATIVE_SKILLS_DATA.filter(s => s.category_id === cat.id);
      map.set(cat.name, skillsInCat);
    });
    return map;
  }, []);

  return (
    <div className="space-y-8">
      {/* Phase Banner */}
      <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6 mb-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#2563EB] uppercase tracking-widest mb-1.5 font-black">
              <OfficialCertificationBadge size="xs" />
              <span>ÉTAPE 01 / 05 — DÉCOUVERTE D'ENTREPRISES & DOSSIERS STRATÉGIQUES</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-display font-black text-[#0F172A] uppercase tracking-tighter leading-none">
              RECHERCHE & DOSSIERS D'ENTREPRISES
            </h1>
            <p className="text-xs font-mono text-[#64748B] mt-2 max-w-3xl leading-relaxed">
              Consultez le catalogue mondial certifié. Filtrez parmi <strong className="text-[#0F172A]">{countries.length} pays</strong>, <strong className="text-[#0F172A]">{sectors.length} secteurs</strong> et les <strong className="text-[#2563EB]">91 métiers et skills créatifs des ICC</strong> pour identifier les opportunités stratégiques.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-phase1-generate-chain"
              onClick={async () => {
                await generateOpportunityChain();
              }}
              disabled={isGeneratingChain}
              className="flex items-center space-x-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-mono font-black uppercase tracking-wider px-4 py-3 shadow-sm transition-all cursor-pointer whitespace-nowrap active:scale-98 disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 text-white ${isGeneratingChain ? 'animate-spin' : ''}`} />
              <span>{isGeneratingChain ? 'Génération...' : 'Générer Chaîne (100 Lignes)'}</span>
            </button>

            <button
              onClick={exportChainExcel}
              className="flex items-center space-x-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#1E293B] text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-3 border border-[#CBD5E1] transition-all cursor-pointer whitespace-nowrap"
              title="Télécharger le classeur multi-onglets Excel (.xlsx)"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#2563EB]" />
              <span className="hidden sm:inline">Export Excel</span>
            </button>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2 bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-mono font-bold uppercase tracking-wider px-3.5 py-3 border border-[#E2E8F0] transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-[#2563EB]" />
              <span>Nouveau Dossier</span>
            </button>
          </div>
        </div>

        {/* 3 Main Search Criteria + Text Search Filter Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Text search */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#94A3B8]" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => handleFilterChange(setSearchTerm, e.target.value)}
              placeholder="RECHERCHE PAR NOM, ENJEU, MOT-CLÉ..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8] text-xs font-mono uppercase focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => handleFilterChange(setSearchTerm, '')}
                className="absolute right-3 top-3 text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 1st Criterion: Sectors */}
          <div className="md:col-span-3">
            <select
              value={selectedSector}
              onChange={e => handleFilterChange(setSelectedSector, e.target.value)}
              className="w-full py-2.5 px-3 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-mono uppercase focus:outline-none focus:border-[#2563EB] focus:bg-white cursor-pointer"
            >
              <option value="ALL">TOUS LES SECTEURS ({sectors.length})</option>
              {sectors.map(s => (
                <option key={s.id} value={s.id}>{s.name.toUpperCase()}</option>
              ))}
            </select>
          </div>

          {/* 2nd Criterion: 195 Countries Dropdown */}
          <div className="md:col-span-2">
            <select
              value={selectedCountry}
              onChange={e => handleFilterChange(setSelectedCountry, e.target.value)}
              className="w-full py-2.5 px-3 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-mono uppercase focus:outline-none focus:border-[#2563EB] focus:bg-white cursor-pointer"
            >
              <option value="ALL">TOUS LES 195 PAYS ({countries.length})</option>
              {countries.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name.toUpperCase()} ({c.iso2})
                </option>
              ))}
            </select>
          </div>

          {/* 3rd Criterion: 91 ICC Creative Skills Dropdown */}
          <div className="md:col-span-3">
            <select
              value={selectedSkill}
              onChange={e => handleFilterChange(setSelectedSkill, e.target.value)}
              className="w-full py-2.5 px-3 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-mono uppercase focus:outline-none focus:border-[#2563EB] focus:bg-white font-bold cursor-pointer"
            >
              <option value="ALL">TOUS LES 91 SKILLS ICC ({CREATIVE_SKILLS_DATA.length})</option>
              {Array.from(skillsByCategory.entries()).map(([catName, skillsInCat]) => (
                <optgroup key={catName} label={`--- ${catName.toUpperCase()} ---`}>
                  {skillsInCat.map(skill => (
                    <option key={skill.id} value={skill.id}>
                      {skill.name.toUpperCase()}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters & Pagination Summary */}
        <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#64748B] font-mono">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-[#0F172A]">RÉSULTATS :</span>
            <span>{filteredCompanies.length} dossier{filteredCompanies.length > 1 ? 's' : ''} trouvé{filteredCompanies.length > 1 ? 's' : ''}</span>
            {selectedSkill !== 'ALL' && activeSkillObj && (
              <span className="inline-flex items-center px-2 py-0.5 bg-[#2563EB]/10 text-[#2563EB] font-bold border border-[#2563EB]/30">
                <Palette className="w-3 h-3 mr-1" />
                Métier ICC: {activeSkillObj.name}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {/* Items per page selector */}
            <div className="flex items-center space-x-1.5">
              <span>Afficher par page :</span>
              <select
                value={itemsPerPage}
                onChange={e => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-[#F8FAFC] border border-[#CBD5E1] px-2 py-1 text-xs font-mono font-bold text-[#0F172A] focus:outline-none focus:border-[#2563EB] cursor-pointer"
              >
                <option value={6}>6 dossiers</option>
                <option value={12}>12 dossiers</option>
                <option value={24}>24 dossiers</option>
                <option value={48}>48 dossiers</option>
              </select>
            </div>

            {(searchTerm || selectedSector !== 'ALL' || selectedCountry !== 'ALL' || selectedSkill !== 'ALL') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedSector('ALL');
                  setSelectedCountry('ALL');
                  setSelectedSkill('ALL');
                  setCurrentPage(1);
                }}
                className="text-[#2563EB] hover:underline cursor-pointer uppercase font-bold tracking-wider"
              >
                Réinitialiser filtres
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Companies List + Active Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Company Cards with Pagination */}
        <div className="lg:col-span-7 space-y-4">
          {filteredCompanies.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] p-12 text-center shadow-sm">
              <Building2 className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
              <p className="text-sm font-bold uppercase tracking-wider text-[#0F172A]">
                Aucune entreprise ne correspond aux critères
              </p>
              <p className="text-xs font-mono text-[#64748B] mt-1">
                Ajustez vos filtres de recherche (Secteur, Pays, ou Métier ICC) ou enregistrez un nouveau dossier.
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-4 inline-flex items-center space-x-1.5 text-xs font-mono uppercase font-black text-white bg-[#2563EB] px-4 py-2 cursor-pointer hover:bg-[#1D4ED8] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Enregistrer un Dossier Entreprise</span>
              </button>
            </div>
          ) : (
            <>
              {paginatedCompanies.map((company, index) => {
                const isSelected = selectedCompany?.id === company.id;
                const absoluteIndex = (currentPage - 1) * itemsPerPage + index + 1;

                return (
                  <div
                    key={company.id}
                    onClick={() => handleSelect(company)}
                    className={`bg-white border transition-all p-5 cursor-pointer relative group shadow-xs ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB]/[0.02] shadow-md ring-2 ring-[#2563EB]/40'
                        : 'border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-0 right-0 bg-[#2563EB] text-white text-[9px] font-mono font-black px-2.5 py-0.5 uppercase tracking-widest flex items-center space-x-1">
                        <OfficialCertificationBadge size="xs" variant="white" />
                        <span>DOSSIER ACTIF SÉLECTIONNÉ</span>
                      </div>
                    )}

                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2.5">
                          <span className="text-xs font-mono font-black text-[#94A3B8] group-hover:text-[#2563EB] transition-colors">
                            #{String(absoluteIndex).padStart(2, '0')}
                          </span>
                          <h3 className="font-display font-black text-lg text-[#0F172A] uppercase tracking-tight">
                            {company.name}
                          </h3>
                          <span className="text-[10px] font-mono uppercase tracking-wider bg-[#F1F5F9] text-[#2563EB] px-2 py-0.5 border border-[#CBD5E1] font-bold">
                            {company.entity_type}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2 text-xs text-[#64748B] font-mono mt-1 uppercase">
                          <span className="font-bold text-[#0F172A]">{company.country_name || company.country_id}</span>
                          <span>•</span>
                          <span>{company.sector_name || 'Technologie & ICC'}</span>
                          {company.annual_revenue && (
                            <>
                              <span>•</span>
                              <span className="text-[#2563EB] font-bold">{company.annual_revenue}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs font-mono text-[#475569] mt-3 leading-relaxed line-clamp-2">
                      {company.description}
                    </p>

                    {/* Identified Bottleneck & Strategic Mission */}
                    {company.problem_key_title && (
                      <div className="mt-3 bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-xs font-mono">
                        <div className="flex items-center space-x-1.5 text-[10px] text-[#2563EB] font-black uppercase tracking-wider mb-0.5">
                          <ShieldCheck className="w-3 h-3 text-[#2563EB]" />
                          <span>Goulot d'Étranglement Identifié :</span>
                        </div>
                        <div className="text-[#0F172A] font-bold truncate">
                          {company.problem_key_title}
                        </div>
                      </div>
                    )}

                    {/* Tags */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-3">
                      {company.tags.slice(0, 4).map(tag => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono bg-[#F1F5F9] text-[#475569] px-2 py-0.5 border border-[#E2E8F0]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Complete Pagination Controls */}
              <div className="bg-white border border-[#E2E8F0] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs shadow-xs">
                <div className="text-[#64748B] text-[11px]">
                  Affichage de <strong className="text-[#0F172A]">{(currentPage - 1) * itemsPerPage + 1}</strong> à <strong className="text-[#0F172A]">{Math.min(currentPage * itemsPerPage, filteredCompanies.length)}</strong> sur <strong className="text-[#0F172A]">{filteredCompanies.length}</strong> dossiers
                </div>

                <div className="flex items-center space-x-1">
                  {/* First page button */}
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(1)}
                    className="p-1.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] hover:bg-[#E2E8F0] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Première page"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>

                  {/* Previous page button */}
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] hover:bg-[#E2E8F0] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center space-x-1 font-bold text-xs uppercase"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Préc.</span>
                  </button>

                  {/* Numeric page buttons */}
                  <div className="flex items-center space-x-1 px-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(page => {
                        return (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        );
                      })
                      .map((page, idx, arr) => {
                        const showEllipsisBefore = idx > 0 && page - arr[idx - 1] > 1;
                        return (
                          <React.Fragment key={page}>
                            {showEllipsisBefore && (
                              <span className="px-1 text-[#94A3B8]">...</span>
                            )}
                            <button
                              onClick={() => setCurrentPage(page)}
                              className={`px-3 py-1.5 border text-xs font-mono font-black transition-colors cursor-pointer ${
                                currentPage === page
                                  ? 'bg-[#2563EB] border-[#2563EB] text-white shadow-xs'
                                  : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A] hover:bg-[#E2E8F0]'
                              }`}
                            >
                              {page}
                            </button>
                          </React.Fragment>
                        );
                      })}
                  </div>

                  {/* Next page button */}
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    className="px-2.5 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] hover:bg-[#E2E8F0] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center space-x-1 font-bold text-xs uppercase"
                  >
                    <span className="hidden sm:inline">Suiv.</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  {/* Last page button */}
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(totalPages)}
                    className="p-1.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] hover:bg-[#E2E8F0] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    title="Dernière page"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right Column: Strategic Dossier Inspection View */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 bg-white border border-[#E2E8F0] p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4 mb-4">
              <div className="flex items-center space-x-2">
                <OfficialCertificationBadge size="sm" />
                <h3 className="font-display font-black text-base text-[#0F172A] uppercase tracking-tight">
                  DOSSIER D'INSPECTION STRATÉGIQUE
                </h3>
              </div>
              {selectedCompany && (
                <span className="text-[10px] font-mono bg-[#2563EB] text-white px-2 py-0.5 font-bold uppercase tracking-wider">
                  VÉRIFIÉ ACID
                </span>
              )}
            </div>

            {selectedCompany ? (
              <div className="space-y-4">
                <div>
                  <div className="text-[10px] font-mono text-[#64748B] uppercase tracking-wider">Entreprise Cible</div>
                  <div className="text-xl font-display font-black text-[#0F172A] uppercase mt-0.5">
                    {selectedCompany.name}
                  </div>
                  <div className="flex items-center space-x-2 text-xs font-mono text-[#64748B] mt-1">
                    <span>{selectedCompany.country_name || selectedCompany.country_id}</span>
                    <span>•</span>
                    <span>{selectedCompany.sector_name || 'Technologie & ICC'}</span>
                  </div>
                </div>

                <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-3 font-mono text-xs">
                  <div>
                    <span className="text-[10px] text-[#64748B] uppercase font-bold block mb-1">
                      Aperçu de l'Entreprise
                    </span>
                    <p className="text-[#334155] leading-relaxed">
                      {selectedCompany.description}
                    </p>
                  </div>

                  {selectedCompany.problem_key_title && (
                    <div className="border-t border-[#E2E8F0] pt-3">
                      <span className="text-[10px] text-[#2563EB] uppercase font-black block mb-1 flex items-center space-x-1">
                        <ShieldCheck className="w-3 h-3 text-[#2563EB]" />
                        <span>Goulot d'Étranglement Critique</span>
                      </span>
                      <p className="text-[#0F172A] font-bold">
                        {selectedCompany.problem_key_title}
                      </p>
                    </div>
                  )}

                  {selectedCompany.mission_key_title && (
                    <div className="border-t border-[#E2E8F0] pt-3">
                      <span className="text-[10px] text-[#2563EB] uppercase font-black block mb-1">
                        Mandat Stratégique d'Exécution
                      </span>
                      <p className="text-[#0F172A] font-bold">
                        {selectedCompany.mission_key_title}
                      </p>
                    </div>
                  )}
                </div>

                {/* Primary CTA Proceed to Phase 2 */}
                <button
                  id="btn-proceed-to-phase2"
                  onClick={handleProceed}
                  className="w-full py-3.5 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-black text-xs uppercase tracking-wider shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer"
                >
                  <span>GÉNÉRER 7 CONCEPTS CRÉATIFS (ÉTAPE 02)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="py-16 text-center text-xs font-mono text-[#64748B]">
                <Layers className="w-8 h-8 text-[#CBD5E1] mx-auto mb-2" />
                <p className="uppercase font-bold text-[#0F172A]">Aucun dossier sélectionné</p>
                <p className="text-[#94A3B8] mt-1">
                  Cliquez sur une entreprise dans la liste de gauche pour inspecter son dossier et déclencher les 7 concepts.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Enregistrer un dossier personnalisé */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 font-mono">
          <div className="bg-white border border-[#CBD5E1] shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center space-x-2">
                <OfficialCertificationBadge size="sm" />
                <h3 className="font-display font-black text-lg text-[#0F172A] uppercase">
                  ENREGISTRER UNE ENTREPRISE
                </h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] text-[#64748B] uppercase font-bold mb-1">Nom de l'Entreprise</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  placeholder="ex: NEXUS DYNAMICS"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-[#64748B] uppercase font-bold mb-1">Pays (195 Disponibles)</label>
                  <select
                    value={formData.country_id}
                    onChange={e => setFormData({ ...formData, country_id: e.target.value })}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                  >
                    {countries.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.iso2})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-[#64748B] uppercase font-bold mb-1">Secteur d'Activité</label>
                  <select
                    value={formData.sector_id}
                    onChange={e => setFormData({ ...formData, sector_id: e.target.value })}
                    className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                  >
                    {sectors.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-[#64748B] uppercase font-bold mb-1">Description / Activité</label>
                <textarea
                  required
                  rows={2}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Décrivez l'activité principale de l'entreprise..."
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#64748B] uppercase font-bold mb-1">Goulot d'Étranglement ou Défi</label>
                <input
                  type="text"
                  value={formData.problem_title}
                  onChange={e => setFormData({ ...formData, problem_title: e.target.value })}
                  placeholder="ex: Déficit de notoriété de marque et conversion digitale"
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#64748B] uppercase font-bold mb-1">Mots-clés / Tags (séparés par virgules)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={e => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="Design, Branding, Architecture, FinTech..."
                  className="w-full p-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold cursor-pointer shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? 'Enregistrement...' : 'Enregistrer Dossier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
