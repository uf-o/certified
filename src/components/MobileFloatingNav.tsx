import React from 'react';
import { useApp } from '../context/AppContext.js';
import { Layers, CreditCard, BookOpen, Compass, Sparkles } from 'lucide-react';

export const MobileFloatingNav: React.FC = () => {
  const { module, setModule, marketPhase, balances, residencies, t, setViewMode, viewMode, language } = useApp() as any;
  const isFr = language === 'fr';
  const isLanding = viewMode === 'landing';
  const residenciesCount = residencies?.length || 0;

  const phaseLabels: Record<number, string> = {
    0: t('phase_0_short', '00. GUIDE'),
    1: t('phase_1_short', '01. DÉCOUVERTE'),
    2: t('phase_2_short', '02. IDÉES'),
    3: t('phase_3_short', '03. BRIEF'),
    4: t('phase_4_short', '04. POST X'),
    5: t('phase_5_short', '05. PAIEMENT')
  };

  const handleNavigate = (targetMode: 'landing' | 'app', targetModule?: 'market' | 'pay' | 'tutorial') => {
    if (setViewMode) setViewMode(targetMode);
    if (targetModule && setModule) setModule(targetModule);
  };

  return (
    <nav
      id="bottom-floating-nav-bar"
      aria-label="Navigation fixée au bas de l'écran"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-[#2563EB] shadow-[0_-8px_30px_rgba(15,23,42,0.15)] px-2 py-1.5"
    >
      <div className="max-w-md mx-auto flex items-center gap-1.5">
        {/* CATEGORY 1: HUB / LANDING PAGE */}
        <button
          id="mobile-tab-landing-hub"
          onClick={() => handleNavigate('landing')}
          className={`flex-1 relative flex flex-col items-center justify-center py-1.5 px-1 border transition-all cursor-pointer ${
            isLanding
              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-md'
              : 'bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] border-[#BFDBFE]'
          }`}
          title={isFr ? "Consulter la présentation du Hub et des partenaires" : "Ecosystem Hub & Guide"}
        >
          <div className="flex items-center space-x-1">
            <Compass className={`w-3.5 h-3.5 ${isLanding ? 'text-white' : 'text-[#2563EB]'}`} />
            <span className="font-display font-black text-[11px] tracking-wider uppercase leading-none">
              HUB
            </span>
          </div>
          <div className={`mt-0.5 text-[8px] font-mono font-black uppercase px-1 py-0.2 truncate max-w-full ${isLanding ? 'bg-white text-[#2563EB]' : 'bg-white text-[#2563EB]'}`}>
            {isFr ? 'ACCUEIL' : 'OVERVIEW'}
          </div>
        </button>

        {/* CATEGORY 2: JOBS WORKFLOW */}
        <button
          id="mobile-tab-market"
          onClick={() => handleNavigate('app', 'market')}
          className={`flex-1 relative flex flex-col items-center justify-center py-1.5 px-1 border transition-all cursor-pointer ${
            !isLanding && module === 'market'
              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-md'
              : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:border-[#2563EB]'
          }`}
        >
          <div className="flex items-center space-x-1">
            <Layers className={`w-3.5 h-3.5 ${!isLanding && module === 'market' ? 'text-white' : 'text-[#2563EB]'}`} />
            <span className="font-display font-black text-[11px] tracking-wider uppercase leading-none">
              JOBS
            </span>
          </div>
          <div className="mt-0.5 text-[8px] font-mono font-black uppercase px-1 py-0.2 bg-white text-[#2563EB] truncate max-w-full">
            {phaseLabels[marketPhase] || '01. DÉCOUVERTE'}
          </div>
        </button>

        {/* CATEGORY 3: P2P */}
        <button
          id="mobile-tab-pay"
          onClick={() => handleNavigate('app', 'pay')}
          className={`flex-1 relative flex flex-col items-center justify-center py-1.5 px-1 border transition-all cursor-pointer ${
            !isLanding && module === 'pay'
              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-md'
              : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:border-[#2563EB]'
          }`}
          title={isFr ? "Hub de Paiement & Règlements P2P sans frais" : "P2P Hub & Zero-Fee Settlements"}
        >
          <div className="flex items-center space-x-1">
            <CreditCard className={`w-3.5 h-3.5 ${!isLanding && module === 'pay' ? 'text-white' : 'text-[#2563EB]'}`} />
            <span className="font-display font-black text-[11px] tracking-wider uppercase leading-none">
              P2P
            </span>
          </div>
          <div className={`mt-0.5 text-[8px] font-mono font-black uppercase px-1 py-0.2 ${!isLanding && module === 'pay' ? 'bg-white text-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB]'} truncate max-w-full`}>
            0.00% FRAIS
          </div>
        </button>

        {/* CATEGORY 4: LEARN */}
        <button
          id="mobile-tab-tutorials"
          onClick={() => handleNavigate('app', 'tutorial')}
          className={`flex-1 relative flex flex-col items-center justify-center py-1.5 px-1 border transition-all cursor-pointer ${
            !isLanding && module === 'tutorial'
              ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-md'
              : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:border-[#0F172A]'
          }`}
          title={isFr ? "Guide d'utilisation ultra simple et explications de toutes les fonctionnalités" : "Learn: Ultra simple guides & tutorials"}
        >
          <div className="flex items-center space-x-1">
            <BookOpen className={`w-3.5 h-3.5 ${!isLanding && module === 'tutorial' ? 'text-white' : 'text-[#2563EB]'}`} />
            <span className="font-display font-black text-[11px] tracking-wider uppercase leading-none">
              LEARN
            </span>
          </div>
          <div className="mt-0.5 text-[8px] font-mono font-black uppercase px-1 py-0.2 bg-[#EFF6FF] text-[#2563EB]">
            GUIDE
          </div>
        </button>
      </div>
    </nav>
  );
};
