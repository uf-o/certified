import React from 'react';
import { useApp } from '../context/AppContext.js';
import { Layers, CreditCard, BookOpen } from 'lucide-react';

export const MobileFloatingNav: React.FC = () => {
  const { module, setModule, marketPhase, balances, t } = useApp() as any;
  const ctrBalance = balances.find((b: any) => b.currency_code === 'CTR')?.balance_formatted || '12,450';

  const phaseLabels: Record<number, string> = {
    0: t('phase_0_short', '00. GUIDE'),
    1: t('phase_1_short', '01. DÉCOUVERTE'),
    2: t('phase_2_short', '02. IDÉES'),
    3: t('phase_3_short', '03. BRIEF'),
    4: t('phase_4_short', '04. POST X'),
    5: t('phase_5_short', '05. PAIEMENT')
  };

  return (
    <div id="mobile-floating-nav-bar" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-[#2563EB] shadow-[0_-8px_30px_rgba(15,23,42,0.15)] px-3 py-2">
      <div className="max-w-md mx-auto flex items-center gap-2">
        <button id="mobile-tab-market" onClick={() => setModule('market')} className={`flex-1 relative flex flex-col items-center justify-center py-2 px-2 border ${module === 'market' ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-md' : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'}`}>
          <div className="flex items-center space-x-1.5"><Layers className={`w-4 h-4 ${module === 'market' ? 'text-white' : 'text-[#2563EB]'}`} /><span className="font-display font-black text-xs tracking-wider uppercase leading-none">{t('market_tab', 'MARKET')}</span></div>
          <div className="mt-1 text-[9px] font-mono font-black uppercase px-1.5 py-0.5 bg-white text-[#2563EB]">{phaseLabels[marketPhase] || '01. DÉCOUVERTE'}</div>
        </button>

        <button id="mobile-tab-pay" onClick={() => setModule('pay')} className={`flex-1 relative flex flex-col items-center justify-center py-2 px-2 border ${module === 'pay' ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-md' : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'}`}>
          <div className="flex items-center space-x-1.5"><CreditCard className={`w-4 h-4 ${module === 'pay' ? 'text-white' : 'text-[#2563EB]'}`} /><span className="font-display font-black text-xs tracking-wider uppercase leading-none">{t('pay_tab', 'PAY HUB')}</span></div>
          <div className={`mt-1 text-[9px] font-mono font-black uppercase px-1.5 py-0.5 ${module === 'pay' ? 'bg-white text-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB]'}`}>{ctrBalance} CTR</div>
        </button>

        <button id="mobile-tab-tutorials" onClick={() => setModule('tutorial')} className={`flex-1 relative flex flex-col items-center justify-center py-2 px-2 border ${module === 'tutorial' ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-md' : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1]'}`}>
          <div className="flex items-center space-x-1.5"><BookOpen className={`w-4 h-4 ${module === 'tutorial' ? 'text-white' : 'text-[#2563EB]'}`} /><span className="font-display font-black text-xs tracking-wider uppercase leading-none">TUTORIALS</span></div>
          <div className="mt-1 text-[9px] font-mono font-black uppercase px-1.5 py-0.5 bg-[#EFF6FF] text-[#2563EB]">01—12</div>
        </button>
      </div>
    </div>
  );
};
