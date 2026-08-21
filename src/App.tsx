import React from 'react';
import { AppProvider, useApp } from './context/AppContext.js';
import { Header } from './components/Header.js';
import { Phase1CompanySearch } from './components/market/Phase1CompanySearch.js';
import { Phase2IdeasGenerator } from './components/market/Phase2IdeasGenerator.js';
import { Phase3ProjectBrief } from './components/market/Phase3ProjectBrief.js';
import { Phase4PostStudio } from './components/market/Phase4PostStudio.js';
import { Phase5GetPaid } from './components/market/Phase5GetPaid.js';
import { CertifiedPayHub } from './components/pay/CertifiedPayHub.js';
import { ReceiptModal } from './components/pay/ReceiptModal.js';
import { DataManagementModal } from './components/admin/DataManagementModal.js';
import { GoogleAuthModal } from './components/auth/GoogleAuthModal.js';
import { OfficialCertificationBadge } from './components/OfficialCertificationBadge.js';
import { MobileFloatingNav } from './components/MobileFloatingNav.js';
import {
  CheckCircle2,
  AlertCircle,
  Info,
  X,
  Layers,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Twitter,
  Instagram,
  ExternalLink
} from 'lucide-react';

const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col space-y-2 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`pointer-events-auto p-4 border shadow-xl flex items-start space-x-3 transition-all animate-in slide-in-from-right duration-200 ${
            toast.type === 'success'
              ? 'bg-white border-[#2563EB] text-[#0F172A]'
              : toast.type === 'error'
              ? 'bg-white border-red-600 text-[#0F172A]'
              : 'bg-white border-[#E2E8F0] text-[#0F172A]'
          }`}
        >
          {toast.type === 'success' ? (
            <OfficialCertificationBadge size="sm" className="shrink-0 mt-0.5" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          ) : (
            <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
          )}

          <div className="flex-1">
            <h5 className="font-display font-black uppercase tracking-tight text-xs text-[#0F172A] leading-none">
              {toast.title}
            </h5>
            <p className="text-[11px] font-mono text-[#64748B] mt-1 leading-snug">
              {toast.message}
            </p>
          </div>

          <button
            onClick={() => removeToast(toast.id)}
            className="text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

