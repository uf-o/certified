import React from 'react';
import { useApp } from '../context/AppContext.js';
import { Layers } from 'lucide-react';

export const MobileFloatingNav: React.FC = () => {
  const { module, setModule, marketPhase, balances, residencies, t, setViewMode, viewMode, language } = useApp() as any;
  const isFr = language === 'fr';
  const residenciesCount = residencies?.length || 0;

  const phaseLabels: Record<number, string> = {
    0: t('phase_0_short', '00. GUIDE'),
    1: t('phase_1_short', '01. DÉCOUVERTE'),
    2: t('phase_2_short', '02. IDÉES'),
    3: t('phase_3_short', '03. BRIEF'),
    4: t('phase_4_short', '04. POST X'),
    5: t('phase_5_short', '05. PAIEMENT')
  };

  const handleNavigate = () => {
    if (setViewMode) setViewMode('app');
    if (setModule) setModule('market');
  };

  return (
    <nav
      id="bottom-floating-nav-bar"
      aria-label="Navigation fixée au bas de l'écran"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-[#2563EB] shadow-[0_-8px_30px_rgba(15,23,42,0.15)] px-2 py-1.5"
    >
      <div className="max-w-md mx-auto flex items-center justify-center">
        <button
          id="mobile-tab-market"
          onClick={handleNavigate}
          className="w-full relative flex flex-col items-center justify-center py-2 px-2 border bg-[#2563EB] text-white border-[#2563EB] shadow-md cursor-pointer"
          aria-current="page"
        >
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-white" />
            <span className="font-display font-black text-xs tracking-wider uppercase leading-none">JOBS</span>
          </div>
          <div className="mt-1 text-[9px] font-mono font-black uppercase px-2 py-0.5 bg-white text-[#2563EB]">
            {phaseLabels[marketPhase] || '01. DÉCOUVERTE'}
          </div>
        </button>
      </div>
    </nav>
  );
};
