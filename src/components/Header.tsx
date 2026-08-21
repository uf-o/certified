import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import { OfficialCertificationBadge } from './OfficialCertificationBadge.js';
import {
  ShieldCheck,
  Database,
  Globe,
  Layers,
  CreditCard,
  ChevronDown,
  Sparkles,
  Zap,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  LogIn,
  Twitter,
  Instagram,
  ExternalLink
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    module,
    setModule,
    marketPhase,
    setMarketPhase,
    payTab,
    setPayTab,
    language,
    setLanguage,
    currentUser,
    balances,
    setShowDataModal,
    setShowGoogleAuthModal,
    generateOpportunityChain,
    isGeneratingChain,
    isCrossEnvConnected,
    lastSyncTime
  } = useApp() as any;

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_formatted || '12,450';
  const usdBalance = balances.find(b => b.currency_code === 'USD')?.balance_formatted || '4,850.00';

  const phaseLabels: Record<number, string> = {
    1: '01 Discovery',
    2: '02 Ideas',
    3: '03 Brief',
    4: '04 Studio',
    5: '05 Payout'
  };

  return (
    <header id="certified-master-header" className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0] shadow-sm">
      {/* Top micro bar for guarantee and connectivity */}
      <div className="bg-[#F8FAFC] text-[#475569] text-[11px] font-mono px-4 py-1.5 flex items-center justify-between border-b border-[#E2E8F0]">
        <div className="flex items-center space-x-3">
          <span className="flex items-center space-x-2 text-[#2563EB]">
            <span className="w-2 h-2 bg-[#2563EB] animate-pulse" />
            <span className="font-black tracking-widest uppercase text-[10px]">PROTOCOLE CERTIFIED • 195 PAYS & 91 SKILLS ICC</span>
          </span>
          <span className="text-[#CBD5E1]">|</span>
          <span className="text-[#64748B] hidden sm:inline uppercase text-[10px] tracking-wider font-semibold">
            MOTEUR DE RÈGLEMENT ACID • 0.00% FRAIS
          </span>
          <span className="text-[#CBD5E1] hidden md:inline">|</span>
          <span className="hidden md:flex items-center space-x-1.5 text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span>SYNC CLOUD EN TEMPS RÉEL (AI STUDIO ↔ NETLIFY)</span>
          </span>
        </div>

        <div className="flex items-center space-x-3">
          {/* Fast Opportunity Chain Generator Button */}
          <button
            onClick={() => setShowDataModal(true)}
            className="flex items-center space-x-1.5 bg-[#2563EB]/10 hover:bg-[#2563EB] text-[#2563EB] hover:text-white transition-all cursor-pointer px-2.5 py-0.5 border border-[#2563EB]/30 text-[10px] font-mono font-black uppercase tracking-wider"
          >
            <Sparkles className="w-3 h-3" />
            <span className="hidden sm:inline">Générateur Chaîne (100 Lignes)</span>
            <span className="sm:hidden">Générateur</span>
          </button>

          <button
            onClick={() => {
              setModule('pay');
              setPayTab('guarantee');
            }}
            className="flex items-center space-x-1.5 hover:text-[#2563EB] transition-colors cursor-pointer text-[#475569] font-mono text-[10px] uppercase tracking-wider font-bold"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="hidden sm:inline">Garantie Certified (0%)</span>
          </button>

          <button
            onClick={() => setShowDataModal(true)}
            className="flex items-center space-x-1.5 hover:bg-[#E2E8F0] transition-colors cursor-pointer bg-[#F1F5F9] px-2 py-0.5 border border-[#CBD5E1] text-[10px] font-mono font-bold text-[#1E293B] uppercase tracking-wider"
          >
            <Database className="w-3 h-3 text-[#2563EB]" />
            <span>Catalogue</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Module Toggles */}
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setModule('market')}>
            {/* Official Certification Blue Cockade Logo */}
            <OfficialCertificationBadge size="md" />

            <div>
              <div className="flex items-center space-x-2">
                <span className="font-display font-black text-2xl tracking-tighter text-[#0F172A] uppercase leading-none">
                  CERTIFIED
                </span>
                <span className="px-1.5 py-0.5 bg-[#2563EB] text-white font-mono text-[9px] font-black tracking-widest uppercase">
                  OFFICIAL
                </span>
              </div>
              <p className="text-[9px] font-mono text-[#64748B] tracking-widest uppercase mt-0.5">
                Creative Market & Settlement Core
              </p>
            </div>
          </div>

          {/* Module Switcher Buttons */}
          <div className="hidden md:flex items-center bg-[#F1F5F9] p-1 border border-[#E2E8F0]">
            <button
              id="nav-tab-market"
              onClick={() => setModule('market')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider font-bold transition-all cursor-pointer ${
                module === 'market'
                  ? 'bg-[#2563EB] text-white shadow-sm font-black'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Layers className={`w-3.5 h-3.5 ${module === 'market' ? 'text-white' : 'text-[#2563EB]'}`} />
              <span>MARKET</span>
              <span className={`text-[10px] font-mono font-black px-1.5 py-0.2 ${
                module === 'market' ? 'bg-white text-[#2563EB]' : 'bg-[#E2E8F0] text-[#475569]'
              }`}>
                {phaseLabels[marketPhase]}
              </span>
            </button>

            <button
              id="nav-tab-pay"
              onClick={() => setModule('pay')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider font-bold transition-all cursor-pointer ${
                module === 'pay'
                  ? 'bg-[#2563EB] text-white shadow-sm font-black'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <CreditCard className={`w-3.5 h-3.5 ${module === 'pay' ? 'text-white' : 'text-[#2563EB]'}`} />
              <span>PAY HUB</span>
              <span className={`text-[10px] font-mono font-black px-1.5 py-0.2 ${
                module === 'pay' ? 'bg-white text-[#2563EB]' : 'bg-[#E2E8F0] text-[#2563EB]'
              }`}>
                {ctrBalance} CTR
              </span>
            </button>
          </div>
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center space-x-3">
          {/* Quick Balance Preview Widget */}
          <div
            onClick={() => {
              setModule('pay');
              setPayTab('swap');
            }}
            className="hidden lg:flex items-center bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] px-3.5 py-1.5 cursor-pointer transition-all shadow-xs"
          >
            <div className="flex items-center space-x-2.5 border-r border-[#E2E8F0] pr-3 mr-3">
              <Zap className="w-3.5 h-3.5 text-[#2563EB] fill-[#2563EB]" />
              <div className="text-right">
                <div className="text-[9px] font-mono text-[#64748B] uppercase tracking-wider leading-none">Solde CTR</div>
                <div className="text-xs font-mono font-black text-[#2563EB]">{ctrBalance}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[9px] font-mono text-[#64748B] uppercase tracking-wider leading-none">Réserve USD</div>
              <div className="text-xs font-mono font-black text-[#0F172A]">${usdBalance}</div>
            </div>
          </div>

          {/* Google SSO Login Button */}
          <button
            id="btn-header-google-login"
            onClick={() => setShowGoogleAuthModal(true)}
            className="flex items-center space-x-2 px-3 py-1.5 bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors font-mono font-black text-xs uppercase tracking-wider shadow-sm cursor-pointer"
            title="Connexion Google SSO & Gestion de Compte"
          >
            {/* Google SVG Icon in White Box */}
            <div className="w-4 h-4 bg-white flex items-center justify-center p-0.5">
              <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </div>
            <span className="hidden sm:inline">Google Auth</span>
          </button>

          {/* User Profile Trigger Button */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-2 bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] p-1.5 transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 bg-[#2563EB] text-white flex items-center justify-center font-display font-black text-xs uppercase">
                {(currentUser?.display_name || currentUser?.username || 'U').charAt(0).toUpperCase()}
              </div>
              <span className="hidden xl:inline text-xs font-mono font-bold text-[#0F172A] max-w-[120px] truncate">
                {currentUser?.display_name || currentUser?.username || 'Compte'}
              </span>
              <ChevronDown className="w-3 h-3 text-[#64748B]" />
            </button>

            {/* Profile Dropdown Menu */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-[#E2E8F0] shadow-xl p-4 z-50 font-mono text-xs animate-in fade-in zoom-in-95 duration-150">
                <div className="border-b border-[#E2E8F0] pb-3 mb-3">
                  <div className="flex items-center space-x-2 text-[10px] text-[#2563EB] font-black uppercase tracking-wider mb-1">
                    <OfficialCertificationBadge size="xs" />
                    <span>Compte Certifié</span>
                  </div>
                  <div className="font-bold text-sm text-[#0F172A] truncate">
                    {currentUser?.display_name || currentUser?.username || 'Utilisateur Certifié'}
                  </div>
                  <div className="text-[11px] text-[#64748B] truncate">
                    {currentUser?.email}
                  </div>
                  <div className="mt-2 inline-block px-2 py-0.5 bg-[#F1F5F9] text-[#2563EB] border border-[#E2E8F0] font-black text-[9px] uppercase tracking-widest">
                    ID : {currentUser?.code || 'CR-8842'}
                  </div>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="text-[10px] text-[#64748B] uppercase font-bold">Soldes Actifs</div>
                  <div className="bg-[#F8FAFC] p-2 border border-[#E2E8F0] space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">certified Points:</span>
                      <span className="font-black text-[#2563EB]">{ctrBalance} CTR</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">US Dollar:</span>
                      <span className="font-black text-[#0F172A]">${usdBalance}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E2E8F0] pt-3 mb-3">
                  <div className="text-[10px] text-[#64748B] uppercase font-bold mb-2">Canaux Officiels</div>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href="https://x.com/certified_ply"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center space-x-1.5 p-1.5 bg-[#F8FAFC] hover:bg-[#2563EB] text-[#0F172A] hover:text-white border border-[#E2E8F0] hover:border-[#2563EB] transition-colors text-[10px] font-bold"
                    >
                      <Twitter className="w-3 h-3 text-[#2563EB] group-hover:text-white" />
                      <span>X / Twitter</span>
                    </a>
                    <a
                      href="https://www.instagram.com/certified.ply/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center space-x-1.5 p-1.5 bg-[#F8FAFC] hover:bg-[#2563EB] text-[#0F172A] hover:text-white border border-[#E2E8F0] hover:border-[#2563EB] transition-colors text-[10px] font-bold"
                    >
                      <Instagram className="w-3 h-3 text-[#2563EB] group-hover:text-white" />
                      <span>Instagram</span>
                    </a>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    setShowGoogleAuthModal(true);
                  }}
                  className="w-full py-2 px-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-center font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center space-x-2"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Changer de Compte / SSO</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
