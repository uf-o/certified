import React from 'react';
import { AppProvider, useApp } from './context/AppContext.js';
import { Header } from './components/Header.js';
import { Phase1CompanySearch } from './components/market/Phase1CompanySearch.js';
import { Phase2IdeasGenerator } from './components/market/Phase2IdeasGenerator.js';
import { Phase3ProjectBrief } from './components/market/Phase3ProjectBrief.js';
import { Phase4PostStudio } from './components/market/Phase4PostStudio.js';
import { Phase5GetPaid } from './components/market/Phase5GetPaid.js';
import { CertifiedPayHub } from './components/pay/CertifiedPayHub.js';
import { ExpenseValidationPage } from './components/pay/ExpenseValidationPage.js';
import { CertifiedMediathequePage } from './components/mediatheque/CertifiedMediatheque3DPage.js';
import { CertifiedAudioLibraryPage } from './components/audio/CertifiedAudioLibraryPage.js';
import { CertifiedMondothequePage } from './components/worldbuilding/CertifiedMondothequePage.js';
import { CertifiedCharathequePage } from './components/characterbuilding/CertifiedCharathequePage.js';
import { DeliverablesVaultHub } from './components/market/DeliverablesVaultHub.js';
import { TeamsAndProjectsHub } from './components/market/TeamsAndProjectsHub.js';
import { RecipientExpenseValidationModal } from './components/market/RecipientExpenseValidationModal.js';
import { ReceiptModal } from './components/pay/ReceiptModal.js';
import { PaymentClaimConfirmationModal } from './components/pay/PaymentClaimConfirmationModal.js';
import { DataManagementModal } from './components/admin/DataManagementModal.js';
import { GoogleAuthModal } from './components/auth/GoogleAuthModal.js';
import { OfficialCertificationBadge } from './components/OfficialCertificationBadge.js';
import { MobileFloatingNav } from './components/MobileFloatingNav.js';
import { PartnerSchoolsSection } from './components/PartnerSchoolsSection.js';
import { CertifiedTutorialPage, TutorialModal } from './components/tutorial/CertifiedTutorialPage.js';
import { CertifiedLearnPage } from './components/tutorial/CertifiedLearnPage.js';
import { AppWalkthroughTour } from './components/tutorial/AppWalkthroughTour.js';
import { DesignSystemModal } from './components/admin/DesignSystemModal.js';
import { CertifiedLandingPage } from './components/landing/CertifiedLandingPage.js';
import { CertifiedSecurityGate } from './components/security/CertifiedSecurityGate.js';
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
  Compass
} from 'lucide-react';


const APP_PASSWORD = 'r3108Y1905@';
const MEDIATHEQUE_UNLOCK_KEY = 'certified-mediatheque-unlocked';
const AUDIOTHEQUE_UNLOCK_KEY = 'certified-audiotheque-unlocked';
const MONDOTHEQUE_UNLOCK_KEY = 'certified-mondotheque-unlocked';
const CHARATHEQUE_UNLOCK_KEY = 'certified-charatheque-unlocked';

const UnlockScreen: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === APP_PASSWORD) {
      sessionStorage.setItem(MEDIATHEQUE_UNLOCK_KEY, 'true');
      onUnlock();
      return;
    }
    setError(true);
    setPassword('');
  };

  return (
    <div className="min-h-[60vh] bg-[#F8FAFC] flex items-center justify-center p-6 tech-grid-subtle">
      <div className="w-full max-w-md bg-white border border-[#CBD5E1] shadow-xl p-8">
        <div className="flex items-center gap-3 mb-8">
          <OfficialCertificationBadge size="sm" />
          <div>
            <div className="font-display font-black text-xl tracking-tight uppercase text-[#0F172A]">CERTIFIED</div>
            <div className="text-[10px] font-mono font-black uppercase tracking-widest text-[#2563EB]">MEDIA LIBRARY // LOCKED</div>
          </div>
        </div>
        <div className="mb-6">
          <h1 className="font-display font-black text-2xl uppercase tracking-tight">Accès Médiathèque</h1>
          <p className="mt-2 text-sm text-[#64748B]">Entrez le mot de passe pour accéder à la Médiathèque.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <input
            autoFocus
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            placeholder="Mot de passe"
            className="w-full border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 font-mono text-sm outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            aria-label="Mot de passe Médiathèque"
          />
          {error && <p className="text-xs font-mono text-red-600">Mot de passe incorrect.</p>}
          <button type="submit" className="w-full px-4 py-3 bg-[#2563EB] text-white font-mono font-black text-xs uppercase tracking-widest hover:bg-[#1D4ED8] transition-colors">
            Déverrouiller la Médiathèque
          </button>
        </form>
      </div>
    </div>
  );
};


