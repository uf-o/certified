import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  Palette,
  Code,
  Layers,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Sliders,
  Eye,
  Type
} from 'lucide-react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';

interface DesignSystemModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DesignSystemModal: React.FC<DesignSystemModalProps> = ({ isOpen, onClose }) => {
  const { language, addToast } = useApp() as any;
  const isFr = language === 'fr';

  const [activeTab, setActiveTab] = useState<'preview' | 'css' | 'palette'>('preview');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const rawCssCode = `/* ==========================================================
   CHARTE GRAPHIQUE CERTIFIED — SPECIFICATIONS CSS
   Texture Wax Dorée & Conservation Strict du Bleu #2563EB
   ========================================================== */

:root {
  /* 1. Couleurs Fondamentales */
  --bg-principal: #F8FAFC;        /* Toile de fond globale (Slate-50) */
  --surface-carte: #FFFFFF;       /* Surfaces de premier plan */
  --bleu-roi: #2563EB;            /* Bleu Roi Certifié primaire (Invariable) */
  --bleu-hover: #1D4ED8;          /* États de survol / focalisation */
  --bleu-ciel-teinte: #EFF6FF;    /* Puces d'information douces */
  --vert-succes: #059669;         /* 0.00% Zero-Fee & Règlements */
  --vert-succes-bg: #ECFDF5;      /* Fond badges validés */
  --texte-titre: #0F172A;         /* Titres majeurs (Slate-900) */
  --texte-courant: #334155;       /* Corps de texte (Slate-700) */
  --texte-secondaire: #64748B;    /* Métadonnées & devises (Slate-500) */
  --bordure: #E2E8F0;             /* Séparateurs géométriques */
  --bordure-forte: #CBD5E1;       /* Encadrements renforcés */

  /* 2. Texture Wax Accompagnement (Sans altérer le bleu) */
  --jaune-texture: #FDE047;       /* Doré Wax texturé */
  --voile-noir: rgba(0, 0, 0, 0.25); /* Voile protecteur 25% */

  /* 3. Typographies */
  --font-display: 'Plus Jakarta Sans', 'Space Grotesk', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
}

/* MOTEUR DE TEXTURE WAX (Surfaces Bleues) */
.wax-surface,
[class~="bg-[#2563EB]"],
[class~="bg-[#1D4ED8]"],
.btn-primary,
.tab-active,
.badge-blue,
.chip-blue,
.panel-blue {
  background-color: var(--bleu-roi);
  background-image:
    radial-gradient(circle at 15% 25%, transparent 12px, var(--jaune-texture) 13px, var(--jaune-texture) 22px, transparent 23px),
    radial-gradient(circle at 85% 75%, transparent 18px, var(--jaune-texture) 19px, var(--jaune-texture) 28px, transparent 29px),
    radial-gradient(circle at 50% 50%, var(--jaune-texture) 8%, transparent 9%),
    repeating-radial-gradient(ellipse at 0% 0%, transparent, transparent 15px, var(--jaune-texture) 16px, var(--jaune-texture) 28px, transparent 29px, transparent 50px),
    repeating-radial-gradient(ellipse at 100% 100%, transparent, transparent 20px, var(--jaune-texture) 21px, var(--jaune-texture) 35px, transparent 36px, transparent 60px);
  background-size: 150px 150px, 150px 150px, 150px 150px, 200px 200px, 200px 200px;
  position: relative;
  isolation: isolate;
  color: #FFFFFF;
}

.wax-surface::before,
[class~="bg-[#2563EB]"]::before,
[class~="bg-[#1D4ED8]"]::before,
.btn-primary::before,
.tab-active::before,
.badge-blue::before,
.panel-blue::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--voile-noir);
  z-index: -1;
  pointer-events: none;
}

/* BOUTON PRIORITAIRE */
.btn-primary {
  border: none;
  border-radius: 0px !important;
  padding: 14px 28px;
  cursor: pointer;
  font-family: var(--font-mono);
  font-weight: 800;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #FFFFFF;
  text-shadow: 0px 2px 4px rgba(0, 0, 0, 0.9), 0px 0px 8px rgba(0, 0, 0, 0.8);
  transition: all 150ms ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-primary:hover {
  background-color: var(--bleu-hover);
}

.btn-primary:active {
  transform: scale(0.98);
}

/* ONGLET ACTIF */
.tab-active {
  border-radius: 0px !important;
  padding: 10px 20px;
  cursor: pointer;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 0.875rem;
  color: #FFFFFF;
  text-shadow: 0px 1px 3px rgba(0, 0, 0, 0.9), 0px 0px 8px rgba(0, 0, 0, 0.8);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 150ms ease;
}

.tab-inactive {
  padding: 10px 20px;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--texte-secondaire);
  cursor: pointer;
  transition: color 150ms ease;
}

.tab-inactive:hover {
  color: var(--bleu-roi);
}

/* BADGE OFFICIEL BLEU */
.badge-blue {
  border-radius: 0px !important;
  padding: 4px 8px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.15em;
  border: 1px solid rgba(255, 255, 255, 0.5);
  color: #FFFFFF;
  text-shadow: 0px 1px 3px rgba(0, 0, 0, 1), 0px 0px 6px rgba(0, 0, 0, 0.95);
}

/* PUCES CLAIRES & BADGES SUCCES (SANS TEXTURE WAX) */
.chip-light {
  background-color: var(--bleu-ciel-teinte);
  color: var(--bleu-roi);
  border-radius: 0px !important;
  padding: 6px 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid rgba(37, 99, 235, 0.15);
}

.badge-success {
  background-color: var(--vert-succes-bg);
  color: var(--vert-succes);
  border-radius: 0px !important;
  padding: 4px 8px;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  border: 1px solid rgba(5, 150, 105, 0.2);
}

/* CARTE STANDARD */
.card {
  background-color: var(--surface-carte);
  border: 1px solid var(--bordure);
  border-radius: 0px !important;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(rawCssCode);
    setCopied(true);
    addToast('success', isFr ? 'CSS Copié' : 'CSS Copied', isFr ? 'Spécifications complètes de la charte copiées dans le presse-papier.' : 'Full CSS design system specifications copied.');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0F172A]/70 backdrop-blur-xs font-mono">
      <div className="bg-white border border-[#CBD5E1] shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-150">
        
        {/* MODAL HEADER */}
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 wax-surface flex items-center justify-center shadow-xs">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-display font-black text-base sm:text-lg text-[#0F172A] uppercase tracking-tight">
                  CERTIFIED — Charte Graphique & Spécifications CSS
                </h3>
                <span className="px-1.5 py-0.5 wax-surface text-white text-[9px] font-black uppercase tracking-widest">
                  v3.2 WAX
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                {isFr
                  ? "Texture Wax Dorée (#FDE047) + Voile 25% accompagnant le Bleu Roi Officiel (#2563EB) sans altération."
                  : "Wax Gold Pattern (#FDE047) + 25% dark veil accompanying Royal Blue (#2563EB) with 0% alteration."}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={copyToClipboard}
              className="flex items-center space-x-1.5 px-3 py-1.5 wax-surface hover:opacity-95 text-white text-xs font-black uppercase tracking-wider shadow-xs cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (isFr ? 'Copié !' : 'Copied!') : (isFr ? 'Copier CSS' : 'Copy CSS')}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* SUB-HEADER NAVIGATION TABS */}
        <div className="px-5 border-b border-[#E2E8F0] bg-white flex items-center justify-between">
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeTab === 'preview'
                  ? 'border-[#2563EB] text-[#2563EB] bg-[#EFF6FF]/40'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isFr ? 'Démonstrateur Interactif' : 'Interactive Showcase'}</span>
            </button>

            <button
              onClick={() => setActiveTab('css')}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeTab === 'css'
                  ? 'border-[#2563EB] text-[#2563EB] bg-[#EFF6FF]/40'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>{isFr ? 'Code CSS Exportable' : 'Exportable CSS'}</span>
            </button>

            <button
              onClick={() => setActiveTab('palette')}
              className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
                activeTab === 'palette'
                  ? 'border-[#2563EB] text-[#2563EB] bg-[#EFF6FF]/40'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{isFr ? 'Palette & Tokens Hex' : 'Palette & Tokens'}</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center space-x-2 text-[10px] text-[#64748B]">
            <span className="font-bold text-[#2563EB]">BLEU #2563EB</span>
            <span>+</span>
            <span className="font-bold text-[#EAB308]">WAX #FDE047</span>
            <span>= 100% CONSERVÉ</span>
          </div>
        </div>

        {/* MODAL BODY CONTENT */}
        <div className="p-5 overflow-y-auto flex-1 bg-[#F8FAFC] space-y-6">

          {/* TAB 1: INTERACTIVE SHOWCASE */}
          {activeTab === 'preview' && (
            <div className="space-y-6">
              
              {/* NOTE SUR LE PRINCIPE DIRECTEUR */}
              <div className="p-4 bg-[#EFF6FF] border border-[#2563EB]/30 flex items-start space-x-3">
                <OfficialCertificationBadge size="sm" className="shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-bold text-[#0F172A] uppercase tracking-wide">
                    {isFr ? "Principe de Continuité Chromatique" : "Chromatic Continuity Principle"}
                  </div>
                  <p className="text-[#334155] mt-1 leading-relaxed">
                    {isFr
                      ? "Le bleu royal #2563EB demeure rigoureusement identique. La texture Wax est générée en superposition via un motif géométrique répété d'anneaux dorés (#FDE047) et un voile sombre à 25% garantissant un contraste optique maximal pour tous les textes blancs."
                      : "Royal blue #2563EB remains rigorously identical. The Wax texture is layered via repeating geometric gold rings (#FDE047) and a 25% dark veil ensuring optimal contrast for all white text."}
                  </p>
                </div>
              </div>

              {/* 01. BOUTONS D'ACTION PRIORITAIRES */}
              <div className="card">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#64748B] pb-2 border-b border-[#E2E8F0] mb-4">
                  01 — Boutons d'action prioritaires (.btn-primary & bg-[#2563EB])
                </div>
                <div className="flex flex-wrap gap-3 items-center">
                  <button className="btn-primary">
                    <span>{isFr ? 'Découvrir' : 'Discover'}</span>
                  </button>
                  <button className="btn-primary">
                    <span>{isFr ? 'Nous Contacter' : 'Contact Us'}</span>
                  </button>
                  <button className="btn-primary">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Générer Projet' : 'Generate Project'}</span>
                  </button>
                  <button className="btn-primary">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isFr ? 'Signer Protocole' : 'Sign Protocol'}</span>
                  </button>
                </div>
              </div>

              {/* 02. ONGLETS DE NAVIGATION */}
              <div className="card">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#64748B] pb-2 border-b border-[#E2E8F0] mb-4">
                  02 — Onglets de Navigation (.tab-active vs .tab-inactive)
                </div>
                <div className="inline-flex border border-[#CBD5E1] bg-white p-1 gap-1">
                  <div className="tab-active">
                    {isFr ? '01. Découverte (Actif)' : '01. Discovery (Active)'}
                  </div>
                  <div className="tab-inactive">
                    {isFr ? '02. Idées' : '02. Ideas'}
                  </div>
                  <div className="tab-inactive">
                    {isFr ? '03. Project Brief' : '03. Project Brief'}
                  </div>
                  <div className="tab-inactive">
                    {isFr ? '05. Règlement' : '05. Settlement'}
                  </div>
                </div>
              </div>

              {/* 03. BADGES OFFICIELS BLEUS */}
              <div className="card">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#64748B] pb-2 border-b border-[#E2E8F0] mb-4">
                  03 — Badges Officiels (.badge-blue)
                </div>
                <div className="flex flex-wrap gap-2.5 items-center">
                  <span className="badge-blue">01. Découverte</span>
                  <span className="badge-blue">WP1 — IDENTIFICATION</span>
                  <span className="badge-blue">SHA-256 SCELLÉ</span>
                  <span className="badge-blue">PROTOCOL CERTIFIED</span>
                  <span className="badge-blue">195 PAYS</span>
                </div>
              </div>

              {/* 04. BADGES SUCCÈS & PUCES CLAIRES (SANS TEXTURE WAX) */}
              <div className="card">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#64748B] pb-2 border-b border-[#E2E8F0] mb-4">
                  04 — Badges Succès Verts & Puces Claires (Conservés Sans Texture)
                </div>
                <div className="flex flex-wrap gap-2.5 items-center">
                  <span className="badge-success">
                    <ShieldCheck className="w-3 h-3" />
                    <span>0.00% Zero-Fee</span>
                  </span>
                  <span className="badge-success">
                    <span>Validé Swan IBAN</span>
                  </span>
                  <span className="chip-light">
                    <span>Phase 02 : 7 Idées</span>
                  </span>
                  <span className="chip-light">
                    <span>91 Métiers ICC</span>
                  </span>
                  <span className="chip-light">
                    <span>1 008 Entreprises</span>
                  </span>
                </div>
              </div>

              {/* 05. PANNEAU BLEU DE SECTION */}
              <div className="panel-blue shadow-md">
                <div className="flex items-center space-x-2 text-white/90 text-xs uppercase font-mono font-bold tracking-widest mb-1">
                  <OfficialCertificationBadge size="xs" />
                  <span>En-tête de Section Certifiée</span>
                </div>
                <h2 className="font-display text-2xl font-black text-white tracking-tight uppercase">
                  Protocole Économique Sans Frais
                </h2>
                <p className="text-white/90 text-xs sm:text-sm font-sans mt-2 max-w-2xl leading-relaxed">
                  Ce conteneur (.panel-blue ou bg-[#2563EB]) applique le moteur de texture Wax en conservant son fond bleu royal #2563EB avec les anneaux dorés #FDE047 en arrière-plan et un contraste typographique certifié AA.
                </p>
              </div>

              {/* 06. TABLEAU AVEC EN-TÊTE ACTIF */}
              <div className="card">
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#64748B] pb-2 border-b border-[#E2E8F0] mb-4">
                  06 — En-tête de Tableau Actif (.th-active)
                </div>
                <div className="overflow-x-auto border border-[#E2E8F0]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E2E8F0]">
                        <th className="th-active">Transaction ID</th>
                        <th className="px-4 py-2.5 bg-[#F8FAFC] text-[#64748B] font-mono font-bold uppercase text-[10px] tracking-wider">Montant Brut</th>
                        <th className="px-4 py-2.5 bg-[#F8FAFC] text-[#64748B] font-mono font-bold uppercase text-[10px] tracking-wider">Frais Réseau</th>
                        <th className="px-4 py-2.5 bg-[#F8FAFC] text-[#64748B] font-mono font-bold uppercase text-[10px] tracking-wider">Net Reçu</th>
                        <th className="px-4 py-2.5 bg-[#F8FAFC] text-[#64748B] font-mono font-bold uppercase text-[10px] tracking-wider">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      <tr className="bg-white hover:bg-[#F8FAFC]">
                        <td className="px-4 py-2.5 font-mono text-[#0F172A] font-bold">TX-2026-0922-8841</td>
                        <td className="px-4 py-2.5 font-mono text-[#0F172A] font-bold">25,000.00 $</td>
                        <td className="px-4 py-2.5 font-mono text-emerald-600 font-bold">0.00 $ (0.00%)</td>
                        <td className="px-4 py-2.5 font-mono text-[#2563EB] font-black">25,000.00 $</td>
                        <td className="px-4 py-2.5">
                          <span className="badge-success">EXÉCUTÉ</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: EXPORTABLE CSS CODE */}
          {activeTab === 'css' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider">
                  Feuille de Style Complète (certified-design-system.css)
                </span>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#2563EB] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copié !' : 'Copier'}</span>
                </button>
              </div>

              <pre className="p-4 bg-[#0F172A] text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed border border-[#334155] max-h-[550px]">
                <code>{rawCssCode}</code>
              </pre>
            </div>
          )}

          {/* TAB 3: PALETTE DE COULEURS ET TOKENS */}
          {activeTab === 'palette' && (
            <div className="space-y-4">
              <div className="text-xs text-[#64748B] mb-2">
                Tokens CSS officiels de la charte graphique CERTIFIED :
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  { name: 'Bleu Roi Certifié (Primaire)', hex: '#2563EB', role: 'Boutons prioritaires, onglets actifs, badges officiels', textDark: false },
                  { name: 'Bleu Foncé Hover / Focus', hex: '#1D4ED8', role: 'Survols, contours actifs', textDark: false },
                  { name: 'Doré Texture Wax (Motif)', hex: '#FDE047', role: 'Anneaux géométriques accompagnant le bleu roi', textDark: true },
                  { name: 'Bleu Ciel Teinté', hex: '#EFF6FF', role: 'Puces douces secondaires (sans texture)', textDark: true },
                  { name: 'Fond Principal (Light)', hex: '#F8FAFC', role: 'Arrière-plan global de l\'application', textDark: true },
                  { name: 'Surface Cartes', hex: '#FFFFFF', role: 'Surfaces de premier plan & formulaires', textDark: true },
                  { name: 'Vert Succès / Règlements', hex: '#059669', role: '0.00% Zero-Fee, statuts validés', textDark: false },
                  { name: 'Fond Vert Doux', hex: '#ECFDF5', role: 'Arrière-plan badges validés', textDark: true },
                  { name: 'Texte Titres (Contraste élevé)', hex: '#0F172A', role: 'Titres majeurs, marques, en-têtes', textDark: false },
                  { name: 'Texte Courant', hex: '#334155', role: 'Descriptions, corps de texte général', textDark: false },
                  { name: 'Texte Secondaire', hex: '#64748B', role: 'Métadonnées, devises, horodatages', textDark: false },
                  { name: 'Bordures & Séparateurs', hex: '#E2E8F0', role: 'Lignes architecturales et contours nets', textDark: true },
                ].map(item => (
                  <div key={item.hex} className="p-3 bg-white border border-[#CBD5E1] space-y-2">
                    <div
                      className="h-14 border border-black/10 flex items-end p-2 font-mono font-bold text-xs"
                      style={{ backgroundColor: item.hex, color: item.textDark ? '#0F172A' : '#FFFFFF' }}
                    >
                      {item.hex}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-[#0F172A]">{item.name}</div>
                      <div className="text-[10px] text-[#64748B] mt-0.5 leading-snug">{item.role}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* RÈGLES TYPOGRAPHIQUES */}
              <div className="card mt-4">
                <h4 className="font-display font-black text-sm uppercase text-[#0F172A] mb-3 flex items-center space-x-2">
                  <Type className="w-4 h-4 text-[#2563EB]" />
                  <span>Règles Typographiques & Géométriques</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="font-mono font-bold text-[#2563EB] uppercase text-[10px]">Titres & Marques</div>
                    <div className="font-display font-black text-base text-[#0F172A] mt-1">Plus Jakarta Sans / Space Grotesk</div>
                    <p className="text-[11px] text-[#64748B] mt-1">Graisse 800/900 black, uppercase, tracking-tight / tracking-tighter.</p>
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="font-mono font-bold text-[#2563EB] uppercase text-[10px]">Données & Protocoles</div>
                    <div className="font-mono font-black text-base text-[#0F172A] mt-1">JetBrains Mono</div>
                    <p className="text-[11px] text-[#64748B] mt-1">Graisses 400, 700 et 800. Montants financiers, codes phases, SHA-256.</p>
                  </div>

                  <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0]">
                    <div className="font-mono font-bold text-[#2563EB] uppercase text-[10px]">Architecture Géométrique</div>
                    <div className="font-mono font-black text-base text-[#0F172A] mt-1">border-radius: 0px</div>
                    <p className="text-[11px] text-[#64748B] mt-1">Angles droits nets, sans arrondis excessifs. Style registre institutionnel.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* MODAL FOOTER */}
        <div className="px-5 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between text-xs">
          <div className="text-[11px] text-[#64748B] flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{isFr ? "Charte Graphique Officielle CERTIFIED — Conforme & Appliquée" : "CERTIFIED Official Graphic Charter — Compliant & Applied"}</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-bold text-xs uppercase tracking-wider border border-[#CBD5E1] cursor-pointer"
          >
            {isFr ? 'Fermer' : 'Close'}
          </button>
        </div>

      </div>
    </div>
  );
};
