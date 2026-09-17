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
import { PaymentClaimConfirmationModal } from './components/pay/PaymentClaimConfirmationModal.js';
import { DataManagementModal } from './components/admin/DataManagementModal.js';
import { AdminPasswordModal } from './components/admin/AdminPasswordModal.js';
import { AdminDashboardModal } from './components/admin/AdminDashboardModal.js';
import { GoogleAuthModal } from './components/auth/GoogleAuthModal.js';
import { OfficialCertificationBadge } from './components/OfficialCertificationBadge.js';
import { MobileFloatingNav } from './components/MobileFloatingNav.js';
import { PartnerSchoolsSection } from './components/PartnerSchoolsSection.js';
import { CertifiedTutorialPage, TutorialModal } from './components/tutorial/CertifiedTutorialPage.js';
import { AppWalkthroughTour } from './components/tutorial/AppWalkthroughTour.js';
import { generateUserManualPdf } from './utils/generateUserManualPdf.js';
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
  ExternalLink,
  FileDown,
  BookOpen,
  Lock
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

const MainContent: React.FC = () => {
  const { module, marketPhase } = useApp();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      {/* Subtle background typography watermark */}
      <div className="absolute right-0 top-1/3 -translate-y-1/2 opacity-[0.025] select-none pointer-events-none overflow-hidden">
        <span className="text-[26vw] font-black leading-none tracking-[-0.08em] text-[#0F172A] uppercase">
          {module === 'market' ? (marketPhase === 0 ? 'TUTORIAL' : 'STUDIO') : module === 'pay' ? 'LEDGER' : 'TUTORIAL'}
        </span>
      </div>

      {module === 'market' ? (
        <div className="space-y-6 relative z-10">
          {marketPhase === 0 && <CertifiedTutorialPage />}
          {marketPhase === 1 && <Phase1CompanySearch />}
          {marketPhase === 2 && <Phase2IdeasGenerator />}
          {marketPhase === 3 && <Phase3ProjectBrief />}
          {marketPhase === 4 && <Phase4PostStudio />}
          {marketPhase === 5 && <Phase5GetPaid />}
        </div>
      ) : module === 'pay' ? (
        <div className="relative z-10">
          <CertifiedPayHub />
        </div>
      ) : (
        <div className="relative z-10">
          <CertifiedTutorialPage />
        </div>
      )}
    </main>
  );
};