const AudioUnlockScreen: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState(false);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === APP_PASSWORD) {
      sessionStorage.setItem(AUDIOTHEQUE_UNLOCK_KEY, 'true');
      onUnlock();
      return;
    }
    setError(true);
    setPassword('');
  };
  return (
    <div className="min-h-[60vh] bg-[#F8FAFC] flex items-center justify-center p-6 tech-grid-subtle">
      <div className="w-full max-w-md bg-white border border-[#CBD5E1] shadow-xl p-8">
        <div className="flex items-center gap-3 mb-8"><OfficialCertificationBadge size="sm" /><div><div className="font-display font-black text-xl tracking-tight uppercase text-[#0F172A]">CERTIFIED</div><div className="text-[10px] font-mono font-black uppercase tracking-widest text-[#2563EB]">AUDIO LIBRARY // LOCKED</div></div></div>
        <div className="mb-6"><h1 className="font-display font-black text-2xl uppercase tracking-tight">Accès Audiothèque</h1><p className="mt-2 text-sm text-[#64748B]">Entrez le mot de passe pour accéder à l'Audiothèque.</p></div>
        <form onSubmit={submit} className="space-y-4">
          <input autoFocus type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(false); }} placeholder="Mot de passe" className="w-full border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 font-mono text-sm outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]" aria-label="Mot de passe Audiothèque" />
          {error && <p className="text-xs font-mono text-red-600">Mot de passe incorrect.</p>}
          <button type="submit" className="w-full px-4 py-3 bg-[#2563EB] text-white font-mono font-black text-xs uppercase tracking-widest hover:bg-[#1D4ED8] transition-colors">Déverrouiller l'Audiothèque</button>
        </form>
      </div>
    </div>
  );
};

const MondoUnlockScreen: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState(false);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === APP_PASSWORD) {
      sessionStorage.setItem(MONDOTHEQUE_UNLOCK_KEY, 'true');
      onUnlock();
      return;
    }
    setError(true);
    setPassword('');
  };
  return (
    <div className="min-h-[60vh] bg-[#F8FAFC] flex items-center justify-center p-6 tech-grid-subtle">
      <div className="w-full max-w-md bg-white border border-[#CBD5E1] shadow-xl p-8">
        <div className="flex items-center gap-3 mb-8">
          <OfficialCertificationBadge size="sm" />
          <div>
            <div className="font-display font-black text-xl tracking-tight uppercase text-[#0F172A]">CERTIFIED</div>
            <div className="text-[10px] font-mono font-black uppercase tracking-widest text-[#2563EB]">WORLDBUILDER // LOCKED</div>
          </div>
        </div>
        <div className="mb-6">
          <h1 className="font-display font-black text-2xl uppercase tracking-tight">Accès Mondothèque</h1>
          <p className="mt-2 text-sm text-[#64748B]">Entrez le mot de passe pour accéder au générateur de mondes 3D & Master Prompts.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <input
            autoFocus
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            placeholder="Mot de passe"
            className="w-full border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 font-mono text-sm outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            aria-label="Mot de passe Mondothèque"
          />
          {error && <p className="text-xs font-mono text-red-600">Mot de passe incorrect.</p>}
          <button type="submit" className="w-full px-4 py-3 bg-[#2563EB] text-white font-mono font-black text-xs uppercase tracking-widest hover:bg-[#1D4ED8] transition-colors">
            Déverrouiller la Mondothèque
          </button>
        </form>
      </div>
    </div>
  );
};

