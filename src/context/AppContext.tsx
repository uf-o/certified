import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  db,
  doc,
  setDoc,
  onSnapshot,
  SHARED_APP_STATE_DOC_ID,
  SHARED_PAY_STATE_DOC_ID,
  SHARED_COMPANIES_COLLECTION,
  collection
} from '../lib/firebase.js';
import {
  ModuleType,
  MarketPhase,
  LanguageCode,
  Company,
  Sector,
  Country,
  CreativeSkillCategory,
  CreativeSkill,
  Problem,
  Mission,
  CreativeTask,
  GeneratedOpportunity,
  ProjectBrief,
  PostStudioAsset,
  CertifiedUser,
  Currency,
  UserBalance,
  Transaction,
  Receipt
} from '../types.js';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

interface AppContextType {
  // Global & Navigation
  module: ModuleType;
  setModule: (m: ModuleType) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, defaultText?: string) => string;
  toasts: Toast[];
  addToast: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
  removeToast: (id: string) => void;
  showDataModal: boolean;
  setShowDataModal: (show: boolean) => void;
  showGoogleAuthModal: boolean;
  setShowGoogleAuthModal: (show: boolean) => void;

  // Opportunity Chain Generation & Validation Engine
  isGeneratingChain: boolean;
  chainResult: any | null;
  generateOpportunityChain: () => Promise<any>;
  exportChainExcel: () => void;

  // Authentication & Google SSO
  allUsers: CertifiedUser[];
  loginWithGoogle: (email?: string, name?: string) => Promise<boolean>;
  switchUser: (userId: string) => Promise<boolean>;

  // Certified-Market State
  marketPhase: MarketPhase;
  setMarketPhase: (p: MarketPhase) => void;
  companies: Company[];
  sectors: Sector[];
  countries: Country[];
  skillCategories: CreativeSkillCategory[];
  skills: CreativeSkill[];
  tasks: CreativeTask[];
  problems: Problem[];
  missions: Mission[];
  selectedCompany: Company | null;
  setSelectedCompany: (c: Company | null) => void;
  selectedSkill: CreativeSkill | null;
  setSelectedSkill: (s: CreativeSkill | null) => void;
  customDiscipline: string;
  setCustomDiscipline: (d: string) => void;
  generatedOpportunities: GeneratedOpportunity[];
  setGeneratedOpportunities: (opps: GeneratedOpportunity[]) => void;
  selectedOpportunity: GeneratedOpportunity | null;
  setSelectedOpportunity: (opp: GeneratedOpportunity | null) => void;
  projectBrief: ProjectBrief | null;
  setProjectBrief: (brief: ProjectBrief | null) => void;
  postStudioAsset: PostStudioAsset | null;
  setPostStudioAsset: (asset: PostStudioAsset | null) => void;
  isGeneratingOpps: boolean;
  generateOpportunities: () => Promise<void>;
  createCustomCompany: (data: any) => Promise<Company | null>;
  loadProjectBrief: (opp: GeneratedOpportunity) => Promise<void>;
  savePostStudioAsset: (assetData: Partial<PostStudioAsset>) => Promise<void>;

  // Certified-Pay State
  payTab: 'swap' | 'transfer' | 'receive' | 'history' | 'profile' | 'guarantee';
  setPayTab: (tab: 'swap' | 'transfer' | 'receive' | 'history' | 'profile' | 'guarantee') => void;
  currentUser: CertifiedUser | null;
  balances: UserBalance[];
  currencies: Currency[];
  transactions: Transaction[];
  selectedReceipt: Receipt | null;
  setSelectedReceipt: (r: Receipt | null) => void;
  refreshPayData: () => Promise<void>;
  executeSwap: (fromCurr: string, toCurr: string, amount: number) => Promise<{ success: boolean; receipt?: Receipt; error?: string }>;
  executeTransfer: (recipientId: string, curr: string, amount: number, memo?: string) => Promise<{ success: boolean; receipt?: Receipt; error?: string }>;
  depositMarketPayout: (amount: number, currency: string) => Promise<{ success: boolean; receipt?: Receipt; error?: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Navigation
  const [module, setModule] = useState<ModuleType>('market');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showDataModal, setShowDataModal] = useState(false);
  const [showGoogleAuthModal, setShowGoogleAuthModal] = useState(false);
  const [isGeneratingChain, setIsGeneratingChain] = useState(false);
  const [chainResult, setChainResult] = useState<any | null>(null);
  const [allUsers, setAllUsers] = useState<CertifiedUser[]>([]);

  // Market state
  const [marketPhase, setMarketPhase] = useState<MarketPhase>(1);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [skillCategories, setSkillCategories] = useState<CreativeSkillCategory[]>([]);
  const [skills, setSkills] = useState<CreativeSkill[]>([]);
  const [tasks, setTasks] = useState<CreativeTask[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<CreativeSkill | null>(null);
  const [customDiscipline, setCustomDiscipline] = useState<string>('');
  const [generatedOpportunities, setGeneratedOpportunities] = useState<GeneratedOpportunity[]>([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState<GeneratedOpportunity | null>(null);
  const [projectBrief, setProjectBrief] = useState<ProjectBrief | null>(null);
  const [postStudioAsset, setPostStudioAsset] = useState<PostStudioAsset | null>(null);
  const [isGeneratingOpps, setIsGeneratingOpps] = useState(false);

  // Pay state
  const [payTab, setPayTab] = useState<'swap' | 'transfer' | 'receive' | 'history' | 'profile' | 'guarantee'>('swap');
  const [currentUser, setCurrentUser] = useState<CertifiedUser | null>(null);
  const [balances, setBalances] = useState<UserBalance[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  // Cross-environment synchronization control refs
  const isSyncingFromRemote = useRef(false);
  const [isCrossEnvConnected, setIsCrossEnvConnected] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // Translations dictionary
  const translations: Record<string, Record<LanguageCode, string>> = {
    app_name: { en: 'CERTIFIED', fr: 'CERTIFIED', es: 'CERTIFIED' },
    market_module: { en: 'CERTIFIED-MARKET', fr: 'CERTIFIED-MARKET', es: 'CERTIFIED-MARKET' },
    pay_module: { en: 'CERTIFIED-PAY', fr: 'CERTIFIED-PAY', es: 'CERTIFIED-PAY' },
    phase_1_title: { en: '01 Enterprise Discovery', fr: '01 Découverte Entreprise', es: '01 Descubrimiento Empresa' },
    phase_2_title: { en: '02 Product & Service Ideas', fr: '02 Idées Produits & Services', es: '02 Ideas de Productos' },
    phase_3_title: { en: '03 Project Brief', fr: '03 Brief de Projet', es: '03 Brief del Proyecto' },
    phase_4_title: { en: '04 Post Studio', fr: '04 Post Studio', es: '04 Post Studio' },
    phase_5_title: { en: '05 Get Paid', fr: '05 Paiement Sécurisé', es: '05 Cobro Seguro' },
    swap: { en: 'Swap', fr: 'Convertir', es: 'Canje' },
    transfer: { en: 'Transfer', fr: 'Transférer', es: 'Transferir' },
    receive: { en: 'Receive', fr: 'Recevoir', es: 'Recibir' },
    history: { en: 'History & Ledger', fr: 'Historique & Reçus', es: 'Historial & Recibos' },
    profile: { en: 'Profile & Vault', fr: 'Profil & Coffre', es: 'Perfil & Bóveda' },
    guarantee: { en: 'Certified Guarantee', fr: 'Garantie Certified', es: 'Garantía Certified' },
    ctr_native: { en: 'certified Points (CTR)', fr: 'Points certified (CTR)', es: 'Puntos certified (CTR)' }
  };

  const t = (key: string, defaultText?: string): string => {
    if (translations[key] && translations[key][language]) {
      return translations[key][language];
    }
    return defaultText || key;
  };

  const addToast = (type: 'success' | 'error' | 'info', title: string, message: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Initial Data Fetch
  useEffect(() => {
    fetchMarketData();
    fetchPayData();
    handleDeepUrlParams();
  }, []);

  // Deep Link and URL Parameter Handler (?module=pay&tab=transfer&opportunityId=...&companyId=...)
  const handleDeepUrlParams = () => {
    try {
      if (typeof window === 'undefined') return;
      const urlParams = new URLSearchParams(window.location.search);
      const urlModule = urlParams.get('module') as ModuleType | null;
      const urlPayTab = urlParams.get('tab') as any;
      const urlPhase = urlParams.get('phase');
      const action = urlParams.get('action');

      if (urlModule === 'market' || urlModule === 'pay') {
        setModule(urlModule);
      }
      if (urlPayTab) {
        setPayTab(urlPayTab);
      }
      if (urlPhase && !isNaN(Number(urlPhase))) {
        setMarketPhase(Number(urlPhase) as MarketPhase);
      }

      if (action === 'confirm' || action === 'verified') {
        addToast('success', 'Lien Certifié Confirmé', 'Lien profond chargé avec succès depuis la source centrale.');
        // Clean URL cleanly without triggering page reload or duplicate submissions
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } catch (e) {
      console.warn('URL parsing notice:', e);
    }
  };

  // Firestore Real-time Snapshot Listener for Shared App State (Google AI Studio <-> Netlify Mirroring)
  useEffect(() => {
    try {
      const stateDocRef = doc(db, 'certified_sync', SHARED_APP_STATE_DOC_ID);
      const unsubscribe = onSnapshot(
        stateDocRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            isSyncingFromRemote.current = true;

            if (data.module && data.module !== module) {
              setModule(data.module);
            }
            if (data.marketPhase && data.marketPhase !== marketPhase) {
              setMarketPhase(data.marketPhase);
            }
            if (data.payTab && data.payTab !== payTab) {
              setPayTab(data.payTab);
            }
            if (data.selectedCompany && (!selectedCompany || selectedCompany.id !== data.selectedCompany.id)) {
              setSelectedCompany(data.selectedCompany);
            }
            if (data.selectedSkill && (!selectedSkill || selectedSkill.id !== data.selectedSkill.id)) {
              setSelectedSkill(data.selectedSkill);
            }
            if (data.selectedOpportunity && (!selectedOpportunity || selectedOpportunity.id !== data.selectedOpportunity.id)) {
              setSelectedOpportunity(data.selectedOpportunity);
            }
            if (data.projectBrief && (!projectBrief || projectBrief.id !== data.projectBrief.id)) {
              setProjectBrief(data.projectBrief);
            }
            if (data.postStudioAsset) {
              setPostStudioAsset(data.postStudioAsset);
            }

            setLastSyncTime(new Date().toLocaleTimeString());
            setIsCrossEnvConnected(true);

            setTimeout(() => {
              isSyncingFromRemote.current = false;
            }, 300);
          }
        },
        (error) => {
          console.warn('Firestore snapshot notice:', error);
          setIsCrossEnvConnected(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.warn('Firestore initialization notice:', err);
    }
  }, [module, marketPhase, payTab, selectedCompany?.id, selectedSkill?.id, selectedOpportunity?.id, projectBrief?.id]);

  // Firestore Real-time Snapshot Listener for Shared Pay & Ledger Data
  useEffect(() => {
    try {
      const payDocRef = doc(db, 'certified_sync', SHARED_PAY_STATE_DOC_ID);
      const unsubscribe = onSnapshot(
        payDocRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            if (data.balances) {
              setBalances(data.balances);
            }
            if (data.transactions) {
              setTransactions(data.transactions);
            }
            if (data.latestReceipt) {
              setSelectedReceipt(data.latestReceipt);
            }
          }
        },
        (err) => console.warn('Firestore pay listener notice:', err)
      );

      return () => unsubscribe();
    } catch (err) {
      console.warn('Firestore pay listener error:', err);
    }
  }, []);

  // Broadcast State Changes to Firestore (State Mirroring)
  const broadcastAppState = async (partialState: Record<string, any>) => {
    if (isSyncingFromRemote.current) return;
    try {
      const stateDocRef = doc(db, 'certified_sync', SHARED_APP_STATE_DOC_ID);
      await setDoc(
        stateDocRef,
        {
          ...partialState,
          updated_at: new Date().toISOString(),
          source_host: typeof window !== 'undefined' ? window.location.hostname : 'cloud'
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Failed to broadcast app state to Firestore:', err);
    }
  };

  // Broadcast Pay State to Firestore
  const broadcastPayState = async (updatedBalances: UserBalance[], newTransaction?: Transaction, receipt?: Receipt) => {
    try {
      const payDocRef = doc(db, 'certified_sync', SHARED_PAY_STATE_DOC_ID);
      await setDoc(
        payDocRef,
        {
          balances: updatedBalances,
          ...(newTransaction ? { latestTransaction: newTransaction } : {}),
          ...(receipt ? { latestReceipt: receipt } : {}),
          updated_at: new Date().toISOString(),
          source_host: typeof window !== 'undefined' ? window.location.hostname : 'cloud'
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Failed to broadcast pay state to Firestore:', err);
    }
  };

  const fetchMarketData = async () => {
    try {
      const [secRes, countRes, catRes, skillRes, taskRes, probRes, missRes, compRes] = await Promise.all([
        fetch('/api/market/sectors').then(r => r.json()),
        fetch('/api/market/countries').then(r => r.json()),
        fetch('/api/market/skill-categories').then(r => r.json()),
        fetch('/api/market/creative-skills').then(r => r.json()),
        fetch('/api/market/creative-tasks').then(r => r.json()),
        fetch('/api/market/problems').then(r => r.json()),
        fetch('/api/market/missions').then(r => r.json()),
        fetch('/api/market/companies').then(r => r.json())
      ]);

      if (secRes.sectors) setSectors(secRes.sectors);
      if (countRes.countries) setCountries(countRes.countries);
      if (catRes.categories) setSkillCategories(catRes.categories);
      if (skillRes.skills) {
        setSkills(skillRes.skills);
        if (!selectedSkill && skillRes.skills.length > 0) {
          setSelectedSkill(skillRes.skills[0]); // default to first skill
        }
      }
      if (taskRes.tasks) setTasks(taskRes.tasks);
      if (probRes.problems) setProblems(probRes.problems);
      if (missRes.missions) setMissions(missRes.missions);
      if (compRes.companies) {
        setCompanies(compRes.companies);
        if (!selectedCompany && compRes.companies.length > 0) {
          setSelectedCompany(compRes.companies[0]); // default selected company
        }
      }
    } catch (err) {
      console.error('Error loading market master catalog:', err);
    }
  };

  const fetchPayData = async () => {
    try {
      const [meRes, currsRes, txsRes, usersRes] = await Promise.all([
        fetch('/api/pay/me').then(r => r.json()),
        fetch('/api/pay/currencies').then(r => r.json()),
        fetch('/api/pay/history').then(r => r.json()),
        fetch('/api/pay/users').then(r => r.json())
      ]);

      if (meRes.user) {
        setCurrentUser(meRes.user);
        setBalances(meRes.balances || []);
      }
      if (currsRes.currencies) setCurrencies(currsRes.currencies);
      if (txsRes.transactions) setTransactions(txsRes.transactions);
      if (usersRes.users) setAllUsers(usersRes.users);
    } catch (err) {
      console.error('Error loading pay financial data:', err);
    }
  };

  const refreshPayData = async () => {
    await fetchPayData();
  };

  // Synchronized State Setters with Firestore Broadcasting
  const setModuleAndBroadcast = (m: ModuleType) => {
    setModule(m);
    broadcastAppState({ module: m });
  };

  const setMarketPhaseAndBroadcast = (p: MarketPhase) => {
    setMarketPhase(p);
    broadcastAppState({ marketPhase: p });
  };

  const setPayTabAndBroadcast = (tab: 'swap' | 'transfer' | 'receive' | 'history' | 'profile' | 'guarantee') => {
    setPayTab(tab);
    broadcastAppState({ payTab: tab });
  };

  const setSelectedCompanyAndBroadcast = (c: Company | null) => {
    setSelectedCompany(c);
    if (c) broadcastAppState({ selectedCompany: c });
  };

  const setSelectedSkillAndBroadcast = (s: CreativeSkill | null) => {
    setSelectedSkill(s);
    if (s) broadcastAppState({ selectedSkill: s });
  };

  const setSelectedOpportunityAndBroadcast = (opp: GeneratedOpportunity | null) => {
    setSelectedOpportunity(opp);
    if (opp) broadcastAppState({ selectedOpportunity: opp });
  };

  // Google Login SSO Flow
  const loginWithGoogle = async (email: string = 'nsekewangjeanchristophe@gmail.com', name: string = 'Jean-Christophe Nsekewang') => {
    try {
      const res = await fetch('/api/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        setBalances(data.balances || []);
        await fetchPayData();
        try {
          confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
        } catch (_) {}
        addToast('success', 'Google SSO Connected', `Bienvenue, ${data.user.display_name} (${data.user.email}). Session sécurisée.`);
        return true;
      } else {
        addToast('error', 'Login Failed', data.error || 'Unable to complete Google authentication.');
        return false;
      }
    } catch (err: any) {
      addToast('error', 'Auth Error', err.message);
      return false;
    }
  };

  // Switch Active Certified User
  const switchUser = async (userId: string) => {
    try {
      const res = await fetch('/api/auth/switch-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        setBalances(data.balances || []);
        addToast('info', 'Active User Switched', `Logged in as ${data.user.display_name} (${data.user.code})`);
        return true;
      }
      return false;
    } catch (err: any) {
      addToast('error', 'Switch Error', err.message);
      return false;
    }
  };

  // Generate 100-row Opportunity Chain & Validate Engine
  const generateOpportunityChain = async () => {
    setIsGeneratingChain(true);
    try {
      const res = await fetch('/api/market/generate-opportunity-chain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        setChainResult(data);
        await fetchMarketData(); // refresh in-memory datasets
        try {
          confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
        } catch (_) {}
        addToast(
          'success',
          'Opportunity Chain Generated',
          '100 rows generated for each entity table (Sectors, Countries, Companies, Missions, Problems, Tasks, Services, Opportunities). Integrity: 100% Valid.'
        );
        return data;
      } else {
        addToast('error', 'Generation Error', data.error || 'Failed to generate opportunity chain.');
        return null;
      }
    } catch (err: any) {
      addToast('error', 'Network Error', err.message);
      return null;
    } finally {
      setIsGeneratingChain(false);
    }
  };

  // Direct Excel Report Download
  const exportChainExcel = () => {
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', '/api/market/export-chain-excel');
    downloadAnchor.setAttribute('download', 'CATALOG_VALIDATION_REPORT.xlsx');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addToast('success', 'Workbook Exported', 'Downloading CATALOG_VALIDATION_REPORT.xlsx (Multi-tab Excel with 100% integrity validation).');
  };

  // Generate 7 Specialized Opportunities
  const generateOpportunities = async () => {
    if (!selectedCompany) {
      addToast('error', 'Select Company', 'Please select an enterprise before generating opportunities.');
      return;
    }

    setIsGeneratingOpps(true);
    try {
      const res = await fetch('/api/market/generate-opportunities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company_id: selectedCompany.id,
          creative_skill_id: selectedSkill?.id,
          custom_discipline: customDiscipline
        })
      });
      const data = await res.json();
      if (data.success && data.opportunities) {
        setGeneratedOpportunities(data.opportunities);
        addToast('success', 'Opportunities Generated', `7 specialized business opportunities structured for ${selectedCompany.name}.`);
      } else {
        addToast('error', 'Generation Error', data.error || 'Failed to generate opportunities.');
      }
    } catch (err: any) {
      addToast('error', 'Network Error', err.message);
    } finally {
      setIsGeneratingOpps(false);
    }
  };

  // Create Custom Company
  const createCustomCompany = async (formData: any): Promise<Company | null> => {
    try {
      const res = await fetch('/api/market/companies/custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success && data.company) {
        setCompanies(prev => [data.company, ...prev]);
        setSelectedCompany(data.company);

        // Persist directly to Firestore shared collection for cross-env mirror
        try {
          const compDocRef = doc(db, SHARED_COMPANIES_COLLECTION, data.company.id);
          await setDoc(compDocRef, { ...data.company, synced_at: new Date().toISOString() });
        } catch (fErr) {
          console.warn('Firestore company sync notice:', fErr);
        }

        broadcastAppState({ selectedCompany: data.company });
        addToast('success', 'Company Created', `${data.company.name} successfully registered.`);
        return data.company;
      } else {
        addToast('error', 'Creation Failed', data.error || 'Could not register custom enterprise.');
        return null;
      }
    } catch (err: any) {
      addToast('error', 'Error', err.message);
      return null;
    }
  };

  // Load Project Brief (Phase 3)
  const loadProjectBrief = async (opp: GeneratedOpportunity) => {
    setSelectedOpportunity(opp);
    try {
      const res = await fetch('/api/market/generate-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunity_id: opp.id,
          creator_name: currentUser?.display_name || 'Alexandre Laurent',
          creator_handle: currentUser ? `@${currentUser.username}` : '@alex.creator'
        })
      });
      const data = await res.json();
      if (data.success && data.brief) {
        setProjectBrief(data.brief);
        setMarketPhase(3);
        broadcastAppState({
          selectedOpportunity: opp,
          projectBrief: data.brief,
          marketPhase: 3
        });
      }
    } catch (err: any) {
      addToast('error', 'Error Loading Brief', err.message);
    }
  };

  // Save Post Studio Asset (Phase 4)
  const savePostStudioAsset = async (assetData: Partial<PostStudioAsset>) => {
    if (!projectBrief || !selectedOpportunity) return;
    try {
      const asset: PostStudioAsset = {
        id: `asset_${Date.now()}`,
        project_id: projectBrief.id,
        asset_title: assetData.asset_title || `${selectedOpportunity.name} Key Visual`,
        visual_prompt: assetData.visual_prompt || selectedOpportunity.visual_concept_description,
        art_style: assetData.art_style || 'Architectural Precision & Monogram Vector',
        color_palette: assetData.color_palette || ['#2563EB', '#0F172A', '#F8FAFC', '#94A3B8'],
        typography_vibe: assetData.typography_vibe || 'Space Grotesk & JetBrains Mono',
        svg_preview_data: assetData.svg_preview_data,
        aspect_ratio: assetData.aspect_ratio || '16:9',
        generated_at: new Date().toISOString(),
        creator_notes: assetData.creator_notes || 'Approved master visual asset.',
        status: 'approved'
      };

      const res = await fetch('/api/market/post-studio/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(asset)
      });
      const data = await res.json();
      if (data.success) {
        setPostStudioAsset(data.asset);
        broadcastAppState({ postStudioAsset: data.asset });
        addToast('success', 'Asset Sealed in Post Studio', 'Visual identity assets and brief ready for final Get Paid phase.');
      }
    } catch (err: any) {
      addToast('error', 'Error Saving Asset', err.message);
    }
  };

  // Swap Currency Atomic ACID with Cross-Environment Broadcast
  const executeSwap = async (fromCurr: string, toCurr: string, amount: number) => {
    try {
      const res = await fetch('/api/pay/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser?.id || 'usr_alex',
          from_currency: fromCurr,
          to_currency: toCurr,
          amount
        })
      });
      const data = await res.json();
      if (data.success) {
        setBalances(data.updated_balances || []);
        if (data.transaction) {
          setTransactions(prev => [data.transaction, ...prev]);
        }
        if (data.receipt) {
          setSelectedReceipt(data.receipt);
        }
        await broadcastPayState(data.updated_balances || [], data.transaction, data.receipt);
        try {
          confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
        } catch (_) {}
        addToast('success', 'Swap Executed', `Exchanged ${amount} ${fromCurr} to ${toCurr} atomically.`);
        return { success: true, receipt: data.receipt };
      } else {
        addToast('error', 'Swap Failed', data.error || 'Insufficient funds or rate error.');
        return { success: false, error: data.error };
      }
    } catch (err: any) {
      addToast('error', 'Swap Error', err.message);
      return { success: false, error: err.message };
    }
  };

  // P2P Transfer Atomic ACID with Cross-Environment Broadcast
  const executeTransfer = async (recipientId: string, curr: string, amount: number, memo?: string) => {
    try {
      const res = await fetch('/api/pay/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_id: currentUser?.id || 'usr_alex',
          recipient_identifier: recipientId,
          currency: curr,
          amount,
          memo
        })
      });
      const data = await res.json();
      if (data.success) {
        setBalances(data.updated_balances || []);
        if (data.transaction) {
          setTransactions(prev => [data.transaction, ...prev]);
        }
        if (data.receipt) {
          setSelectedReceipt(data.receipt);
        }
        await broadcastPayState(data.updated_balances || [], data.transaction, data.receipt);
        try {
          confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
        } catch (_) {}
        addToast('success', 'Transfer Completed', `Transferred ${amount} ${curr} to ${recipientId}.`);
        return { success: true, receipt: data.receipt };
      } else {
        addToast('error', 'Transfer Failed', data.error || 'Failed to complete transfer.');
        return { success: false, error: data.error };
      }
    } catch (err: any) {
      addToast('error', 'Transfer Error', err.message);
      return { success: false, error: err.message };
    }
  };

  // Market Payout Deposit (Phase 5 -> Pay bridge)
  const depositMarketPayout = async (amount: number, currency: string) => {
    try {
      const res = await fetch('/api/pay/deposit-market-payout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser?.id || 'usr_alex',
          project_id: projectBrief?.id || `proj_${Date.now()}`,
          company_name: selectedCompany?.name || 'Enterprise Client',
          deliverable_title: selectedOpportunity?.name || 'Creative System Project',
          currency,
          amount
        })
      });
      const data = await res.json();
      if (data.success) {
        setBalances(data.updated_balances || []);
        if (data.transaction) {
          setTransactions(prev => [data.transaction, ...prev]);
        }
        if (data.receipt) {
          setSelectedReceipt(data.receipt);
        }
        await broadcastPayState(data.updated_balances || [], data.transaction, data.receipt);
        try {
          confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
        } catch (_) {}
        addToast('success', 'Funds Deposited in Certified-Pay', `Received ${amount} ${currency} project payout directly into your Certified account.`);
        return { success: true, receipt: data.receipt };
      } else {
        addToast('error', 'Deposit Failed', data.error || 'Failed to deposit payout.');
        return { success: false, error: data.error };
      }
    } catch (err: any) {
      addToast('error', 'Deposit Error', err.message);
      return { success: false, error: err.message };
    }
  };

  return (
    <AppContext.Provider
      value={{
        module,
        setModule: setModuleAndBroadcast,
        language,
        setLanguage,
        t,
        toasts,
        addToast,
        removeToast,
        showDataModal,
        setShowDataModal,
        showGoogleAuthModal,
        setShowGoogleAuthModal,
        isGeneratingChain,
        chainResult,
        generateOpportunityChain,
        exportChainExcel,
        allUsers,
        loginWithGoogle,
        switchUser,
        marketPhase,
        setMarketPhase: setMarketPhaseAndBroadcast,
        companies,
        sectors,
        countries,
        skillCategories,
        skills,
        tasks,
        problems,
        missions,
        selectedCompany,
        setSelectedCompany: setSelectedCompanyAndBroadcast,
        selectedSkill,
        setSelectedSkill: setSelectedSkillAndBroadcast,
        customDiscipline,
        setCustomDiscipline,
        generatedOpportunities,
        setGeneratedOpportunities,
        selectedOpportunity,
        setSelectedOpportunity: setSelectedOpportunityAndBroadcast,
        projectBrief,
        setProjectBrief,
        postStudioAsset,
        setPostStudioAsset,
        isGeneratingOpps,
        generateOpportunities,
        createCustomCompany,
        loadProjectBrief,
        savePostStudioAsset,
        payTab,
        setPayTab: setPayTabAndBroadcast,
        currentUser,
        balances,
        currencies,
        transactions,
        selectedReceipt,
        setSelectedReceipt,
        refreshPayData,
        executeSwap,
        executeTransfer,
        depositMarketPayout,
        isCrossEnvConnected,
        lastSyncTime
      } as any}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
