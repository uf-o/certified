import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { OfficialCertificationBadge } from './OfficialCertificationBadge.js';
import { sanitizeEmailForDisplay } from '../utils/sanitizeEmail.js';
import { LanguageSelector } from './LanguageSelector.js';
import { CurrencySelector } from './CurrencySelector.js';
import { generateUserManualPdf } from '../utils/generateUserManualPdf.js';
import { PWAInstallButton } from './PWAInstallButton.js';
import { NotificationCenter } from './notifications/NotificationCenter.js';
import { BEYOND_CATEGORIES } from '../data/beyond2126Catalog.js';
import {
  ShieldCheck,
  CreditCard,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Zap,
  Gift,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  Twitter,
  Instagram,
  FileDown,
  BookOpen,
  Boxes,
  Box,
  LogOut,
  Link2,
  Send,
  Layers,
  Lock,
  ListOrdered,
  QrCode,
  FileText,
  Wallet,
  Briefcase,
  Search,
  SlidersHorizontal,
  FolderPlus,
  CheckSquare,
  Building2,
  Palette,
  Compass,
  HardDrive,
  Users,
  FolderGit2,
  Globe2,
  Music2
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    module,
    setModule,
    marketPhase,
    setMarketPhase,
    marketView,
    setMarketView,
    selectedCompany,
    selectedOpportunity,
    projectBrief,
    payTab,
    setPayTab,
    tutorialStep,
    setTutorialStep,
    language,
    t,
    currentUser,
    balances,
    displayCurrency,
    formatMoney,
    formatCurrencyAmount,
    getTotalPortfolioInCurrency,
    setShowDataModal,
    setShowGoogleAuthModal,
    openTutorial,
    setShowTutorialModal,
    logout,
    lockApp,
    setViewMode
  } = useApp() as any;

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isStepsExpanded, setIsStepsExpanded] = useState(false);
  const isFr = language === 'fr';

  // Balances summary
  const ctrBalance = currentUser
    ? (balances.find((b: any) => b.currency_code === 'CTR')?.available_balance?.toLocaleString('fr-FR') || '150,000')
    : '150,000';
  const usdBalance = currentUser
    ? (balances.find((b: any) => b.currency_code === 'USD')?.available_balance?.toFixed(2) || '45,000.00')
    : '45,000.00';

  // Total portfolio converted
  const portfolio = getTotalPortfolioInCurrency ? getTotalPortfolioInCurrency(displayCurrency) : { formatted: '$45,000.00' };

  // 1. MARKET WORKFLOW STEPS (Discovery to Settlement)
  const marketSteps = [
    {
      num: 0,
      code: '00',
      label: isFr ? 'Guide & Tutoriel' : 'Guide & Tutorial',
      fullLabel: isFr ? '00. Guide & Démarrage' : '00. How to Use',
      desc: isFr ? 'Méthodologie du protocole certifié, tutoriel pas à pas' : 'Quick start guide & certified protocol overview',
      unlocked: true,
      icon: BookOpen
    },
    {
      num: 1,
      code: '01',
      label: isFr ? 'Découverte' : 'Discovery',
      fullLabel: isFr ? '01. Découverte Entreprises' : '01. Discovery',
      desc: isFr ? '195 Pays & 91 Métiers des Industries Créatives & Culturelles' : '195 Countries & 91 Skills in Creative Industries',
      unlocked: true,
      icon: Search
    },
    {
      num: 2,
      code: '02',
      label: isFr ? 'Idées' : 'Ideas',
      fullLabel: isFr ? '02. Idées (7 Concepts)' : '02. Ideas (7 Concepts)',
      desc: isFr ? 'Génération de 7 concepts innovants adaptés à l\'entreprise' : '7 innovative concepts tailored to client needs',
      unlocked: !!selectedCompany,
      icon: Sparkles
    },
    {
      num: 3,
      code: '03',
      label: isFr ? 'Brief' : 'Project Brief',
      fullLabel: isFr ? '03. Brief de Projet' : '03. Project Brief',
      desc: isFr ? 'Cahier des charges structuré, livrables chiffrés et validation' : 'Structured specifications, deliverables and client terms',
      unlocked: !!selectedOpportunity,
      icon: FileText
    },
    {
      num: 4,
      code: '04',
      label: isFr ? 'Post X' : 'Post Studio',
      fullLabel: isFr ? '04. Post Studio X' : '04. Post Studio X',
      desc: isFr ? 'Validation du rendu créatif & vitrine de partage réseaux sociaux' : 'Creative render validation & social showcase',
      unlocked: !!projectBrief,
      icon: Twitter
    },
    {
      num: 5,
      code: '05',
      label: isFr ? 'Règlement' : 'Settlement',
      fullLabel: isFr ? '05. Règlement 0% Frais' : '05. Settlement (0% Fee)',
      desc: isFr ? 'Règlement P2P 0% frais, virement instantané dans le Pay Hub et facture scellée' : 'Zero-fee P2P settlement, instant Pay Hub transfer and sealed invoice',
      unlocked: !!projectBrief,
      icon: ShieldCheck
    }
  ];

  // 2. PAY HUB SUB-TABS (9 requested financial services)
  const payHubTabs = [
    {
      id: 'swap',
      num: 1,
      code: 'P-01',
      label: isFr ? 'Instant Conversion' : 'Instant Conversion',
      fullLabel: isFr ? '1. Instant Conversion (0% FX)' : '1. Instant Conversion (0% FX)',
      desc: isFr ? 'Conversion multidevises instantanée aux taux officiels ($ USD, EUR, FCFA, CTR)' : 'Instant multi-currency conversion with official forex rates',
      icon: Zap,
      badge: '0% FX'
    },
    {
      id: 'payment_link',
      num: 2,
      code: 'P-02',
      label: isFr ? 'Payment Link' : 'Payment Link',
      fullLabel: isFr ? '2. Payment Link' : '2. Payment Link',
      desc: isFr ? 'Génération de lien de paiement et réclamation directe instantanée' : 'Generate payment claim links with single-click settlement',
      icon: Link2,
      badge: 'LINK'
    },
    {
      id: 'budget',
      num: 3,
      code: 'P-03',
      label: isFr ? 'Budget' : 'Budget',
      fullLabel: isFr ? '3. Budget projet & liens de paiement' : '3. Project budget & payment links',
      desc: isFr ? 'Gérer le budget d’un projet et envoyer des liens de paiement aux prestataires' : 'Manage a project budget and send payment links to providers',
      icon: Link2,
      badge: 'BUDGET'
    },
    {
      id: 'network',
      num: 4,
      code: 'P-04',
      label: isFr ? 'Réseau pro' : 'Pro Network',
      fullLabel: isFr ? '4. Réseau professionnel & Chat' : '4. Professional Network & Chat',
      desc: isFr ? 'Découvrir des professionnels, les ajouter comme professionnels liés et discuter' : 'Discover professionals, add professional links and chat',
      icon: Users,
      badge: 'SOCIAL'
    },
    {
      id: 'referral',
      num: 5,
      code: 'P-05',
      label: isFr ? 'Parrainage & Missions' : 'Referrals & Rewards',
      fullLabel: isFr ? '5. Parrainage (Missions 24h)' : '3. Referrals (24h Missions)',
      desc: isFr ? 'Missions quotidiennes de parrainage récompensées, primes cash et dividendes' : 'Daily rewarded referral missions, cash bonuses per friend and dividends',
      icon: Gift,
      badge: '24H'
    },
    {
      id: 'transfer',
      num: 6,
      code: 'P-06',
      label: isFr ? 'P2P Transfer' : 'P2P Transfer',
      fullLabel: isFr ? '6. P2P Transfer' : '4. P2P Transfer',
      desc: isFr ? 'Virement instantané entre comptes certifiés par code identifiant' : 'Instant fee-free peer-to-peer transfers by Certified ID',
      icon: Send,
      badge: '0%'
    },
    {
      id: 'receive',
      num: 7,
      code: 'P-07',
      label: isFr ? 'Receive & ID' : 'Receive & ID',
      fullLabel: isFr ? '7. Receive & ID' : '5. Receive & ID',
      desc: isFr ? 'Votre Code Certifié officiel, coordonnées bancaires et QR Code de réception' : 'Your unique Certified ID, receiving QR Code & payment details',
      icon: QrCode,
      badge: 'QR'
    },
    {
      id: 'history',
      num: 8,
      code: 'P-08',
      label: isFr ? 'Ledger & Receipts' : 'Ledger & Receipts',
      fullLabel: isFr ? '8. Ledger & Receipts' : '6. Ledger & Receipts',
      desc: isFr ? 'Grand livre comptable immuable, reçu cryptographique scellé par SHA-256' : 'Immutable audit ledger, cryptographic receipts with SHA-256 seal',
      icon: FileText,
      badge: 'ACID'
    },
    {
      id: 'profile',
      num: 9,
      code: 'P-09',
      label: isFr ? 'Multi-Currency Vault' : 'Multi-Currency Vault',
      fullLabel: isFr ? '9. Multi-Currency Vault' : '7. Multi-Currency Vault',
      desc: isFr ? 'Coffre-fort multidevises sécurisé ($ USD, EUR, GBP, FCFA, Points CTR)' : 'Multi-currency treasury holding USD, EUR, FCFA, GBP & CTR',
      icon: Wallet,
      badge: 'VAULT'
    }
  ];

  // 3. TUTORIAL WORKFLOW STEPS (12 requested tutorial steps)
  const tutorialSteps = [
    { id: 1, code: 'T-01', label: 'Google Auth', desc: isFr ? 'Authentification Google & Profil Sécurisé' : 'Google Authentication & Secure Profile' },
    { id: 2, code: 'T-02', label: 'Market View', desc: isFr ? 'Vue Générale du Marché & 91 Métiers' : 'Market Overview & 91 Creative Skills' },
    { id: 3, code: 'T-03', label: 'Load 1000 Rows', desc: isFr ? 'Chargement de la Base Complète des Entreprises' : 'Complete 1,000-Company Catalog Load' },
    { id: 4, code: 'T-04', label: 'Select Sector', desc: isFr ? 'Sélection du Secteur d\'Activité' : 'Creative Industry Sector Selection' },
    { id: 5, code: 'T-05', label: 'Choose Companies', desc: isFr ? 'Choix de l\'Entreprise Cible parmi 195 Pays' : 'Target Enterprise Selection across 195 Nations' },
    { id: 6, code: 'T-06', label: 'Select Skill', desc: isFr ? 'Sélection du Métier & Compétence Créative' : 'Discipline & Creative Skill Designation' },
    { id: 7, code: 'T-07', label: 'Load the 7 Concepts', desc: isFr ? 'Génération IA des 7 Concepts Stratégiques' : 'AI Generation of the 7 Strategic Concepts' },
    { id: 8, code: 'T-08', label: 'Choose a Concept', desc: isFr ? 'Sélection du Concept Créatif Idéal' : 'Optimal Creative Concept Selection' },
    { id: 9, code: 'T-09', label: 'Confirm Brief', desc: isFr ? 'Établissement du Cahier des Charges & Devis' : 'Structured Scope of Work & Pricing Brief' },
    { id: 10, code: 'T-10', label: 'Validate Recap', desc: isFr ? 'Validation du Récapitulatif du Projet' : 'Project Summary & Deliverable Validation' },
    { id: 11, code: 'T-11', label: 'Claim Payment', desc: isFr ? 'Règlement P2P 0% Frais & Virement Immédiat' : 'Zero-Fee P2P Settlement & Direct Credit' },
    { id: 12, code: 'T-12', label: 'Verify Invoice', desc: isFr ? 'Facture Certifiée Conforme & IBAN Swan' : 'Sealed Invoice Verification & Swan IBAN' }
  ];

  // Dynamic progress calculation based on active module and step
  const getProgressPercent = () => {
    if (module === 'market' && marketView === 'workflow') {
      switch (marketPhase) {
        case 0: return 16;
        case 1: return 32;
        case 2: return 50;
        case 3: return 68;
        case 4: return 84;
        case 5: return 100;
        default: return 32;
      }
    }
    if (module === 'pay') {
      const idx = payHubTabs.findIndex(t => t.id === payTab);
      return idx >= 0 ? Math.round(((idx + 1) / payHubTabs.length) * 100) : 50;
    }
    if (module === 'market' && marketView === 'teams') return 100;
    if (module === 'market' && marketView === 'deliverables') return 100;
    if (module === 'market' && marketView === 'mediatheque') return 100;
    if (module === 'market' && marketView === 'audiotheque') return 100;
    if (module === 'market' && marketView === 'mondotheque') return 100;
    if (module === 'market' && marketView === 'charatheque') return 100;
    if (module === 'tutorial') return 100;
    return 50;
  };

  // Label for the active step displayed in the retractable button
  const getActiveAccordionSummary = () => {
    if (module === 'market') {
      if (marketView === 'teams') {
        return {
          prefix: isFr ? 'Job / Équipes :' : 'Job / Teams:',
          badge: isFr ? 'ÉQUIPES & PROJETS (MAX 3)' : 'TEAMS & PROJECTS (MAX 3)',
          count: 'TEAMS'
        };
      }
      if (marketView === 'deliverables') {
        return {
          prefix: isFr ? 'Job / Livrables :' : 'Job / Deliverables:',
          badge: isFr ? 'COFFRE LIVRABLES (1 GO)' : 'DELIVERABLES VAULT (1 GB)',
          count: 'VAULT'
        };
      }
      if (marketView === 'mediatheque') {
        return {
          prefix: isFr ? 'Job / Médiathèque :' : 'Job / Media Library:',
          badge: '4 CATÉGORIES • 71 SOUS-CATÉGORIES',
          count: '71'
        };
      }
      if (marketView === 'audiotheque') {
        return {
          prefix: isFr ? 'Job / Audiothèque :' : 'Job / Audio Library:',
          badge: 'MODULAR MUSIC COMPOSITION',
          count: 'AUDIO'
        };
      }
      if (marketView === 'mondotheque') {
        return {
          prefix: isFr ? 'Job / Mondothèque :' : 'Job / Worldbuilder:',
          badge: '4 RACINES • BEYOND 2126',
          count: 'WORLDS'
        };
      }
      if (marketView === 'charatheque') {
        return {
          prefix: isFr ? 'Job / Charathèque :' : 'Job / Character Engine:',
          badge: '4 RACINES • 3D CHARACTERS',
          count: 'CHARA'
        };
      }
      const active = marketSteps.find(s => s.num === marketPhase) || marketSteps[1];
      return {
        prefix: isFr ? 'Job :' : 'Job:',
        badge: `${active.code} ${active.label}`,
        count: `${getProgressPercent()}%`
      };
    }
    if (module === 'pay') {
      const active = payHubTabs.find(t => t.id === payTab) || payHubTabs[0];
      return {
        prefix: isFr ? 'Pay Hub :' : 'Pay Hub:',
        badge: `${active.code} ${active.label}`,
        count: `${getProgressPercent()}%`
      };
    }
    if (module === 'tutorial') return { prefix: isFr ? 'Learn :' : 'Learn:', badge: 'GUIDE & 01-12', count: '12' };
    return { prefix: 'Menu :', badge: 'Navigation', count: '' };
  };

  const currentAccordionSummary = getActiveAccordionSummary();

  return (
    <header id="certified-master-header" className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0] shadow-xs font-mono">
      {/* TIER 1: PRIMARY BRAND & ESSENTIAL CONTROLS (Responsive & Mobile-Adaptive) */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-6 h-13 sm:h-14 flex items-center justify-between gap-2">
        {/* BRAND LOGO & TITLE */}
        <div
          id="nav-brand-logo"
          onClick={() => {
            setModule('market');
            if (marketPhase === 0) setMarketPhase(1);
          }}
          className="flex items-center space-x-1.5 sm:space-x-2.5 cursor-pointer group shrink-0 min-w-0 select-none py-1"
          title={isFr ? "Accueil Certified - Marché Créatif & Règlement" : "Certified Home - Creative Market & Settlement"}
        >
          {/* Official Blue Cockade Badge */}
          <div className="shrink-0 transition-transform group-hover:scale-105">
            <OfficialCertificationBadge size="sm" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center space-x-1 sm:space-x-1.5">
              <span className="font-display font-black text-base sm:text-xl md:text-2xl tracking-tighter text-[#0F172A] uppercase leading-none">
                CERTIFIED
              </span>
              <span className="hidden sm:inline-block px-1 py-0.2 bg-[#2563EB] text-white font-mono text-[7px] sm:text-[8px] font-black tracking-widest uppercase shrink-0">
                OFFICIAL
              </span>
            </div>
            <p className="hidden md:block text-[8px] sm:text-[9px] font-mono text-[#64748B] tracking-wider uppercase truncate max-w-[130px] sm:max-w-[200px] md:max-w-none mt-0.5">
              {isFr ? "Marché Créatif & Règlement" : "Creative Market & Settlement"}
            </p>
          </div>
        </div>

        {/* PRIMARY ACTION CONTROLS: PWA INSTALL, GOOGLE AUTH, PROFILE INFO, CURRENCY & LANGUAGE */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
          {/* PWA INSTALL BUTTON (Eye-catching yellow highlight to the left of Google Auth) */}
          <PWAInstallButton />

          {/* GOOGLE AUTH BUTTON (Official Google Login / Connected Profile Info) */}
          <button
            id="nav-tab-google-auth"
            onClick={() => setShowGoogleAuthModal(true)}
            className="flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-2.5 py-1 bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-all font-mono font-black text-[10px] sm:text-xs uppercase tracking-wider shadow-2xs cursor-pointer shrink-0"
            title={currentUser ? (isFr ? "Mon Profil & Informations de Compte" : "My Profile & Account Info") : (isFr ? "Se Connecter via Google ou Email" : "Sign In with Google or Email")}
          >
            {/* Google 4-Color SVG Icon */}
            <div className="w-3.5 h-3.5 bg-white flex items-center justify-center p-0.5 shrink-0 rounded-2xs">
              <svg className="w-2.5 h-2.5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            </div>
            <span className="whitespace-nowrap">
              {currentUser
                ? (currentUser.display_name?.split(' ')[0] || currentUser.username || 'Profil')
                : 'Google Auth'}
            </span>
            {currentUser && (
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0 animate-pulse" title="Session active" />
            )}
          </button>

          {/* CURRENCY SELECTOR (Default $ USD) & LANGUAGE */}
          <div className="hidden sm:flex items-center space-x-1 shrink-0">
            <CurrencySelector />
            <LanguageSelector />
          </div>

          {/* SECURITY GATE LOCK BUTTON */}
          <button
            id="btn-nav-lock-security"
            onClick={lockApp}
            className="flex items-center space-x-1.5 bg-white hover:bg-slate-100 text-[#0F172A] border border-[#CBD5E1] hover:border-[#2563EB] px-2 py-1 text-[11px] font-mono font-bold transition-all cursor-pointer"
            title={isFr ? "Verrouiller l'accès de l'application (Nécessite le mot de passe maître)" : "Lock application (Requires master security password)"}
          >
            <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="hidden xl:inline text-[10px] uppercase tracking-wider">{isFr ? 'Verrouiller' : 'Lock'}</span>
          </button>

          {/* NOTIFICATION CENTER (PUSH & 24H REFERRAL ALERTS) */}
          <NotificationCenter />

          {/* USER PROFILE DROPDOWN MENU */}
          <div className="relative shrink-0">
            <button
              id="btn-nav-profile-menu"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-1 bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] p-1 transition-colors cursor-pointer"
              title="Informations du profil & paramètres"
            >
              <div className={`w-6 h-6 ${currentUser ? 'bg-[#2563EB]' : 'bg-slate-500'} text-white flex items-center justify-center font-display font-black text-[11px] uppercase`}>
                {currentUser ? (currentUser.display_name || currentUser.username || 'U').charAt(0).toUpperCase() : '?'}
              </div>
              <ChevronDown className="w-3 h-3 text-[#64748B]" />
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E2E8F0] shadow-xl p-4 z-50 font-mono text-xs animate-in fade-in zoom-in-95 duration-100">
                {currentUser ? (
                  <div className="border-b border-[#E2E8F0] pb-3 mb-3">
                    <div className="flex items-center space-x-2 text-[10px] text-[#2563EB] font-black uppercase tracking-wider mb-1">
                      <OfficialCertificationBadge size="xs" />
                      <span>{t('certified_account', 'Compte Certifié')}</span>
                    </div>
                    <div className="font-bold text-sm text-[#0F172A] truncate">
                      {currentUser.display_name || currentUser.username}
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {sanitizeEmailForDisplay(currentUser.email)}
                    </div>
                    <div className="mt-2 inline-block px-2 py-0.5 bg-[#EFF6FF] text-[#2563EB] border border-[#2563EB]/30 font-black text-[9px] uppercase tracking-widest">
                      ID : {currentUser.code || 'CR-8842'}
                    </div>
                  </div>
                ) : (
                  <div className="border-b border-[#E2E8F0] pb-3 mb-3">
                    <div className="flex items-center space-x-1.5 text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">
                      <span className="w-2 h-2 rounded-full bg-slate-400" />
                      <span>{isFr ? "Non Connecté" : "Logged Out"}</span>
                    </div>
                    <div className="font-bold text-sm text-[#0F172A]">
                      {isFr ? "Visiteur Invité" : "Guest User"}
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-1 leading-snug">
                      {isFr ? "Connectez-vous pour isoler vos soldes et accéder aux virements 0% Swan." : "Sign in to access your isolated wallet & Swan IBAN."}
                    </p>
                  </div>
                )}

                {/* Portfolio Summary */}
                <div className="space-y-1.5 mb-3">
                  <div className="text-[10px] text-[#64748B] uppercase font-bold flex items-center justify-between">
                    <span>{isFr ? `Avoirs Totaux (${displayCurrency})` : `Total Assets (${displayCurrency})`}</span>
                    <span className="text-[#2563EB] font-black">{portfolio.formatted}</span>
                  </div>
                  <div className="bg-[#F8FAFC] p-2 border border-[#E2E8F0] space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Points CTR :</span>
                      <span className="font-black text-[#2563EB]">{ctrBalance} CTR</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">US Dollar :</span>
                      <span className="font-black text-[#0F172A]">${usdBalance}</span>
                    </div>
                  </div>
                </div>

                {/* Mobile Selector Fallback */}
                <div className="sm:hidden flex items-center justify-between border-t border-[#E2E8F0] pt-2 mb-3">
                  <CurrencySelector />
                  <LanguageSelector />
                </div>

                {/* Action Buttons */}
                <div className="space-y-1.5 border-t border-[#E2E8F0] pt-2">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowGoogleAuthModal(true);
                    }}
                    className="w-full py-1.5 px-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-center font-bold text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center space-x-1.5"
                  >
                    <UserCheck className="w-3 h-3" />
                    <span>{currentUser ? (isFr ? 'Voir Mon Profil & Soldes' : 'View Profile & Balances') : (isFr ? 'Connexion / Inscription' : 'Sign In / Sign Up')}</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setModule('pay');
                      setPayTab('referral');
                    }}
                    className="w-full py-1.5 px-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-[#0F172A] font-black text-[11px] uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-2xs border border-amber-600 cursor-pointer"
                  >
                    <Gift className="w-3 h-3 text-[#0F172A]" />
                    <span>{isFr ? "Missions Parrainage (+425 CTR)" : "Referral Missions (+425 CTR)"}</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowDataModal(true);
                    }}
                    className="w-full py-1.5 px-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-bold text-[11px] uppercase tracking-wider flex items-center justify-center space-x-1.5 border border-[#CBD5E1] cursor-pointer"
                  >
                    <FolderGit2 className="w-3 h-3 text-[#2563EB]" />
                    <span>{isFr ? "Audit Projets & Dépenses (Admin)" : "Projects & Budget Audit"}</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowDataModal(true);
                    }}
                    className="w-full py-1.5 px-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-bold text-[11px] uppercase tracking-wider flex items-center justify-center space-x-1.5 border border-[#CBD5E1] cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-[#2563EB]" />
                    <span>{isFr ? "Générateur 100 Lignes" : "100-Row Generator"}</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      generateUserManualPdf('en');
                    }}
                    className="w-full py-1.5 px-2 bg-white hover:bg-[#F8FAFC] text-[#2563EB] font-bold text-[11px] uppercase tracking-wider flex items-center justify-center space-x-1.5 border border-[#2563EB]/40 cursor-pointer"
                  >
                    <FileDown className="w-3 h-3" />
                    <span>Manuel PDF (EN)</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      lockApp();
                    }}
                    className="w-full py-1.5 px-2 bg-[#0F172A] hover:bg-black text-white font-bold text-[11px] uppercase tracking-wider flex items-center justify-center space-x-1.5 border border-[#0F172A] cursor-pointer"
                    title={isFr ? "Verrouiller l'accès de l'application" : "Lock application security gate"}
                  >
                    <Lock className="w-3 h-3 text-[#2563EB]" />
                    <span>{isFr ? 'Verrouiller l’Accès' : 'Lock Security Gate'}</span>
                  </button>

                  {currentUser && (
                    <button
                      onClick={async () => {
                        setShowProfileMenu(false);
                        if (logout) await logout();
                      }}
                      className="w-full py-1.5 px-2 bg-[#F1F5F9] hover:bg-red-50 hover:text-red-600 text-[#64748B] border border-[#CBD5E1] text-center font-bold text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center space-x-1.5"
                    >
                      <LogOut className="w-3 h-3" />
                      <span>{t('logout', 'Déconnexion')}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TIER 2: RETRACTABLE VERTICAL MENU CONTROLLER (No right buttons; strictly unrolls the active module list) */}
      <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] relative">
        {/* Dynamic 2px Progress Bar */}
        <div className="w-full bg-[#E2E8F0] h-[2px] relative overflow-hidden" title={`Progression : ${getProgressPercent()}%`}>
          <div
            className="h-full bg-[#2563EB] transition-all duration-300 ease-out"
            style={{ width: `${getProgressPercent()}%` }}
          />
        </div>

        {/* Control Bar containing Accordion Trigger and Desktop Module Navigation Buttons */}
        <div className="max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-6 py-1.5 flex items-center justify-between gap-2">
          {/* THE RETRACTABLE MENU UNROLL BUTTON + DIRECT DESKTOP NAVIGATION BUTTONS */}
          <div className="flex items-center space-x-2 sm:space-x-2.5 flex-wrap gap-y-1">
            <button
              id="btn-toggle-steps-accordion"
              onClick={() => setIsStepsExpanded(!isStepsExpanded)}
              className={`flex items-center space-x-1.5 sm:space-x-2 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                isStepsExpanded
                  ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                  : 'bg-white hover:bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1] hover:border-[#2563EB]'
              }`}
              title={isStepsExpanded ? (isFr ? "Rétracter la liste verticale" : "Collapse vertical menu") : (isFr ? "Dérouler la liste verticale" : "Unroll vertical menu")}
            >
              <ListOrdered className={`w-3.5 h-3.5 shrink-0 ${isStepsExpanded ? 'text-white' : 'text-[#2563EB]'}`} />
              <span className="font-black text-[11px] sm:text-xs">
                {currentAccordionSummary.prefix}
              </span>
              <span className={`px-1.5 py-0.5 text-[10px] font-mono font-black ${
                isStepsExpanded ? 'bg-white text-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB]'
              }`}>
                {currentAccordionSummary.badge}
              </span>
              <span className="text-[10px] font-mono text-[#64748B]">
                ({currentAccordionSummary.count})
              </span>
              {isStepsExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-white shrink-0 ml-1" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-[#64748B] shrink-0 ml-1" />
              )}
            </button>

            <button id="btn-desktop-nav-market" onClick={() => { setModule('market'); setMarketView('workflow'); setIsStepsExpanded(false); }} className={`hidden sm:flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider border ${module === 'market' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB]'}`}><Layers className="w-3.5 h-3.5" /><span>Market</span></button>
            <button id="btn-desktop-nav-pay-hub" onClick={() => { setModule('pay'); setIsStepsExpanded(false); }} className={`hidden sm:flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider border ${module === 'pay' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-emerald-500 hover:text-emerald-700'}`}><CreditCard className={`w-3.5 h-3.5 shrink-0 ${module === 'pay' ? 'text-white' : 'text-emerald-600'}`} /><span>Pay Hub</span></button>
            <button id="btn-desktop-nav-tutorials" onClick={() => { setModule('tutorial'); setIsStepsExpanded(false); }} className={`hidden sm:flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider border ${module === 'tutorial' ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#0F172A]'}`} title={isFr ? "Guide d'utilisation et explications de toutes les fonctionnalités" : "Learn: App features & tutorials"}><BookOpen className="w-3.5 h-3.5" /><span>Learn</span></button>
            <button id="btn-desktop-nav-landing-hub" onClick={() => { if (setViewMode) setViewMode('landing'); setIsStepsExpanded(false); }} className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider border bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] border-[#BFDBFE] transition-colors" title={isFr ? "Consulter la présentation du Hub et des partenaires" : "View Ecosystem Presentation & Partners"}><Compass className="w-3.5 h-3.5 text-[#2563EB]" /><span>{isFr ? "Hub Écosystème" : "Ecosystem Hub"}</span></button>
            {/* The three buttons above are the only primary module navigation. Market sub-tabs live inside Market. */}

            <span className="text-[10px] font-mono text-[#64748B] hidden lg:inline">
              {isStepsExpanded
                ? (isFr ? "← Cliquez pour refermer" : "← Click to collapse")
                : (isFr ? "← Cliquez pour dérouler les étapes verticalement" : "← Click to unroll vertical step navigation")}
            </span>
          </div>

          {/* Module Switcher Helper Tags (Subtle, non-intrusive) */}
          <div className="flex items-center space-x-1.5 text-[10px] font-mono text-[#64748B]">
            <span className="hidden sm:inline">{isFr ? "Module actif :" : "Active module:"}</span>
            <span className="px-1.5 py-0.5 bg-white border border-[#CBD5E1] text-[#2563EB] font-black uppercase text-[9px]">
              {module === 'market' ? (marketView === 'deliverables' ? (isFr ? 'JOB / COFFRE LIVRABLES' : 'JOB / DELIVERABLES VAULT') : marketView === 'mediatheque' ? 'JOB / MÉDIATHÈQUE' : 'JOB (00-05)') : module === 'pay' ? 'PAY HUB (1-9)' : 'LEARN (01-12)'}
            </span>
          </div>
        </div>

        {/* UNROLLED VERTICAL MENU PANEL (Switches content depending on active module: Market, Pay Hub, or Tutorial) */}
        {isStepsExpanded && (
          <div
            id="retractable-steps-vertical-panel"
            className="bg-white border-t border-[#CBD5E1] shadow-2xl relative z-40 animate-in slide-in-from-top-2 duration-150 border-b-2 border-[#2563EB]"
          >
            <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4">
              {/* Header Bar with Module Title & Close Button */}
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-[#EFF6FF] border border-[#2563EB] flex items-center justify-center shrink-0">
                    <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                  <div>
                    <h3 className="font-mono font-black text-xs sm:text-sm uppercase tracking-wider text-[#0F172A]">
                      {module === 'market'
                        ? (marketView === 'deliverables' ? (isFr ? "Coffre des Livrables de Travail (Upload & Téléchargement jusqu'à 1 Go)" : "Work Deliverables Vault (Upload & Download up to 1 GB)") : marketView === 'mediatheque' ? (isFr ? "Médiathèque Market — Taxonomie universelle" : "Market Media Library — Universal Taxonomy") : (isFr ? "Étapes du Marché Créatif (Discovery → Settlement)" : "Market Workflow Steps (Discovery → Settlement)"))
                        : module === 'pay'
                        ? (isFr ? "Onglets Pay Hub & Services Financiers (1 → 9)" : "Pay Hub Services & Financial Tabs (1 → 9)")
                        : (isFr ? "Guide & Tutoriels Learn (1 → 12)" : "Learn Guide & Step-by-Step Tutorials (1 → 12)")}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] font-mono text-[#64748B]">
                      {isFr
                        ? "Sélectionnez une étape ou un onglet pour y accéder instantanément."
                        : "Click any item below to navigate directly."}
                    </p>
                  </div>
                </div>

                <button
                  id="btn-close-vertical-steps"
                  onClick={() => setIsStepsExpanded(false)}
                  className="flex items-center space-x-1 px-2.5 py-1 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] hover:text-[#0F172A] text-[10px] font-mono font-bold uppercase tracking-wider border border-[#CBD5E1] cursor-pointer"
                >
                  <span>{isFr ? 'Rétracter' : 'Collapse'}</span>
                  <ChevronUp className="w-3 h-3" />
                </button>
              </div>

              {module === 'market' && (
                <div className="mb-3 p-3 border border-[#2563EB] bg-[#EFF6FF] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono font-black uppercase tracking-widest text-[#2563EB]">JOB WORKSPACE SUB-TABS</div>
                    <div className="text-[11px] font-mono text-[#334155]">Étapes 01→05 • Coffre de Livrables • Équipes • Médiathèque • Audiothèque • Mondothèque • Charathèque</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => { setMarketView('workflow'); setIsStepsExpanded(false); }}
                      className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${marketView === 'workflow' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#2563EB]'}`}
                    >
                      <ListOrdered className="w-3 h-3" />
                      <span>Étapes Job</span>
                    </button>
                    <button
                      onClick={() => { setMarketView('deliverables'); setIsStepsExpanded(false); }}
                      className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${marketView === 'deliverables' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-[#2563EB] border-[#BFDBFE] hover:border-[#2563EB]'}`}
                    >
                      <HardDrive className="w-3 h-3 text-[#2563EB]" />
                      <span>Coffre Livrables</span>
                    </button>
                    <button
                      onClick={() => { setMarketView('teams'); setIsStepsExpanded(false); }}
                      className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${marketView === 'teams' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-[#2563EB] border-[#BFDBFE] hover:border-[#2563EB]'}`}
                    >
                      <Users className="w-3 h-3 text-[#2563EB]" />
                      <span>Équipes & Projets</span>
                    </button>
                    <button
                      onClick={() => { setMarketView('mediatheque'); setIsStepsExpanded(false); }}
                      className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${marketView === 'mediatheque' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#2563EB]'}`}
                    >
                      <Boxes className="w-3.5 h-3.5" />
                      <span>Médiathèque</span>
                    </button>
                    <button
                      onClick={() => { setMarketView('audiotheque'); setIsStepsExpanded(false); }}
                      className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${marketView === 'audiotheque' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#2563EB]'}`}
                    >
                      <Music2 className="w-3.5 h-3.5" />
                      <span>Audiothèque</span>
                    </button>
                    <button
                      onClick={() => { setMarketView('mondotheque'); setIsStepsExpanded(false); }}
                      className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${marketView === 'mondotheque' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE] hover:border-[#2563EB]'}`}
                    >
                      <Globe2 className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Mondothèque</span>
                    </button>
                    <button
                      onClick={() => { setMarketView('charatheque'); setIsStepsExpanded(false); }}
                      className={`px-3 py-1.5 text-[10px] font-mono font-black uppercase tracking-wider flex items-center gap-1.5 border cursor-pointer ${marketView === 'charatheque' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE] hover:border-[#2563EB]'}`}
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Charathèque</span>
                    </button>
                  </div>
                </div>
              )}

              {/* MODULE 1: MARKET WORKFLOW VERTICAL STEPS (00 TO 05) */}
              {module === 'market' && (
                <div className="flex flex-col space-y-2">
                  {marketSteps.map(step => {
                    const isCurrent = marketPhase === step.num;
                    const isPassed = marketPhase > step.num;
                    const isUnlocked = step.unlocked;
                    const StepIcon = step.icon;

                    return (
                      <div
                        key={step.num}
                        id={`vertical-step-${step.code}`}
                        onClick={() => {
                          if (isUnlocked) {
                            setMarketPhase(step.num);
                            setIsStepsExpanded(false);
                          }
                        }}
                        className={`flex items-start sm:items-center justify-between p-2.5 sm:p-3 border transition-all ${
                          isCurrent
                            ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-xs cursor-pointer'
                            : isPassed
                            ? 'bg-white hover:bg-purple-50/40 border-[#CBD5E1] hover:border-purple-400 cursor-pointer'
                            : isUnlocked
                            ? 'bg-white hover:bg-[#F8FAFC] border-[#CBD5E1] hover:border-[#2563EB] cursor-pointer'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-start space-x-2.5 sm:space-x-3 min-w-0">
                          <div
                            className={`w-7 h-7 sm:w-8 sm:h-8 shrink-0 flex items-center justify-center font-mono font-black text-xs border ${
                              isCurrent
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : isPassed
                                ? 'bg-purple-100 text-purple-800 border-purple-300'
                                : isUnlocked
                                ? 'bg-[#F1F5F9] text-[#1E293B] border-[#CBD5E1]'
                                : 'bg-[#E2E8F0] text-[#94A3B8] border-[#CBD5E1]'
                            }`}
                          >
                            {isPassed ? <CheckCircle2 className="w-4 h-4 text-purple-700" /> : step.code}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                              <span
                                className={`font-mono font-black text-xs sm:text-sm tracking-tight ${
                                  isCurrent ? 'text-[#2563EB]' : 'text-[#0F172A]'
                                }`}
                              >
                                {step.fullLabel}
                              </span>
                              {isCurrent && (
                                <span className="px-1.5 py-0.2 bg-[#2563EB] text-white font-mono text-[8px] font-black uppercase tracking-wider animate-pulse">
                                  {isFr ? 'EN COURS' : 'ACTIVE'}
                                </span>
                              )}
                              {isPassed && (
                                <span className="px-1.5 py-0.2 bg-purple-100 text-purple-800 font-mono text-[8px] font-black uppercase tracking-wider">
                                  {isFr ? 'TERMINÉ' : 'DONE'}
                                </span>
                              )}
                              {!isUnlocked && (
                                <span className="flex items-center space-x-1 px-1.5 py-0.2 bg-[#E2E8F0] text-[#64748B] font-mono text-[8px] font-black uppercase tracking-wider">
                                  <Lock className="w-2.5 h-2.5" />
                                  <span>{isFr ? 'VERROUILLÉ' : 'LOCKED'}</span>
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] sm:text-[11px] font-mono text-[#64748B] mt-0.5 leading-tight">
                              {step.desc}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 ml-2 sm:ml-3">
                          {isCurrent ? (
                            <span className="px-2 sm:px-2.5 py-1 bg-[#2563EB] text-white font-mono font-bold text-[10px] uppercase tracking-wider flex items-center space-x-1 shadow-2xs">
                              <span>{isFr ? 'Actif' : 'Current'}</span>
                            </span>
                          ) : isUnlocked ? (
                            <button
                              type="button"
                              className="px-2 sm:px-2.5 py-1 bg-white hover:bg-[#2563EB] text-[#2563EB] hover:text-white border border-[#2563EB] font-mono font-bold text-[10px] uppercase tracking-wider transition-colors flex items-center space-x-1 cursor-pointer"
                            >
                              <span>{isFr ? 'Accéder' : 'Open'}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <span className="text-[9px] sm:text-[10px] font-mono text-[#94A3B8] italic flex items-center space-x-1">
                              <Lock className="w-3 h-3" />
                              <span className="hidden sm:inline">{isFr ? 'Requis' : 'Locked'}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* MODULE 2: PAY HUB VERTICAL TABS (6 FINANCIAL SERVICES) */}
              {module === 'pay' && (
                <div className="flex flex-col space-y-2">
                  {payHubTabs.map(tab => {
                    const isCurrent = payTab === tab.id;
                    const TabIcon = tab.icon;

                    return (
                      <div
                        key={tab.id}
                        id={`vertical-paytab-${tab.id}`}
                        onClick={() => {
                          setPayTab(tab.id as any);
                          setIsStepsExpanded(false);
                        }}
                        className={`flex items-start sm:items-center justify-between p-2.5 sm:p-3 border transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-xs'
                            : 'bg-white hover:bg-[#F8FAFC] border-[#CBD5E1] hover:border-[#2563EB]'
                        }`}
                      >
                        <div className="flex items-start space-x-2.5 sm:space-x-3 min-w-0">
                          <div
                            className={`w-7 h-7 sm:w-8 sm:h-8 shrink-0 flex items-center justify-center font-mono font-black text-xs border ${
                              isCurrent
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-[#F1F5F9] text-[#2563EB] border-[#CBD5E1]'
                            }`}
                          >
                            <TabIcon className="w-4 h-4" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                              <span
                                className={`font-mono font-black text-xs sm:text-sm tracking-tight ${
                                  isCurrent ? 'text-[#2563EB]' : 'text-[#0F172A]'
                                }`}
                              >
                                {tab.fullLabel}
                              </span>
                              <span className="px-1.5 py-0.2 bg-[#EFF6FF] text-[#2563EB] font-mono text-[8px] font-black uppercase tracking-wider border border-[#2563EB]/30">
                                {tab.badge}
                              </span>
                              {isCurrent && (
                                <span className="px-1.5 py-0.2 bg-[#2563EB] text-white font-mono text-[8px] font-black uppercase tracking-wider">
                                  {isFr ? 'ACTIF' : 'SELECTED'}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] sm:text-[11px] font-mono text-[#64748B] mt-0.5 leading-tight">
                              {tab.desc}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 ml-2 sm:ml-3">
                          <button
                            type="button"
                            className={`px-2 sm:px-2.5 py-1 font-mono font-bold text-[10px] uppercase tracking-wider transition-colors flex items-center space-x-1 border ${
                              isCurrent
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-white hover:bg-[#2563EB] text-[#2563EB] hover:text-white border-[#2563EB]'
                            }`}
                          >
                            <span>{isCurrent ? (isFr ? 'Affiché' : 'Active') : (isFr ? 'Ouvrir' : 'Open')}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* MODULE 3: OFFICIAL TUTORIALS (01 TO 12) */}
              {module === 'tutorial' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {tutorialSteps.map(step => (
                    <button key={step.id} onClick={() => { setTutorialStep(step.id); setIsStepsExpanded(false); }}
                      className={`text-left p-3 border transition-all ${tutorialStep === step.id ? 'bg-[#EFF6FF] border-[#2563EB]' : 'bg-white border-[#CBD5E1] hover:border-[#2563EB]'}`}>
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[9px] font-mono font-black text-[#2563EB]">{step.code}</span>
                        <span className="text-xs font-mono font-black text-[#0F172A]">{step.label}</span>
                      </div>
                      <p className="text-[10px] font-mono text-[#64748B] mt-1">{step.desc}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