const CharaUnlockScreen: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState(false);
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === APP_PASSWORD) {
      sessionStorage.setItem(CHARATHEQUE_UNLOCK_KEY, 'true');
      onUnlock();
      return;
    }
    setError(true);
    setPassword('');
  };
  return (
    <div className="min-h-[60vh] bg-[#F8FAFC] flex items-center justify-center p-6 tech-grid-subtle">
      <div className="w-full max-w-md bg-white border border-[#CBD5E1] shadow-xl p-8">
        <div className="flex items-center gap-3 mb-8">
          <OfficialCertificationBadge size="sm" />
          <div>
            <div className="font-display font-black text-xl tracking-tight uppercase text-[#0F172A]">CERTIFIED</div>
            <div className="text-[10px] font-mono font-black uppercase tracking-widest text-[#2563EB]">CHARACTERS // LOCKED</div>
          </div>
        </div>
        <div className="mb-6">
          <h1 className="font-display font-black text-2xl uppercase tracking-tight">Accès Charathèque</h1>
          <p className="mt-2 text-sm text-[#64748B]">Entrez le mot de passe pour accéder au catalogue de personnages 3D & Master Prompts.</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <input
            autoFocus
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            placeholder="Mot de passe"
            className="w-full border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-3 font-mono text-sm outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
            aria-label="Mot de passe Charathèque"
          />
          {error && <p className="text-xs font-mono text-red-600">Mot de passe incorrect.</p>}
          <button type="submit" className="w-full px-4 py-3 bg-[#2563EB] text-white font-mono font-black text-xs uppercase tracking-widest hover:bg-[#1D4ED8] transition-colors">
            Déverrouiller la Charathèque
          </button>
        </form>
      </div>
    </div>
  );
};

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
  const { module, marketPhase, marketView, setMarketPhase, setMarketView } = useApp();
  const [mediathequeUnlocked, setMediathequeUnlocked] = React.useState(
    () => sessionStorage.getItem(MEDIATHEQUE_UNLOCK_KEY) === 'true'
  );
  const [audiothequeUnlocked, setAudiothequeUnlocked] = React.useState(
    () => sessionStorage.getItem(AUDIOTHEQUE_UNLOCK_KEY) === 'true'
  );
  const [mondothequeUnlocked, setMondothequeUnlocked] = React.useState(
    () => sessionStorage.getItem(MONDOTHEQUE_UNLOCK_KEY) === 'true'
  );
  const [charathequeUnlocked, setCharathequeUnlocked] = React.useState(
    () => sessionStorage.getItem(CHARATHEQUE_UNLOCK_KEY) === 'true'
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      {/* Subtle background typography watermark */}
      <div className="absolute right-0 top-1/3 -translate-y-1/2 opacity-[0.025] select-none pointer-events-none overflow-hidden">
        <span className="text-[26vw] font-black leading-none tracking-[-0.08em] text-[#0F172A] uppercase">
          {module === 'market' ? (marketPhase === 0 ? 'TUTORIAL' : 'STUDIO') : module === 'pay' ? 'LEDGER' : 'LEARN'}
        </span>
      </div>

      {module === 'market' ? (
        <div className="space-y-6 relative z-10">
          <nav aria-label="Market sub-navigation" className="flex flex-wrap items-center gap-2 bg-white border border-[#CBD5E1] p-2">
            <button type="button" onClick={() => setMarketView('workflow')} className={`px-3 py-2 text-[10px] font-mono font-black uppercase border transition-all cursor-pointer ${marketView === 'workflow' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:border-[#2563EB]'}`}>Étapes Job (01→03)</button>
            <button type="button" onClick={() => setMarketView('deliverables')} className={`px-3 py-2 text-[10px] font-mono font-black uppercase border transition-all cursor-pointer flex items-center space-x-1.5 ${marketView === 'deliverables' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE] hover:border-[#2563EB]'}`}>
              <span>Dépôt & Coffre Livrables (1 Go)</span>
              <span className="px-1.5 py-0.2 text-[8px] font-black uppercase bg-white text-[#2563EB] border border-[#BFDBFE]">Coffre</span>
            </button>
            <button type="button" onClick={() => setMarketView('teams')} className={`px-3 py-2 text-[10px] font-mono font-black uppercase border transition-all cursor-pointer flex items-center space-x-1.5 ${marketView === 'teams' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE] hover:border-[#2563EB]'}`}>
              <span>Équipes & Projets</span>
              <span className="px-1.5 py-0.2 text-[8px] font-black uppercase bg-[#2563EB] text-white border border-[#1D4ED8]">Nouveau</span>
            </button>
            <button type="button" onClick={() => setMarketView('mediatheque')} className={`px-3 py-2 text-[10px] font-mono font-black uppercase border transition-all cursor-pointer ${marketView === 'mediatheque' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:border-[#2563EB]'}`}>Médiathèque</button>
            <button type="button" onClick={() => setMarketView('audiotheque')} className={`px-3 py-2 text-[10px] font-mono font-black uppercase border transition-all cursor-pointer ${marketView === 'audiotheque' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#F8FAFC] text-[#334155] border-[#CBD5E1] hover:border-[#2563EB]'}`}>Audiothèque</button>
            <button type="button" onClick={() => setMarketView('mondotheque')} className={`px-3 py-2 text-[10px] font-mono font-black uppercase border transition-all cursor-pointer flex items-center space-x-1.5 ${marketView === 'mondotheque' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE] hover:border-[#2563EB]'}`}>
              <span>Mondothèque</span>
              <span className="px-1.5 py-0.2 text-[8px] font-black uppercase bg-[#2563EB] text-white border border-[#1D4ED8]">3D WORLDS</span>
            </button>
            <button type="button" onClick={() => setMarketView('charatheque')} className={`px-3 py-2 text-[10px] font-mono font-black uppercase border transition-all cursor-pointer flex items-center space-x-1.5 ${marketView === 'charatheque' ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE] hover:border-[#2563EB]'}`}>
              <span>Charathèque</span>
              <span className="px-1.5 py-0.2 text-[8px] font-black uppercase bg-[#2563EB] text-white border border-[#1D4ED8]">3D CHARACTERS</span>
            </button>
          </nav>
          {marketView === 'teams' ? (
            <TeamsAndProjectsHub
              onGoToDeliverables={() => setMarketView('deliverables')}
              onGoToWorkflow={() => setMarketView('workflow')}
            />
          ) : marketView === 'deliverables' ? (
            <DeliverablesVaultHub />
          ) : marketView === 'audiotheque' ? (
            audiothequeUnlocked ? (
              <CertifiedAudioLibraryPage />
            ) : (
              <AudioUnlockScreen onUnlock={() => setAudiothequeUnlocked(true)} />
            )
          ) : marketView === 'mondotheque' ? (
            mondothequeUnlocked ? (
              <CertifiedMondothequePage />
            ) : (
              <MondoUnlockScreen onUnlock={() => setMondothequeUnlocked(true)} />
            )
          ) : marketView === 'charatheque' ? (
            charathequeUnlocked ? (
              <CertifiedCharathequePage />
            ) : (
              <CharaUnlockScreen onUnlock={() => setCharathequeUnlocked(true)} />
            )
          ) : marketView === 'mediatheque' ? (
            mediathequeUnlocked ? (
              <CertifiedMediathequePage />
            ) : (
              <UnlockScreen onUnlock={() => setMediathequeUnlocked(true)} />
            )
          ) : null}
          {marketView === 'workflow' && marketPhase === 0 && (
            <section className="bg-white border border-[#CBD5E1] p-6">
              <div className="text-[10px] font-mono font-black uppercase text-[#2563EB]">MARKET / CREATIVE WORKFLOW</div>
              <h1 className="mt-2 text-2xl font-display font-black uppercase">Creative Job Workflow</h1>
              <p className="mt-2 text-sm text-[#475569]">Parcourez les étapes Market pour découvrir des entreprises, générer des opportunités créatives, structurer un brief et accéder au règlement.</p>
              <button type="button" onClick={() => setMarketPhase(1)} className="mt-4 px-4 py-2 bg-[#2563EB] text-white text-xs font-mono font-black uppercase">Commencer la découverte</button>
            </section>
          )}
          {marketView === 'workflow' && marketPhase === 1 && <Phase1CompanySearch />}
          {marketView === 'workflow' && marketPhase === 2 && <Phase2IdeasGenerator />}
          {marketView === 'workflow' && marketPhase === 3 && <Phase3ProjectBrief />}
          {marketView === 'workflow' && marketPhase === 4 && <Phase4PostStudio />}
          {marketView === 'workflow' && marketPhase === 5 && <Phase5GetPaid />}
        </div>
      ) : module === 'pay' ? (
        <div className="relative z-10">
          <CertifiedPayHub />
        </div>
      ) : (
        <div className="relative z-10">
          <CertifiedLearnPage />
        </div>
      )}
    </main>
  );
};