const AppFooter: React.FC = () => {
  const {
    openTutorial,
    setShowTutorialModal,
    isAdminAuthenticated,
    setShowAdminPasswordModal,
    setShowAdminDashboardModal
  } = useApp();

  const handleAdminClick = () => {
    if (isAdminAuthenticated) {
      setShowAdminDashboardModal(true);
    } else {
      setShowAdminPasswordModal(true);
    }
  };

  return (
    <footer id="main-app-footer" className="border-t border-[#E2E8F0] bg-white py-8 text-xs font-mono text-[#64748B] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3 text-center sm:text-left">
            <div className="flex items-center space-x-2">
              <OfficialCertificationBadge size="xs" />
              <span className="font-display font-black text-sm tracking-tight text-[#0F172A] uppercase">CERTIFIED</span>
            </div>
            <span className="text-[#CBD5E1] hidden sm:inline">•</span>
            <span className="text-[#64748B] tracking-wider uppercase text-[11px]">Plateforme Officielle ICC & Fintech Settlement</span>
          </div>

          {/* Official Social Media Links, Manual PDF Download, Admin Access & Tutorial Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Admin Console & Vault Access Button */}
            <button
              id="btn-footer-admin-access"
              onClick={handleAdminClick}
              className={`h-8 px-2.5 flex items-center space-x-1.5 border text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shadow-2xs group ${
                isAdminAuthenticated
                  ? 'bg-[#10B981]/10 text-[#059669] border-[#10B981]/40 hover:bg-[#10B981]/20'
                  : 'bg-[#F8FAFC] hover:bg-[#0F172A] text-[#64748B] hover:text-white border-[#E2E8F0] hover:border-[#0F172A]'
              }`}
              title={isAdminAuthenticated ? "Ouvrir la Console Admin & Vault" : "Accès Console Admin & Vault (Mot de passe y1905R3108#)"}
              aria-label="Accès Administration"
            >
              <Lock className="w-3.5 h-3.5 transition-colors" />
              <span className="hidden sm:inline">Admin</span>
              {isAdminAuthenticated && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              )}
            </button>

            <button
              id="btn-footer-manual-pdf-en"
              onClick={() => generateUserManualPdf('en')}
              className="w-8 h-8 flex items-center justify-center bg-[#F8FAFC] hover:bg-[#2563EB] text-[#2563EB] hover:text-white border border-[#E2E8F0] hover:border-[#2563EB] transition-all cursor-pointer shadow-2xs group"
              title="Manual PDF (English)"
              aria-label="Manual PDF (English)"
            >
              <FileDown className="w-4 h-4 transition-colors" />
            </button>

            <button
              id="btn-footer-tutorial"
              onClick={() => (openTutorial ? openTutorial(1) : setShowTutorialModal(true))}
              className="w-8 h-8 flex items-center justify-center bg-[#EFF6FF] hover:bg-[#2563EB] text-[#2563EB] hover:text-white border border-[#2563EB] transition-all cursor-pointer shadow-2xs group"
              title="Tutorial (12 Steps)"
              aria-label="Tutorial (12 Steps)"
            >
              <BookOpen className="w-4 h-4 transition-colors" />
            </button>

            <a
              id="link-social-x"
              href="https://x.com/certified_ply"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 flex items-center justify-center bg-[#F8FAFC] hover:bg-[#2563EB] text-[#2563EB] hover:text-white border border-[#E2E8F0] hover:border-[#2563EB] transition-all cursor-pointer shadow-2xs group"
              title="X (@certified_ply)"
              aria-label="X (@certified_ply)"
            >
              <Twitter className="w-4 h-4 transition-colors" />
            </a>

            <a
              id="link-social-instagram"
              href="https://www.instagram.com/certified.ply/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 flex items-center justify-center bg-[#F8FAFC] hover:bg-[#2563EB] text-[#2563EB] hover:text-white border border-[#E2E8F0] hover:border-[#2563EB] transition-all cursor-pointer shadow-2xs group"
              title="Instagram (@certified.ply)"
              aria-label="Instagram (@certified.ply)"
            >
              <Instagram className="w-4 h-4 transition-colors" />
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 sm:gap-4 text-[10px] uppercase tracking-widest text-center">
            <span className="text-[#2563EB] font-black flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 bg-[#2563EB] animate-pulse" />
              <span>Protocole 0.00% Zero-Fee</span>
            </span>
            <span className="text-[#CBD5E1] hidden xs:inline">•</span>
            <span className="text-[#475569] font-bold">195 PAYS & 91 SKILLS</span>
            <span className="text-[#CBD5E1] hidden xs:inline">•</span>
            <span className="text-[#94A3B8]">SYS.VER 3.0.0</span>
          </div>
        </div>

        {/* Partners Section cleanly integrated inside the footer */}
        <PartnerSchoolsSection />
      </div>
    </footer>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] tech-grid-subtle flex flex-col font-sans selection:bg-[#2563EB] selection:text-white overflow-x-hidden w-full max-w-full">
        <Header />
        <div className="flex-1 pb-20 md:pb-0">
          <MainContent />
        </div>
        <MobileFloatingNav />
        <ToastContainer />
        <ReceiptModal />
        <PaymentClaimConfirmationModal />
        <DataManagementModal />
        <AdminPasswordModal />
        <AdminDashboardModal />
        <GoogleAuthModal />
        <TutorialModal />
        <AppWalkthroughTour />

        {/* Clean White & Royal Blue Typography Footer with Partners */}
        <AppFooter />
      </div>
    </AppProvider>
  );
};

export default App;
