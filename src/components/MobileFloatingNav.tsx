import React from 'react';
import { useApp } from '../context/AppContext.js';
import { Layers, CreditCard, Boxes } from 'lucide-react';

export const MobileFloatingNav: React.FC = () => {
  const { module, setModule, marketPhase, balances, t } = useApp();

  const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_formatted || '12,450';

  const phaseLabels: Record<number, string> = {
    0: t('phase_0_short', '00. GUIDE'),
    1: t('phase_1_short', '01. DÉCOUVERTE'),
    2: t('phase_2_short', '02. IDÉES'),
    3: t('phase_3_short', '03. BRIEF'),
    4: t('phase_4_short', '04. POST X'),
    5: t('phase_5_short', '05. PAIEMENT')
  };

  return (
    <div
      id="mobile-floating-nav-bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-[#2563EB] shadow-[0_-8px_30px_rgba(15,23,42,0.15)] px-3 py-2"
    >
      <div className="max-w-md mx-auto flex items-center gap-2">
        {/* MARKET TAB BUTTON */}
        <button
          id="mobile-tab-market"
          onClick={() => setModule('market')}
          className={`flex-1 relative flex flex-col items-center justify-center py-2 px-2 transition-all cursor-pointer border ${
            module === 'market'
              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-[#2563EB]/20'
              : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] border-[#CBD5E1] hover:bg-[#F1F5F9]'
          }`}
        >
          {module === 'market' && (
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-1 bg-white shadow-xs" />
          )}

          <div className="flex items-center space-x-1.5">
            <Layers className={`w-4 h-4 shrink-0 ${module === 'market' ? 'text-white' : 'text-[#2563EB]'}`} />
            <span className="font-display font-black text-xs tracking-wider uppercase leading-none">
              {t('market_tab', 'MARKET')}
            </span>
          </div>

          <div className="mt-1 flex items-center space-x-1">
            <span
              className={`text-[9px] font-mono font-black uppercase px-1.5 py-0.5 tracking-wider ${
                module === 'market'
                  ? 'bg-white text-[#2563EB]'
                  : 'bg-[#E2E8F0] text-[#475569]'
              }`}
            >
              {phaseLabels[marketPhase] || '01. DÉCOUVERTE'}
            </span>
          </div>
        </button>

        {/* PAY HUB TAB BUTTON */}
        <button
          id="mobile-tab-pay"
          onClick={() => setModule('pay')}
          className={`flex-1 relative flex flex-col items-center justify-center py-2 px-2 transition-all cursor-pointer border ${
            module === 'pay'
              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-[#2563EB]/20'
              : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] border-[#CBD5E1] hover:bg-[#F1F5F9]'
          }`}
        >
          {module === 'pay' && (
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-1 bg-white shadow-xs" />
          )}

          <div className="flex items-center space-x-1.5">
            <CreditCard className={`w-4 h-4 shrink-0 ${module === 'pay' ? 'text-white' : 'text-[#2563EB]'}`} />
            <span className="font-display font-black text-xs tracking-wider uppercase leading-none">
              {t('pay_tab', 'PAY HUB')}
            </span>
          </div>

          <div className="mt-1 flex items-center space-x-1">
            <span
              className={`text-[9px] font-mono font-black uppercase px-1.5 py-0.5 tracking-wider ${
                module === 'pay'
                  ? 'bg-white text-[#2563EB]'
                  : 'bg-[#2563EB]/10 text-[#2563EB]'
              }`}
            >
              {ctrBalance} CTR
            </span>
          </div>
        </button>

        {/* MÉDIATHÈQUE 3D TAB BUTTON (BEYOND 2126) */}
        <button
          id="mobile-tab-mediatheque"
          onClick={() => setModule('mediatheque')}
          className={`flex-1 relative flex flex-col items-center justify-center py-2 px-2 transition-all cursor-pointer border ${
            module === 'mediatheque' || module === 'tutorial'
              ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-md ring-2 ring-[#2563EB]/20'
              : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] border-[#CBD5E1] hover:bg-[#F1F5F9]'
          }`}
        >
          {(module === 'mediatheque' || module === 'tutorial') && (
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-1 bg-white shadow-xs" />
          )}

          <div className="flex items-center space-x-1.5">
            <Boxes className={`w-4 h-4 shrink-0 ${module === 'mediatheque' || module === 'tutorial' ? 'text-white' : 'text-[#2563EB]'}`} />
            <span className="font-display font-black text-xs tracking-wider uppercase leading-none">
              MÉDIATHÈQUE
            </span>
          </div>

          <div className="mt-1 flex items-center space-x-1">
            <span
              className={`text-[9px] font-mono font-black uppercase px-1.5 py-0.5 tracking-wider ${
                module === 'mediatheque' || module === 'tutorial'
                  ? 'bg-white text-[#2563EB]'
                  : 'bg-[#EFF6FF] text-[#2563EB]'
              }`}
            >
              BEYOND 2126
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