const AppFooter: React.FC = () => {
  const { openTutorial, setShowTutorialModal, language, setViewMode } = useApp() as any;
  const isFr = language === 'fr';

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

          {/* Official Social Media Links, Manual PDF Download & Tutorial Icon Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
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
              title="Learn (12 Steps)"
              aria-label="Learn (12 Steps)"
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
            <a href="https://www.meta.ai/" target="_blank" rel="noopener noreferrer" className="text-[#2563EB] font-black hover:underline">META.AI — PARTNER</a>
            <span className="text-[#CBD5E1] hidden xs:inline">•</span>
            <span className="text-[#475569] font-bold">195 PAYS & 91 SKILLS</span>
            <span className="text-[#CBD5E1] hidden xs:inline">•</span>
            <span className="text-[#94A3B8]">SYS.VER 3.0.0</span>
          </div>
        </div>

        {/* Partners Section cleanly integrated inside the footer */}
        <PartnerSchoolsSection />

        {/* Footer Bottom Bar & Hub Landing link */}
        <div id="footer-bottom-bar" className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#64748B] font-mono gap-2 text-center sm:text-left">
          <span className="text-[10px] text-[#94A3B8] uppercase tracking-wider">
            {isFr ? '© CERTIFIED NETWORK • TOUS DROITS RÉSERVÉS' : '© CERTIFIED NETWORK • ALL RIGHTS RESERVED'}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              id="btn-footer-show-landing"
              onClick={() => setViewMode && setViewMode('landing')}
              className="text-[#2563EB] font-black uppercase hover:underline text-[10px] flex items-center gap-1 cursor-pointer"
              title={isFr ? "Afficher la page de présentation & l'écosystème" : "Show Ecosystem Presentation & Hub Landing Page"}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isFr ? "Hub & Présentation Écosystème" : "Ecosystem Hub & Guide"}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