const MarketWorkflowBreadcrumb: React.FC = () => {
  const { marketPhase, setMarketPhase, selectedCompany, selectedOpportunity, projectBrief } = useApp();

  const phases = [
    { num: 1, label: 'Discovery', code: '01', unlocked: true },
    { num: 2, label: 'Ideas (7 Concepts)', code: '02', unlocked: !!selectedCompany },
    { num: 3, label: 'Project Brief', code: '03', unlocked: !!selectedOpportunity },
    { num: 4, label: 'Post Studio', code: '04', unlocked: !!projectBrief },
    { num: 5, label: 'Settlement', code: '05', unlocked: !!projectBrief }
  ];

  return (
    <div className="bg-white border border-[#E2E8F0] p-2.5 shadow-sm mb-6 overflow-x-auto">
      <div className="flex items-center min-w-max space-x-2">
        {phases.map((p, idx) => {
          const isCurrent = marketPhase === p.num;
          const isPassed = marketPhase > p.num;

          return (
            <React.Fragment key={p.num}>
              <button
                disabled={!p.unlocked}
                onClick={() => setMarketPhase(p.num as any)}
                className={`flex items-center space-x-2.5 px-3 py-1.5 text-xs font-mono uppercase transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                  isCurrent
                    ? 'bg-[#2563EB] text-white font-black tracking-wider shadow-sm'
                    : isPassed
                    ? 'bg-[#F1F5F9] text-[#1E293B] font-bold hover:bg-[#E2E8F0] border border-[#CBD5E1]'
                    : 'text-[#94A3B8] hover:text-[#0F172A]'
                }`}
              >
                <span className={`text-[10px] font-mono font-black ${
                  isCurrent ? 'text-white' : isPassed ? 'text-[#2563EB]' : 'text-[#94A3B8]'
                }`}>
                  {p.code}
                </span>
                <span className="tracking-widest">{p.label}</span>
              </button>

              {idx < phases.length - 1 && (
                <span className="text-[#CBD5E1] text-xs px-1 select-none">/</span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

const MainContent: React.FC = () => {
  const { module, marketPhase } = useApp();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      {/* Subtle background typography watermark */}
      <div className="absolute right-0 top-1/3 -translate-y-1/2 opacity-[0.025] select-none pointer-events-none overflow-hidden">
        <span className="text-[26vw] font-black leading-none tracking-[-0.08em] text-[#0F172A] uppercase">
          {module === 'market' ? 'STUDIO' : 'LEDGER'}
        </span>
      </div>

      {module === 'market' ? (
        <div className="space-y-6 relative z-10">
          <MarketWorkflowBreadcrumb />

          {marketPhase === 1 && <Phase1CompanySearch />}
          {marketPhase === 2 && <Phase2IdeasGenerator />}
          {marketPhase === 3 && <Phase3ProjectBrief />}
          {marketPhase === 4 && <Phase4PostStudio />}
          {marketPhase === 5 && <Phase5GetPaid />}
        </div>
      ) : (
        <div className="relative z-10">
          <CertifiedPayHub />
        </div>
      )}
    </main>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] tech-grid-subtle flex flex-col font-sans selection:bg-[#2563EB] selection:text-white">
        <Header />
        <div className="flex-1 pb-20 md:pb-0">
          <MainContent />
        </div>
        <MobileFloatingNav />
        <ToastContainer />
        <ReceiptModal />
        <DataManagementModal />
        <GoogleAuthModal />

        {/* Clean White & Royal Blue Typography Footer */}
        <footer className="border-t border-[#E2E8F0] bg-white py-8 text-xs font-mono text-[#64748B] mt-16 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3 text-center sm:text-left">
              <div className="flex items-center space-x-2">
                <OfficialCertificationBadge size="xs" />
                <span className="font-display font-black text-sm tracking-tight text-[#0F172A] uppercase">CERTIFIED</span>
              </div>
              <span className="text-[#CBD5E1] hidden sm:inline">•</span>
              <span className="text-[#64748B] tracking-wider uppercase text-[11px]">Plateforme Officielle ICC & Fintech Settlement</span>
            </div>

            {/* Official Social Media Links */}
            <div className="flex items-center space-x-3">
              <span className="text-[10px] uppercase font-bold text-[#64748B] tracking-wider hidden sm:inline">Réseaux Officiels :</span>
              <a
                id="link-social-x"
                href="https://x.com/certified_ply"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#F8FAFC] hover:bg-[#2563EB] text-[#0F172A] hover:text-white border border-[#E2E8F0] hover:border-[#2563EB] transition-all font-mono font-bold text-xs uppercase tracking-wider group cursor-pointer shadow-2xs"
                title="Suivre @certified_ply sur X (Twitter)"
              >
                <Twitter className="w-3.5 h-3.5 text-[#2563EB] group-hover:text-white transition-colors" />
                <span>X (@certified_ply)</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100" />
              </a>

              <a
                id="link-social-instagram"
                href="https://www.instagram.com/certified.ply/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#F8FAFC] hover:bg-[#2563EB] text-[#0F172A] hover:text-white border border-[#E2E8F0] hover:border-[#2563EB] transition-all font-mono font-bold text-xs uppercase tracking-wider group cursor-pointer shadow-2xs"
                title="Suivre @certified.ply sur Instagram"
              >
                <Instagram className="w-3.5 h-3.5 text-[#2563EB] group-hover:text-white transition-colors" />
                <span>Instagram (@certified.ply)</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100" />
              </a>
            </div>

            <div className="flex items-center space-x-4 text-[10px] uppercase tracking-widest">
              <span className="text-[#2563EB] font-black flex items-center space-x-1.5">
                <span className="w-1.5 h-1.5 bg-[#2563EB] animate-pulse" />
                <span>Protocole 0.00% Zero-Fee</span>
              </span>
              <span className="text-[#CBD5E1]">•</span>
              <span className="text-[#475569] font-bold">195 PAYS & 91 SKILLS</span>
              <span className="text-[#CBD5E1]">•</span>
              <span className="text-[#94A3B8]">SYS.VER 3.0.0</span>
            </div>
          </div>
        </footer>
      </div>
    </AppProvider>
  );
};

export default App;
