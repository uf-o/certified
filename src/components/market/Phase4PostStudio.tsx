import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Palette,
  Layers,
  Download,
  Copy,
  CheckCircle2,
  Sliders,
  Eye,
  FileCheck,
  Building2,
  Maximize2,
  Share2,
  MessageCircle,
  Repeat2,
  Heart,
  Bookmark
} from 'lucide-react';

export const Phase4PostStudio: React.FC = () => {
  const {
    projectBrief,
    selectedOpportunity,
    selectedCompany,
    postStudioAsset,
    savePostStudioAsset,
    setMarketPhase,
    addToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'blueprint' | 'x_preview'>('x_preview');
  const [artStyle, setArtStyle] = useState('Précision Architecturale & Grille Géométrique');
  const [primaryColor, setPrimaryColor] = useState('#2563EB');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '1:1' | '4:3'>('16:9');
  const [selectedPostAngle, setSelectedPostAngle] = useState<'hook' | 'breakdown' | 'showcase'>('hook');

  if (!projectBrief || !selectedOpportunity) {
    return (
      <div className="bg-white border border-[#E2E8F0] p-12 text-center shadow-sm">
        <Palette className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
        <h3 className="font-display font-black text-xl text-[#0F172A] uppercase tracking-tight">Aucun Brief Projet Actif</h3>
        <p className="text-xs font-mono text-[#64748B] mt-1 uppercase">Veuillez configurer votre brief dans l'Étape 03 avant d'accéder au Post Studio.</p>
        <button
          onClick={() => setMarketPhase(3)}
          className="mt-4 px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black uppercase tracking-wider shadow-sm cursor-pointer"
        >
          Retour à l'Étape 03
        </button>
      </div>
    );
  }

  const companyInitial = (projectBrief?.company?.name || 'C').charAt(0).toUpperCase();

  const postCopies = {
    hook: `🚀 Stratégie ICC & Innovation pour ${projectBrief?.company?.name || 'Entreprise Partenaire'} :\n\nPour résoudre « ${(projectBrief?.problem_statement || '').slice(0, 80)}... », nous déployons le concept ${selectedOpportunity?.name || 'Projet Créatif'}.\n\n✨ Angle Métier : ${(selectedOpportunity?.creative_skill_angle || '').slice(0, 100)}...\n\n#Certified #CreativeEconomy #ICC #Innovation`,
    breakdown: `📐 DÉCRYPTAGE STRATÉGIQUE — ${(projectBrief?.company?.name || 'ENTREPRISE').toUpperCase()}\n\n1️⃣ Défi : ${projectBrief?.problem_statement || 'Défi stratégique'}\n2️⃣ Solution : ${selectedOpportunity?.name || 'Solution certifiée'}\n3️⃣ Impact Estimé : ${selectedOpportunity?.impact_potential || 95}/100\n\nLivrables certifiés et protocole de paiement instantané 0% frais.`,
    showcase: `💎 Master Blueprint délivré pour ${projectBrief?.company?.name || 'Entreprise'} (${projectBrief?.company?.country_id || 'GLOBAL'}).\n\nOffre : ${selectedOpportunity?.name || 'Projet'}\nTagline : "${selectedOpportunity?.tagline || ''}"\n\nCertifié conforme aux standards institutionnels.`
  };

  const handleSaveAndApprove = async () => {
    await savePostStudioAsset({
      asset_title: `${selectedOpportunity.name} — Master Visual Blueprint`,
      visual_prompt: selectedOpportunity.visual_concept_description,
      art_style: artStyle,
      color_palette: [primaryColor, '#0F172A', '#F8FAFC', '#94A3B8'],
      typography_vibe: 'Space Grotesk & JetBrains Mono',
      aspect_ratio: aspectRatio,
      creator_notes: 'Tous les assets vectoriels, jetons et livrables sont certifiés conformes.',
      status: 'approved'
    });
    setMarketPhase(5);
  };

  const handleCopyPost = () => {
    navigator.clipboard.writeText(postCopies[selectedPostAngle]);
    addToast('success', 'Texte Copié', 'Le post X a été copié dans le presse-papiers.');
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#2563EB] uppercase tracking-widest mb-1.5 font-black">
              <OfficialCertificationBadge size="xs" />
              <span>ÉTAPE 04 / 05 — POST STUDIO & PRODUCTION DE VISUELS CERTIFIÉS</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-display font-black text-[#0F172A] uppercase tracking-tighter leading-none">
              POST STUDIO & PRÉVISUALISATION X
            </h1>
            <p className="text-xs text-[#64748B] font-mono mt-1 uppercase">
              ENTREPRISE : {projectBrief.company.name} • CONCEPT : {selectedOpportunity.name}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setMarketPhase(3)}
              className="flex items-center space-x-1.5 text-xs font-mono uppercase font-bold text-[#475569] hover:text-[#0F172A] border border-[#CBD5E1] px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Cahier des Charges (03)</span>
            </button>
          </div>
        </div>

        {/* Studio View Selector */}
        <div className="flex items-center space-x-2 border-b border-[#E2E8F0] pb-2 font-mono text-xs">
          <button
            onClick={() => setActiveTab('x_preview')}
            className={`px-4 py-2 uppercase font-black transition-colors cursor-pointer flex items-center space-x-2 ${
              activeTab === 'x_preview'
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Prévisualisation Publication X (Certifiée)</span>
          </button>

          <button
            onClick={() => setActiveTab('blueprint')}
            className={`px-4 py-2 uppercase font-black transition-colors cursor-pointer flex items-center space-x-2 ${
              activeTab === 'blueprint'
                ? 'bg-[#2563EB] text-white shadow-xs'
                : 'bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Blueprint Vectoriel SVG</span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Visual / Post Preview */}
        <div className="lg:col-span-7 space-y-4">
          {activeTab === 'x_preview' ? (
            /* Authentic X Social Post Preview Card with Official Blue Certification Cockade */
            <div className="bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center space-x-1.5 text-xs font-mono font-bold text-[#64748B]">
                  <span>Angles de Post :</span>
                  {(['hook', 'breakdown', 'showcase'] as const).map(angle => (
                    <button
                      key={angle}
                      onClick={() => setSelectedPostAngle(angle)}
                      className={`px-2.5 py-1 uppercase text-[10px] font-black border transition-colors cursor-pointer ${
                        selectedPostAngle === angle
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      {angle}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleCopyPost}
                  className="flex items-center space-x-1 px-3 py-1 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] border border-[#CBD5E1] text-xs font-mono font-bold uppercase cursor-pointer"
                >
                  <Copy className="w-3 h-3 text-[#2563EB]" />
                  <span>Copier Post</span>
                </button>
              </div>

              {/* Simulated X Post Box */}
              <div className="border border-[#CBD5E1] bg-[#FFFFFF] p-5 space-y-3 font-sans">
                {/* Author Info with Official Certification Cockade */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#2563EB] text-white flex items-center justify-center font-display font-black text-lg">
                      {companyInitial}
                    </div>
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-[#0F172A] text-sm hover:underline cursor-pointer">
                          Certified Creative Official
                        </span>
                        {/* Official Blue Certification Cockade */}
                        <OfficialCertificationBadge size="sm" />
                      </div>
                      <span className="text-xs text-[#64748B] font-mono">
                        @certified_icc • {new Date().toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#2563EB] bg-[#2563EB]/10 px-2 py-0.5 border border-[#2563EB]/30 uppercase">
                    Certifié X Official
                  </span>
                </div>

                {/* Post Body */}
                <p className="text-sm text-[#0F172A] whitespace-pre-line leading-relaxed font-sans">
                  {postCopies[selectedPostAngle]}
                </p>

                {/* Embedded Visual Blueprint Card */}
                <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-1.5 text-xs font-mono font-black text-[#2563EB]">
                      <OfficialCertificationBadge size="xs" />
                      <span>{selectedOpportunity.name}</span>
                    </div>
                    <p className="text-xs text-[#64748B] font-mono">
                      {selectedOpportunity.tagline}
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <div className="text-[10px] text-[#64748B]">Impact Score</div>
                    <div className="font-black text-[#2563EB]">{selectedOpportunity.impact_potential}/100</div>
                  </div>
                </div>

                {/* X Engagement Metrics Bar */}
                <div className="flex items-center justify-between text-[#64748B] text-xs pt-2 border-t border-[#F1F5F9] font-mono">
                  <span className="flex items-center space-x-1 hover:text-[#2563EB] cursor-pointer">
                    <MessageCircle className="w-4 h-4" /> <span>24</span>
                  </span>
                  <span className="flex items-center space-x-1 hover:text-emerald-600 cursor-pointer">
                    <Repeat2 className="w-4 h-4" /> <span>89</span>
                  </span>
                  <span className="flex items-center space-x-1 hover:text-red-600 cursor-pointer">
                    <Heart className="w-4 h-4" /> <span>342</span>
                  </span>
                  <span className="flex items-center space-x-1 hover:text-[#2563EB] cursor-pointer">
                    <Bookmark className="w-4 h-4" /> <span>57</span>
                  </span>
                </div>
              </div>
            </div>
          ) : (
            /* SVG Visual Canvas */
            <div className="bg-white border border-[#E2E8F0] p-5 shadow-sm space-y-3">
              <div className="w-full overflow-hidden border border-[#CBD5E1] flex items-center justify-center p-6 bg-[#F8FAFC] text-[#0F172A] aspect-video">
                <svg
                  id="post-studio-svg-canvas"
                  viewBox="0 0 800 450"
                  className="w-full h-full max-h-[400px] drop-shadow-sm"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="20" y="20" width="760" height="410" stroke={primaryColor} strokeWidth="1.5" fill="#FFFFFF" />
                  <path d="M15 20 H35 M20 15 V35" stroke={primaryColor} strokeWidth="2" />
                  <path d="M765 20 H785 M780 15 V35" stroke={primaryColor} strokeWidth="2" />
                  <circle cx="400" cy="210" r="100" stroke={primaryColor} strokeWidth="1.5" />
                  <polygon
                    points="400,130 465,170 465,250 400,290 335,250 335,170"
                    stroke={primaryColor}
                    strokeWidth="2.5"
                    fill="rgba(37, 99, 235, 0.05)"
                  />
                  <text
                    x="400"
                    y="225"
                    textAnchor="middle"
                    fill="#0F172A"
                    fontFamily="Space Grotesk, sans-serif"
                    fontWeight="900"
                    fontSize="48"
                  >
                    {companyInitial}
                  </text>
                  <text x="50" y="60" fill={primaryColor} fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="bold">
                    CERTIFIED // {projectBrief.company.name.toUpperCase()}
                  </text>
                  <text x="400" y="390" textAnchor="middle" fill="#0F172A" fontFamily="Space Grotesk, sans-serif" fontSize="15" fontWeight="bold">
                    {selectedOpportunity.tagline}
                  </text>
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Approval & Next Steps */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-5 font-mono text-xs">
            <div className="flex items-center space-x-2 border-b border-[#E2E8F0] pb-3">
              <OfficialCertificationBadge size="sm" />
              <h3 className="font-display font-black text-lg text-[#0F172A] uppercase tracking-tight">
                Validation & Conformité
              </h3>
            </div>

            <div className="space-y-2 text-[#475569] bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
              <div className="flex items-center space-x-2 text-[#2563EB] font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                <span>Cocarde Officielle de Certification Validée</span>
              </div>
              <div className="flex items-center space-x-2 text-[#2563EB] font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                <span>Textes de Posts X Conformes aux Normes ICC</span>
              </div>
              <div className="flex items-center space-x-2 text-[#2563EB] font-bold">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                <span>Prêt pour le Règlement & Payout (Étape 05)</span>
              </div>
            </div>

            {/* CTA Proceed to Phase 5: Get Paid */}
            <button
              id="btn-approve-proceed-phase5"
              onClick={handleSaveAndApprove}
              className="w-full py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-black text-xs uppercase tracking-widest flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer"
            >
              <span>VALIDER ET PASSER AU RÈGLEMENT (ÉTAPE 05)</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