const DesignSystemModalContainer: React.FC = () => {
  const { showDesignSystemModal, setShowDesignSystemModal } = useApp();
  return (
    <DesignSystemModal
      isOpen={showDesignSystemModal}
      onClose={() => setShowDesignSystemModal(false)}
    />
  );
};

class CertifiedErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unknown application error'
    };
  }

  componentDidCatch(error: unknown) {
    console.error('[CERTIFIED] Runtime error isolated:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="w-full max-w-xl bg-white border border-[#CBD5E1] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <OfficialCertificationBadge size="sm" />
            <div>
              <h1 className="font-display font-black uppercase">CERTIFIED — MODE DE RÉCUPÉRATION</h1>
              <p className="text-[11px] font-mono text-[#64748B]">Une erreur runtime a été isolée au lieu de produire un écran blanc.</p>
            </div>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs font-mono text-red-700 break-words">
            {this.state.message}
          </div>
          <div className="flex gap-2">
            <button onClick={() => this.setState({hasError:false,message:''})} className="px-4 py-2 bg-[#2563EB] text-white text-xs font-mono font-black uppercase">Réessayer</button>
            <button onClick={() => window.location.reload()} className="px-4 py-2 border border-[#CBD5E1] text-xs font-mono font-black uppercase">Recharger</button>
          </div>
        </div>
      </div>
    );
  }
}

const AppContainer: React.FC = () => {
  const { viewMode, setViewMode, language, setLanguage, isAppUnlocked } = useApp() as any;
  const [urlValidateExpenseCode, setUrlValidateExpenseCode] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('validateExpense');
      if (code) {
        setUrlValidateExpenseCode(code);
      }
    }
  }, []);

  const expenseToken = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('expense') : null;
  if (expenseToken) {
    return <ExpenseValidationPage />;
  }

  // Master Security Gate: Prompt password 'r3108Y1905@' before granting access
  if (!isAppUnlocked) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] tech-grid-subtle flex flex-col font-sans selection:bg-[#2563EB] selection:text-white overflow-x-hidden w-full max-w-full">
        <CertifiedSecurityGate />
        <ToastContainer />
      </div>
    );
  }

  if (viewMode === 'landing' && false) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] tech-grid-subtle flex flex-col font-sans selection:bg-[#2563EB] selection:text-white overflow-x-hidden w-full max-w-full pb-16 sm:pb-20">
        <CertifiedLandingPage
          onLaunchApp={() => setViewMode('app')}
          language={language}
          onToggleLanguage={setLanguage}
        />
        <MobileFloatingNav />
        <ToastContainer />
        <ReceiptModal />
        <PaymentClaimConfirmationModal />
        <GoogleAuthModal />
        {urlValidateExpenseCode && (
          <RecipientExpenseValidationModal
            paymentCode={urlValidateExpenseCode}
            onClose={() => setUrlValidateExpenseCode(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] tech-grid-subtle flex flex-col font-sans selection:bg-[#2563EB] selection:text-white overflow-x-hidden w-full max-w-full">
      <Header />
      <div className="flex-1 pb-20">
        <MainContent />
      </div>
      <MobileFloatingNav />
      <ToastContainer />
      <ReceiptModal />
      <PaymentClaimConfirmationModal />
      <DataManagementModal />
      <GoogleAuthModal />
      <TutorialModal />
      <AppWalkthroughTour />
      <DesignSystemModalContainer />
      {urlValidateExpenseCode && (
        <RecipientExpenseValidationModal
          paymentCode={urlValidateExpenseCode}
          onClose={() => setUrlValidateExpenseCode(null)}
        />
      )}

      {/* Clean White & Royal Blue Typography Footer with Partners */}
      <AppFooter />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <CertifiedErrorBoundary>
      <AppProvider>
        <AppContainer />
      </AppProvider>
    </CertifiedErrorBoundary>
  );
};

export default App;
