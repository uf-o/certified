import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  db,
  doc,
  setDoc,
  getDoc,
  SHARED_COMPANIES_COLLECTION
} from '../lib/firebase.js';
import { translationsFr, translationsEn, TranslationKey } from '../locales/translations.js';
import { sanitizeEmailForDisplay } from '../utils/sanitizeEmail.js';
import {
  ModuleType,
  MarketPhase,
  MarketView,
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
  UserDossier,
  ProjectBrief,
  PostStudioAsset,
  CertifiedUser,
  Currency,
  UserBalance,
  Transaction,
  Receipt,
  PaymentLink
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
  showTutorialModal: boolean;
  setShowTutorialModal: (show: boolean) => void;
  showDesignSystemModal: boolean;
  setShowDesignSystemModal: (show: boolean) => void;
  tutorialStep: number;
  setTutorialStep: (step: number) => void;
  openTutorial: (step?: number) => void;

  // Interactive Walkthrough Tour Engine
  isWalkthroughActive: boolean;
  walkthroughStep: number;
  autoLaunchWalkthrough: boolean;
  startWalkthrough: (step?: number) => void;
  stopWalkthrough: () => void;
  nextWalkthroughStep: () => void;
  prevWalkthroughStep: () => void;
  setTutorialStepAndWalkthrough: (step: number) => void;
  setAutoLaunchWalkthrough: (enabled: boolean) => void;

  // Opportunity Chain Generation & Validation Engine
  isGeneratingChain: boolean;
  chainResult: any | null;
  generateOpportunityChain: () => Promise<any>;
  generateAllSkillsTasks: (companyId?: string) => Promise<CreativeTask[] | null>;
  exportChainExcel: () => void;

  // Master Security Gate (Password: y1905R3108@) & Email Alert
  isAppUnlocked: boolean;
  unlockAppWithPassword: (password: string, rememberDevice?: boolean) => Promise<{ success: boolean; error?: string; message?: string }>;
  lockApp: () => Promise<void>;
  isVerifyingSecurity: boolean;
  securityUnlockInfo: { unlockedAt: string; notifyEmail: string } | null;

  // Authentication & Session Isolation
  allUsers: CertifiedUser[];
  currentUser: CertifiedUser | null;
  sessionToken: string;
  loginWithGoogle: (email?: string, name?: string, avatarUrl?: string, adminPassword?: string) => Promise<boolean>;
  loginWithEmailPassword: (email: string, password: string, displayName?: string, mode?: 'login' | 'signup') => Promise<boolean>;
  switchUser: (userId: string, adminPassword?: string) => Promise<boolean>;
  createCustomUser: (userData: { display_name: string; email: string; code?: string; avatar_url?: string; role?: string }) => Promise<boolean>;
  logout: () => Promise<void>;

  // Certified-Market State (User-Isolated Workspace)
  marketPhase: MarketPhase;
  setMarketPhase: (p: MarketPhase) => void;
  marketView: MarketView;
  setMarketView: (view: MarketView) => void;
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

  // User Dossiers (Personal Catalog Selections)
  userDossiers: UserDossier[];
  saveOpportunityAsDossier: (opp: GeneratedOpportunity, notes?: string) => Promise<UserDossier | null>;
  removeUserDossier: (dossierId: string) => Promise<boolean>;
  fetchUserDossiers: (targetUserId?: string) => Promise<void>;
  selectedUserDossier: UserDossier | null;
  setSelectedUserDossier: (dossier: UserDossier | null) => void;

  // Certified-Pay State (User-Isolated Balances & Ledger)
  displayCurrency: string;
  setDisplayCurrency: (curr: string) => void;
  formatMoney: (amountInUsd: number, targetCurrency?: string) => string;
  convertAmountFromUsd: (amountInUsd: number, targetCurrency?: string) => number;
  convertCurrency: (amount: number, fromCurrency: string, toCurrency?: string) => number;
  formatCurrencyAmount: (amount: number, currencyCode?: string) => string;
  getTotalPortfolioInCurrency: (targetCurrency?: string) => { total: number; formatted: string; totalUsd: number };
  payTab: 'swap' | 'payment_link' | 'transfer' | 'receive' | 'history' | 'profile' | 'guarantee' | 'swan' | 'offramp';
  setPayTab: (tab: 'swap' | 'payment_link' | 'transfer' | 'receive' | 'history' | 'profile' | 'guarantee' | 'swan' | 'offramp') => void;
  showPayHubTour: boolean;
  setShowPayHubTour: (show: boolean) => void;
  balances: UserBalance[];
  currencies: Currency[];
  transactions: Transaction[];
  selectedReceipt: Receipt | null;
  setSelectedReceipt: (r: Receipt | null) => void;
  refreshPayData: () => Promise<void>;
  executeSwap: (fromCurr: string, toCurr: string, amount: number) => Promise<{ success: boolean; receipt?: Receipt; error?: string }>;
  executeTransfer: (recipientId: string, curr: string, amount: number, memo?: string) => Promise<{ success: boolean; receipt?: Receipt; error?: string }>;
  depositMarketPayout: (amount: number, currency: string) => Promise<{ success: boolean; receipt?: Receipt; error?: string }>;
  isCrossEnvConnected: boolean;
  lastSyncTime: string | null;

  // Payment Link System (Catalog & Onboarding Flow)
  userPaymentLinks: PaymentLink[];
  isGeneratingPaymentLink: boolean;
  generatePaymentLink: (amount?: number, memo?: string, currency?: string) => Promise<PaymentLink | null>;
  generate1000PaymentLink: (amountOrMemo?: number | string, memo?: string, currency?: string) => Promise<PaymentLink | null>;
  claimPaymentLink: (token: string, userId?: string) => Promise<boolean>;
  fetchUserPaymentLinks: (targetUserId?: string) => Promise<void>;
  fetchPaymentLinkDetails: (token: string) => Promise<PaymentLink | null>;
  pendingClaimToken: string | null;
  pendingClaimInfo: PaymentLink | null;
  claimedReward: {
    amount: number;
    currency: string;
    senderName: string;
    senderCode: string;
    receiptHash?: string;
  } | null;
  showClaimRewardModal: boolean;
  setShowClaimRewardModal: (show: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const SESSION_USER_ID_KEY = 'certified_active_user_id';
const SESSION_TOKEN_KEY = 'certified_session_token';
const DEFAULT_USER_ID = '';
const AUTO_WALKTHROUGH_STORAGE_KEY = 'certified_auto_walkthrough_enabled';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Navigation & UI
  const [module, setModule] = useState<ModuleType>('market');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showDataModal, setShowDataModal] = useState(false);
  const [showGoogleAuthModal, setShowGoogleAuthModal] = useState(false);
  const [showTutorialModal, setShowTutorialModal] = useState(false);
  const [showDesignSystemModal, setShowDesignSystemModal] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(1);
  const [isGeneratingChain, setIsGeneratingChain] = useState(false);

  // Interactive Walkthrough Tour State
  const [isWalkthroughActive, setIsWalkthroughActive] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(1);
  const [autoLaunchWalkthrough, setAutoLaunchWalkthroughState] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(AUTO_WALKTHROUGH_STORAGE_KEY);
        if (stored !== null) return stored === 'true';
      }
    } catch (_) {}
    return true; // Default auto-launch on startup
  });

  const setAutoLaunchWalkthrough = (enabled: boolean) => {
    setAutoLaunchWalkthroughState(enabled);
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(AUTO_WALKTHROUGH_STORAGE_KEY, enabled ? 'true' : 'false');
      }
    } catch (_) {}
  };

  const startWalkthrough = (step = 1) => {
    const validStep = Math.max(1, Math.min(12, step || 1));
    setWalkthroughStep(validStep);
    setTutorialStep(validStep);
    setIsWalkthroughActive(true);
  };

  const stopWalkthrough = () => {
    setIsWalkthroughActive(false);
  };

  const nextWalkthroughStep = () => {
    setWalkthroughStep(prev => {
      const next = Math.min(12, prev + 1);
      setTutorialStep(next);
      return next;
    });
  };

  const prevWalkthroughStep = () => {
    setWalkthroughStep(prev => {
      const p = Math.max(1, prev - 1);
      setTutorialStep(p);
      return p;
    });
  };

  const setTutorialStepAndWalkthrough = (step: number) => {
    const validStep = Math.max(1, Math.min(12, step));
    setTutorialStep(validStep);
    setWalkthroughStep(validStep);
  };

  const openTutorial = (step?: number) => {
    if (typeof step === 'number' && step >= 1 && step <= 12) {
      setTutorialStep(step);
      setWalkthroughStep(step);
    }
    setShowTutorialModal(true);
  };

  // Auto-launch interactive walkthrough on startup if enabled
  useEffect(() => {
    if (autoLaunchWalkthrough) {
      const timer = setTimeout(() => {
        setIsWalkthroughActive(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);
  const [chainResult, setChainResult] = useState<any | null>(null);

  // Active Session State (Per-Client Isolation)
  const [activeUserId, setActiveUserId] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(SESSION_USER_ID_KEY);
        if (stored && stored.trim() !== '') return stored.trim();
      }
    } catch (_) {}
    return DEFAULT_USER_ID;
  });

  const [sessionToken, setSessionToken] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem(SESSION_TOKEN_KEY);
        if (stored) return stored;
      }
    } catch (_) {}
    return '';
  });

  const [currentUser, setCurrentUser] = useState<CertifiedUser | null>(null);
  const [allUsers, setAllUsers] = useState<CertifiedUser[]>([]);

  // Market Catalog State (Global datasets with persistent local fallback)
  const [companies, setCompanies] = useState<Company[]>(() => {
    try {
      const cached = localStorage.getItem('certified_persisted_companies');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return [];
  });
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [skillCategories, setSkillCategories] = useState<CreativeSkillCategory[]>([]);
  const [skills, setSkills] = useState<CreativeSkill[]>([]);
  const [tasks, setTasks] = useState<CreativeTask[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);

  // User-Specific Workspace State (Isolated per user)
  const [marketPhase, setMarketPhase] = useState<MarketPhase>(0);
  const [marketView, setMarketView] = useState<MarketView>('workflow');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<CreativeSkill | null>(null);
  const [customDiscipline, setCustomDiscipline] = useState<string>('');
  const [generatedOpportunities, setGeneratedOpportunities] = useState<GeneratedOpportunity[]>([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState<GeneratedOpportunity | null>(null);
  const [projectBrief, setProjectBrief] = useState<ProjectBrief | null>(null);
  const [postStudioAsset, setPostStudioAsset] = useState<PostStudioAsset | null>(null);
  const [isGeneratingOpps, setIsGeneratingOpps] = useState(false);

  // User Dossiers (Saved Concepts Catalog)
  const [userDossiers, setUserDossiers] = useState<UserDossier[]>([]);
  const [selectedUserDossier, setSelectedUserDossier] = useState<UserDossier | null>(null);

  // User-Specific Pay & Ledger State (Default currency is $ USD)
  const [displayCurrency, setDisplayCurrencyState] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('certified_display_currency');
        if (stored) return stored;
      }
    } catch (_) {}
    return 'USD';
  });

  const setDisplayCurrency = (curr: string) => {
    setDisplayCurrencyState(curr);
    try {
      localStorage.setItem('certified_display_currency', curr);
    } catch (_) {}
  };

  // Official Forex & Native Token Exchange Rates based on current market parities (1 USD reference)
  // Reference FX snapshot (USD base, updated 25 Sep 2026). CTR remains a Certified native point.
  const OFFICIAL_USD_RATES: Record<string, number> = {
    USD: 1,
    AED: 3.6725,
    AFN: 64.531374,
    ALL: 80.467083,
    AMD: 363.256102,
    AOA: 925.465385,
    ARS: 1518.7415,
    AUD: 1.425481,
    AZN: 1.700001,
    BAM: 1.718549,
    BBD: 2,
    BDT: 122.901617,
    BGN: 1.718549,
    BHD: 0.376,
    BIF: 3009.68652,
    BND: 1.279844,
    BOB: 11.719574,
    BRL: 5.175224,
    BSD: 1,
    BTN: 96.014729,
    BWP: 13.861506,
    BYN: 3.035096,
    BZD: 2,
    CAD: 1.412849,
    CDF: 2305.026044,
    CHF: 0.827673,
    CLP: 962.564037,
    CNY: 6.717253,
    COP: 3264.540762,
    CRC: 453.412987,
    CUP: 24,
    CVE: 96.887675,
    CZK: 21.449687,
    DJF: 177.721,
    DKK: 6.573952,
    DZD: 133.86951,
    EGP: 51.695271,
    ERN: 15,
    ETB: 162.672934,
    EUR: 0.878683,
    FJD: 2.228479,
    GBP: 0.756444,
    GEL: 2.615639,
    GHS: 11.567306,
    GMD: 74.356088,
    GNF: 8790.848827,
    GTQ: 7.638394,
    GYD: 209.086098,
    HNL: 26.862493,
    HTG: 130.799796,
    HUF: 321.477045,
    IDR: 17907.213907,
    ILS: 3.045338,
    INR: 96.015075,
    IQD: 1308.959349,
    IRR: 1536627.294437,
    ISK: 121.349266,
    JMD: 158.031472,
    JOD: 0.709,
    JPY: 158.686572,
    KES: 129.489487,
    KGS: 87.470081,
    KHR: 4049.978473,
    KMF: 432.282332,
    KRW: 1368.604976,
    KWD: 0.308632,
    KZT: 442.659279,
    LAK: 22323.358814,
    LBP: 89500,
    LKR: 329.812449,
    LRD: 172.714483,
    LSL: 16.431365,
    LYD: 6.375085,
    MAD: 9.617225,
    MDL: 17.637083,
    MGA: 4389.151244,
    MKD: 53.729511,
    MMK: 2101.755178,
    MNT: 3594.269569,
    MRU: 40.235803,
    MUR: 47.749092,
    MVR: 15.443442,
    MWK: 1744.976034,
    MXN: 17.672855,
    MYR: 4.082814,
    MZN: 63.904337,
    NAD: 16.431365,
    NGN: 1327.932392,
    NIO: 36.83104,
    NOK: 9.502777,
    NPR: 153.623567,
    NZD: 1.766275,
    OMR: 0.384497,
    PAB: 1,
    PEN: 3.397195,
    PGK: 4.480682,
    PHP: 62.812802,
    PKR: 277.385539,
    PLN: 3.849843,
    PYG: 5930.440212,
    QAR: 3.64,
    RON: 4.638303,
    SAR: 3.75,
    RSD: 103.292365,
    RUB: 84.485696,
    RWF: 1478.460561,
    SBD: 8.009882,
    SCR: 14.4194,
    SDG: 511.441709,
    SEK: 9.917909,
    SGD: 1.279702,
    SLE: 24.613943,
    SOS: 571.475866,
    SRD: 37.903506,
    SSP: 5663.182152,
    STN: 21.527665,
    SYP: 121.779993,
    SZL: 16.431365,
    THB: 33.447329,
    TJS: 9.235901,
    TMT: 3.497978,
    TND: 2.953357,
    TOP: 2.386171,
    TRY: 48.894398,
    TTD: 6.799067,
    TWD: 31.825346,
    TZS: 2643.738394,
    UAH: 44.954765,
    UGX: 3843.269469,
    UYU: 40.160304,
    UZS: 11818.419528,
    VES: 855.6625,
    VND: 25950.539882,
    VUV: 118.235438,
    WST: 2.726815,
    XAF: 576.376442,
    XCD: 2.7,
    XOF: 576.376442,
    YER: 236.573578,
    ZAR: 16.431387,
    ZMW: 19.659658,
    ZWG: 26.6347,
    KPW: 900,
    FCFA: 576.376442,
    CTR: 0.576376442
  };

  const convertAmountFromUsd = useCallback((amountInUsd: number, targetCurrency?: string): number => {
    const target = (targetCurrency || displayCurrency).toUpperCase();
    const rate = OFFICIAL_USD_RATES[target] ?? 1.0;
    return amountInUsd * rate;
  }, [displayCurrency]);

  const convertCurrency = useCallback((amount: number, fromCurrency: string, toCurrency?: string): number => {
    const target = (toCurrency || displayCurrency).toUpperCase();
    const source = (fromCurrency || 'USD').toUpperCase();
    if (source === target) return amount;

    // Règle de parité absolue : 1 Point (CTR) = 1 000 FCFA / XAF / XOF
    if (source === 'CTR' && (target === 'FCFA' || target === 'XAF' || target === 'XOF')) {
      return amount * 1000;
    }
    if ((source === 'FCFA' || source === 'XAF' || source === 'XOF') && target === 'CTR') {
      return amount / 1000;
    }

    const fromRate = OFFICIAL_USD_RATES[source] ?? 1.0;
    const toRate = OFFICIAL_USD_RATES[target] ?? 1.0;
    // Convert source to USD base, then USD to target
    const amountInUsd = amount / fromRate;
    return amountInUsd * toRate;
  }, [displayCurrency]);

  const formatCurrencyAmount = useCallback((amount: number, currencyCode?: string): string => {
    const target = (currencyCode || displayCurrency).toUpperCase();
    if (target === 'CTR') return `${Math.round(amount).toLocaleString('fr-FR')} CTR`;
    if (target === 'FCFA' || target === 'XAF') return `${Math.round(amount).toLocaleString('fr-FR')} FCFA`;
    if (target === 'XOF') return `${Math.round(amount).toLocaleString('fr-FR')} CFA`;
    try {
      const zeroDecimal = new Set(['JPY', 'KRW', 'VND', 'UGX', 'RWF', 'CLP', 'PYG', 'VUV']);
      const locale = target === 'EUR' || target === 'CHF' ? 'fr-FR' : 'en-US';
      return new Intl.NumberFormat(locale, {
        style: 'currency', currency: target, currencyDisplay: 'symbol',
        minimumFractionDigits: zeroDecimal.has(target) ? 0 : 2,
        maximumFractionDigits: zeroDecimal.has(target) ? 0 : 2
      }).format(amount);
    } catch (_) {
      return `${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${target}`;
    }
  }, [displayCurrency]);
  const formatMoney = useCallback((amountInUsd: number, targetCurrency?: string): string => {
    const target = (targetCurrency || displayCurrency).toUpperCase();
    const converted = convertAmountFromUsd(amountInUsd, target);
    return formatCurrencyAmount(converted, target);
  }, [displayCurrency, convertAmountFromUsd, formatCurrencyAmount]);

  const [payTab, setPayTab] = useState<'swap' | 'payment_link' | 'transfer' | 'receive' | 'history' | 'profile' | 'guarantee' | 'swan' | 'offramp'>('swap');
  const [showPayHubTour, setShowPayHubTour] = useState<boolean>(false);
  const [balances, setBalances] = useState<UserBalance[]>([]);

  // Calculate total user portfolio value converted dynamically into any target currency (default: displayCurrency)
  const getTotalPortfolioInCurrency = useCallback((targetCurrency?: string): { total: number; formatted: string; totalUsd: number } => {
    const target = (targetCurrency || displayCurrency).toUpperCase();
    let sumUsd = 0;
    balances.forEach(b => {
      const code = (b.currency_code || 'USD').toUpperCase();
      // minor unit scaling: CTR, FCFA, XAF, JPY have 0 decimals; fiat currencies like USD, EUR, GBP have 2 decimals
      const divisor = (code === 'CTR' || code === 'FCFA' || code === 'XAF' || code === 'JPY') ? 1 : 100;
      const amount = typeof b.available_balance === 'number' && !isNaN(b.available_balance)
        ? b.available_balance
        : (b.balance_minor / divisor);
      const rateToUsd = OFFICIAL_USD_RATES[code] ?? 1.0;
      // Convert origin to USD
      sumUsd += (amount / rateToUsd);
    });

    const targetRate = OFFICIAL_USD_RATES[target] ?? 1.0;
    const convertedTotal = sumUsd * targetRate;
    return {
      total: convertedTotal,
      formatted: formatCurrencyAmount(convertedTotal, target),
      totalUsd: sumUsd
    };
  }, [balances, displayCurrency, formatCurrencyAmount]);

  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  const [isCrossEnvConnected, setIsCrossEnvConnected] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // 1000$ Payment Link State
  const [userPaymentLinks, setUserPaymentLinks] = useState<PaymentLink[]>([]);
  const [isGeneratingPaymentLink, setIsGeneratingPaymentLink] = useState(false);
  const [pendingClaimToken, setPendingClaimToken] = useState<string | null>(() => {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('certified_pending_claim_1000');
        if (stored) return stored;
      }
    } catch (_) {}
    return null;
  });
  const [pendingClaimInfo, setPendingClaimInfo] = useState<PaymentLink | null>(null);
  const [claimedReward, setClaimedReward] = useState<{
    amount: number;
    currency: string;
    senderName: string;
    senderCode: string;
    receiptHash?: string;
  } | null>(null);
  const [showClaimRewardModal, setShowClaimRewardModal] = useState(false);

  // Refs for stable session access in closures
  const activeUserIdRef = useRef(activeUserId);
  activeUserIdRef.current = activeUserId;
  const sessionTokenRef = useRef(sessionToken);
  sessionTokenRef.current = sessionToken;

  // Session-isolated authenticated fetch wrapper
  const authFetch = useCallback(async (url: string, options?: RequestInit): Promise<Response> => {
    const uid = activeUserIdRef.current;
    const token = sessionTokenRef.current;
    const customHeaders: Record<string, string> = {
      'x-certified-user-id': uid,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((options?.headers as Record<string, string>) || {})
    };
    return fetch(url, { ...options, headers: customHeaders });
  }, []);

  // Translations dictionary
  const t = (key: string, defaultText?: string): string => {
    if (language === 'fr') {
      const val = (translationsFr as any)[key];
      if (val) return val;
    } else if (language === 'en') {
      const val = (translationsEn as any)[key];
      if (val) return val;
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

  // Master Security Gate Protocol Constants & Persistence
  const SECURITY_UNLOCKED_STORAGE_KEY = 'certified_sec_unlocked_v2';
  const SECURITY_REMEMBER_DEVICE_KEY = 'certified_sec_remember_device_v2';
  const SECURITY_SAVED_MASTER_KEY = 'certified_sec_master_pwd_v2';
  const SECURITY_SESSION_TOKEN_KEY = 'certified_sec_token_v2';
  const MASTER_SECURITY_PASSWORD = 'y1905R3108@';
  const MASTER_NOTIFY_EMAIL = 'nsekewangjeanchristophe@gmail.com';

  const [isAppUnlocked, setIsAppUnlocked] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        const isUnlocked = localStorage.getItem(SECURITY_UNLOCKED_STORAGE_KEY);
        const rememberDevice = localStorage.getItem(SECURITY_REMEMBER_DEVICE_KEY);
        const savedKey = localStorage.getItem(SECURITY_SAVED_MASTER_KEY);
        // If remembered on mobile, desktop, or downloaded PWA, auto-unlock
        if (isUnlocked === 'true' && (rememberDevice === 'true' || savedKey === MASTER_SECURITY_PASSWORD)) {
          return true;
        }
      }
    } catch (_) {}
    return false;
  });
  const [isVerifyingSecurity, setIsVerifyingSecurity] = useState(false);
  const [securityUnlockInfo, setSecurityUnlockInfo] = useState<{ unlockedAt: string; notifyEmail: string } | null>(null);

  const unlockAppWithPassword = async (
    inputPassword: string,
    rememberDevice: boolean = true
  ): Promise<{ success: boolean; error?: string; message?: string }> => {
    setIsVerifyingSecurity(true);
    try {
      const cleanPassword = inputPassword.trim();
      const isValid = cleanPassword === MASTER_SECURITY_PASSWORD;

      if (!isValid) {
        setIsVerifyingSecurity(false);
        return { success: false, error: 'Mot de passe incorrect. Accès refusé.' };
      }

      // Collect device & browser telemetry
      const clientInfo = {
        platform: typeof window !== 'undefined' ? (navigator.platform || (navigator as any).userAgentData?.platform || navigator.userAgent) : 'Desktop/Mobile',
        isStandalonePwa: typeof window !== 'undefined' ? (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true) : false,
        screenResolution: typeof window !== 'undefined' ? `${window.screen?.width || 0}x${window.screen?.height || 0}` : 'N/A',
        language: typeof window !== 'undefined' ? navigator.language : 'fr',
        timezone: typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'Europe/Paris'
      };

      // Dispatch alert to backend server to send real email to nsekewangjeanchristophe@gmail.com
      let sessionToken = '';
      try {
        const res = await fetch('/api/security/unlock-notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            password: cleanPassword,
            clientInfo
          })
        });

        if (res.ok) {
          const data = await res.json();
          sessionToken = data.sessionToken || '';
        }
      } catch (networkErr) {
        console.warn('[Security Gate] Network alert warning (offline/standalone mode):', networkErr);
      }

      // Persist unlock state across mobile, desktop, and downloaded PWA
      if (typeof window !== 'undefined') {
        localStorage.setItem(SECURITY_UNLOCKED_STORAGE_KEY, 'true');
        if (sessionToken) {
          localStorage.setItem(SECURITY_SESSION_TOKEN_KEY, sessionToken);
        }
        if (rememberDevice) {
          localStorage.setItem(SECURITY_REMEMBER_DEVICE_KEY, 'true');
          localStorage.setItem(SECURITY_SAVED_MASTER_KEY, cleanPassword);
        } else {
          localStorage.removeItem(SECURITY_REMEMBER_DEVICE_KEY);
          localStorage.removeItem(SECURITY_SAVED_MASTER_KEY);
        }
      }

      setIsAppUnlocked(true);
      setSecurityUnlockInfo({
        unlockedAt: new Date().toISOString(),
        notifyEmail: MASTER_NOTIFY_EMAIL
      });

      addToast(
        'success',
        'Accès Déverrouillé',
        `Notification de sécurité transmise à ${MASTER_NOTIFY_EMAIL}`
      );

      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (_) {}

      setIsVerifyingSecurity(false);
      return {
        success: true,
        message: `Accès déverrouillé. Notification transmise à ${MASTER_NOTIFY_EMAIL}`
      };
    } catch (err: any) {
      setIsVerifyingSecurity(false);
      return { success: false, error: err.message || 'Erreur lors du déverrouillage' };
    }
  };

  const lockApp = async () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(SECURITY_SESSION_TOKEN_KEY);
      localStorage.removeItem(SECURITY_UNLOCKED_STORAGE_KEY);
      localStorage.removeItem(SECURITY_SESSION_TOKEN_KEY);
      try {
        if (token) {
          fetch('/api/security/lock', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token })
          }).catch(() => {});
        }
      } catch (_) {}
    }
    setIsAppUnlocked(false);
    addToast('info', 'Session Verrouillée', "L'application Certified a été reverrouillée avec succès.");
  };

  // Helper to load user-specific workspace state from localStorage
  const loadUserWorkspace = (userId: string) => {
    try {
      if (typeof window === 'undefined') return;
      const savedKey = `certified_workspace_${userId}`;
      const savedJson = localStorage.getItem(savedKey);
      if (savedJson) {
        const data = JSON.parse(savedJson);
        if (data.marketPhase) setMarketPhase(data.marketPhase);
        if (data.selectedCompany) setSelectedCompany(data.selectedCompany);
        if (data.selectedSkill) setSelectedSkill(data.selectedSkill);
        if (data.customDiscipline) setCustomDiscipline(data.customDiscipline);
        if (data.generatedOpportunities) setGeneratedOpportunities(data.generatedOpportunities);
        if (data.selectedOpportunity) setSelectedOpportunity(data.selectedOpportunity);
        if (data.projectBrief) setProjectBrief(data.projectBrief);
        if (data.postStudioAsset) setPostStudioAsset(data.postStudioAsset);
        if (data.userDossiers) setUserDossiers(data.userDossiers);
        if (data.payTab) {
          if (['swan', 'offramp', 'guarantee', 'swan_guide'].includes(data.payTab)) {
            setPayTab('swap');
          } else {
            setPayTab(data.payTab);
          }
        }
        if (data.marketView === 'mediatheque' || data.marketView === 'workflow') setMarketView(data.marketView);
        if (data.module === 'mediatheque') {
          setModule('market');
          setMarketView('mediatheque');
        } else if (data.module === 'market' || data.module === 'pay' || data.module === 'tutorial') {
          setModule(data.module);
        }
        return;
      }
    } catch (e) {
      console.warn('Workspace load notice:', e);
    }
    // Default initial workspace reset: always open on the Certified landing page.
    setMarketPhase(0);
    setSelectedOpportunity(null);
    setProjectBrief(null);
    setPostStudioAsset(null);
  };

  // Helper to persist user-specific workspace state to localStorage & user-scoped Firestore
  const persistUserWorkspace = (partialState: Record<string, any>) => {
    const uid = activeUserIdRef.current;
    if (!uid) return;
    try {
      if (typeof window !== 'undefined') {
        const savedKey = `certified_workspace_${uid}`;
        const currentSaved = localStorage.getItem(savedKey);
        const existingData = currentSaved ? JSON.parse(currentSaved) : {};
        const updated = { ...existingData, ...partialState, updated_at: new Date().toISOString() };
        localStorage.setItem(savedKey, JSON.stringify(updated));
      }

      // Cloud session writes are opt-in. Firestore free-tier exhaustion must never
      // prevent the application from loading or create a write request on every UI change.
      // Enable explicitly with VITE_ENABLE_FIRESTORE_SESSION_BACKUP=true.
      if (import.meta.env.VITE_ENABLE_FIRESTORE_SESSION_BACKUP === 'true' && currentUser?.id) {
        const userDocRef = doc(db, 'certified_user_sessions', currentUser.id);
        setDoc(
          userDocRef,
          {
            ...partialState,
            user_id: currentUser.id,
            user_name: currentUser.display_name,
            updated_at: new Date().toISOString()
          },
          { merge: true }
        ).catch(e => console.warn('User cloud backup notice:', e));
      }
    } catch (e) {
      console.warn('Workspace persist notice:', e);
    }
  };

  // Initial Data Fetch
  useEffect(() => {
    fetchMarketData();
    fetchPayDataForSession(activeUserId);
    fetchUserDossiers(activeUserId);
    loadUserWorkspace(activeUserId);
    handleDeepUrlParams();
  }, []);

  // Deep Link and URL Parameter Handler
  const handleDeepUrlParams = () => {
    try {
      if (typeof window === 'undefined') return;
      const urlParams = new URLSearchParams(window.location.search);
      const urlModule = urlParams.get('module') as ModuleType | null;
      const urlPayTab = urlParams.get('tab') as any;
      const urlPhase = urlParams.get('phase');
      const action = urlParams.get('action');

      if (urlModule === 'market' || urlModule === 'pay' || urlModule === 'tutorial') {
        setModule(urlModule);
      }
      if (urlPayTab) {
        if (!['swan', 'offramp', 'guarantee', 'swan_guide'].includes(urlPayTab)) {
          setPayTab(urlPayTab);
        } else {
          setPayTab('swap');
        }
      }
      if (urlPhase && !isNaN(Number(urlPhase))) {
        setMarketPhase(Number(urlPhase) as MarketPhase);
      }

      // Check for 1000$ payment claim link (?claim1000=pay1000_...)
      const claimToken = urlParams.get('claim1000') || urlParams.get('claim_link') || urlParams.get('claim');
      if (claimToken) {
        try {
          localStorage.setItem('certified_pending_claim_1000', claimToken);
        } catch (_) {}
        setPendingClaimToken(claimToken);
        fetchPaymentLinkDetails(claimToken);
      }

      if (action === 'confirm' || action === 'verified') {
        addToast('success', 'Lien Certifié Confirmé', 'Lien profond chargé avec succès dans votre session.');
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    } catch (e) {
      console.warn('URL parsing notice:', e);
    }
  };

  // Fetch Public Catalog Data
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
          setSelectedSkill(skillRes.skills[0]);
        }
      }
      if (taskRes.tasks) setTasks(taskRes.tasks);
      if (probRes.problems) setProblems(probRes.problems);
      if (missRes.missions) setMissions(missRes.missions);
      if (compRes.companies) {
        setCompanies(compRes.companies);
        try {
          if (Array.isArray(compRes.companies) && compRes.companies.length > 0) {
            localStorage.setItem('certified_persisted_companies', JSON.stringify(compRes.companies));
          }
        } catch (_) {}
        if (!selectedCompany && compRes.companies.length > 0) {
          setSelectedCompany(compRes.companies[0]);
        }
      }
    } catch (err) {
      console.error('Error loading market master catalog:', err);
    }
  };

  // Fetch User-Specific Financial & Profile Data
  const fetchPayDataForSession = async (targetUserId: string) => {
    try {
      const [meRes, currsRes, txsRes, usersRes] = await Promise.all([
        authFetch('/api/pay/me').then(r => r.json()),
        fetch('/api/pay/currencies').then(r => r.json()),
        authFetch(`/api/pay/history?user_id=${targetUserId}`).then(r => r.json()),
        fetch('/api/pay/users').then(r => r.json())
      ]);

      if (meRes.user) {
        setCurrentUser(meRes.user);
        setBalances(meRes.balances || []);
        if (meRes.token && !sessionTokenRef.current) {
          setSessionToken(meRes.token);
          try {
            localStorage.setItem(SESSION_TOKEN_KEY, meRes.token);
          } catch (_) {}
        }
      } else {
        setCurrentUser(null);
        setBalances([]);
      }
      if (currsRes.currencies) setCurrencies(currsRes.currencies);
      if (txsRes.transactions) setTransactions(txsRes.transactions);
      if (usersRes.users) setAllUsers(usersRes.users);
      setLastSyncTime(new Date().toLocaleTimeString());
      setIsCrossEnvConnected(true);
    } catch (err) {
      console.error('Error loading session financial data:', err);
      setIsCrossEnvConnected(false);
    }
  };

  const refreshPayData = async () => {
    await fetchPayDataForSession(activeUserIdRef.current);
  };

  // Navigation Setters with local session persistence
  const setModuleAndPersist = (m: ModuleType) => {
    setModule(m);
    persistUserWorkspace({ module: m });
  };

  const setMarketPhaseAndPersist = (p: MarketPhase) => {
    setMarketPhase(p);
    setMarketView('workflow');
    persistUserWorkspace({ marketPhase: p });
  };

  const setMarketViewAndPersist = (view: MarketView) => {
    setMarketView(view);
    persistUserWorkspace({ marketView: view });
  };

  const setPayTabAndPersist = (tab: 'swap' | 'payment_link' | 'transfer' | 'receive' | 'history' | 'profile' | 'guarantee' | 'swan') => {
    setPayTab(tab);
    persistUserWorkspace({ payTab: tab });
  };

  const setSelectedCompanyAndPersist = (c: Company | null) => {
    setSelectedCompany(c);
    if (c) persistUserWorkspace({ selectedCompany: c });
  };

  const setSelectedSkillAndPersist = (s: CreativeSkill | null) => {
    setSelectedSkill(s);
    if (s) persistUserWorkspace({ selectedSkill: s });
  };

  const setSelectedOpportunityAndPersist = (opp: GeneratedOpportunity | null) => {
    setSelectedOpportunity(opp);
    if (opp) persistUserWorkspace({ selectedOpportunity: opp });
  };

  // Google Login SSO Flow (Isolated to this browser instance)
  const loginWithGoogle = async (
    email: string = 'admin@certified.app',
    name: string = 'Certified',
    avatarUrl?: string,
    adminPassword?: string
  ) => {
    try {
      const res = await fetch('/api/auth/google-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          name,
          avatar_url: avatarUrl,
          admin_password: adminPassword
        })
      });
      const data = await res.json();
      if (data.success && data.user) {
        // Save isolated session locally
        setActiveUserId(data.user.id);
        activeUserIdRef.current = data.user.id;
        if (data.token) {
          setSessionToken(data.token);
          sessionTokenRef.current = data.token;
        }

        try {
          localStorage.setItem(SESSION_USER_ID_KEY, data.user.id);
          if (data.token) localStorage.setItem(SESSION_TOKEN_KEY, data.token);
        } catch (_) {}

        setCurrentUser(data.user);
        setBalances(data.balances || []);
        loadUserWorkspace(data.user.id);
        await fetchPayDataForSession(data.user.id);

        try {
          confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
        } catch (_) {}

        addToast(
          'success',
          'Session Google Active',
          `Connecté en tant que ${data.user.display_name} (${sanitizeEmailForDisplay(data.user.email)}). Session totalement isolée.`
        );
        return true;
      } else {
        addToast(
          'error',
          data.requires_admin_password ? 'Accès Administrateur Refusé' : 'Échec de connexion',
          data.error || 'Impossible de finaliser la connexion Google.'
        );
        return false;
      }
    } catch (err: any) {
      addToast('error', 'Erreur d’authentification', err.message);
      return false;
    }
  };

  // Email + Password Login or Sign Up Flow (Session-Isolated)
  const loginWithEmailPassword = async (
    email: string,
    password: string,
    displayName?: string,
    mode: 'login' | 'signup' = 'login'
  ): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/email-password-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          display_name: displayName,
          mode
        })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setActiveUserId(data.user.id);
        activeUserIdRef.current = data.user.id;
        if (data.token) {
          setSessionToken(data.token);
          sessionTokenRef.current = data.token;
        }

        try {
          localStorage.setItem(SESSION_USER_ID_KEY, data.user.id);
          if (data.token) localStorage.setItem(SESSION_TOKEN_KEY, data.token);
        } catch (_) {}

        setCurrentUser(data.user);
        setBalances(data.balances || []);
        loadUserWorkspace(data.user.id);
        await fetchPayDataForSession(data.user.id);

        try {
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
        } catch (_) {}

        addToast(
          'success',
          mode === 'signup' ? 'Compte Créé avec Succès' : 'Connexion Réussie',
          `Bienvenue ${data.user.display_name} (${data.user.code}). Vos avoirs et votre coffre sont actifs.`
        );
        return true;
      } else {
        addToast(
          'error',
          data.requires_admin_password ? 'Accès Administrateur Restreint' : 'Échec de connexion',
          data.error || 'Vérifiez vos identifiants de connexion.'
        );
        return false;
      }
    } catch (err: any) {
      addToast('error', 'Erreur serveur', err.message || 'Impossible de joindre le service d’authentification');
      return false;
    }
  };

  // Switch Active User (Session-Isolated)
  const switchUser = async (userId: string, adminPassword?: string) => {
    try {
      const res = await fetch('/api/auth/switch-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, admin_password: adminPassword })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setActiveUserId(data.user.id);
        activeUserIdRef.current = data.user.id;
        if (data.token) {
          setSessionToken(data.token);
          sessionTokenRef.current = data.token;
        }

        try {
          localStorage.setItem(SESSION_USER_ID_KEY, data.user.id);
          if (data.token) localStorage.setItem(SESSION_TOKEN_KEY, data.token);
        } catch (_) {}

        setCurrentUser(data.user);
        setBalances(data.balances || []);
        loadUserWorkspace(data.user.id);
        await fetchPayDataForSession(data.user.id);
        await fetchUserDossiers(data.user.id);

        addToast('info', 'Session Basculée', `Vous êtes maintenant connecté sur le compte ${data.user.display_name} (${data.user.code}).`);
        return true;
      } else {
        addToast(
          'error',
          data.requires_admin_password ? 'Accès Administrateur Refusé' : 'Erreur de basculement',
          data.error || 'Impossible de changer d’utilisateur.'
        );
        return false;
      }
    } catch (err: any) {
      addToast('error', 'Erreur de basculement', err.message);
      return false;
    }
  };

  // Create Custom Persona / Clean User Session
  const createCustomUser = async (userData: {
    display_name: string;
    email: string;
    code?: string;
    avatar_url?: string;
    role?: string;
  }) => {
    try {
      const res = await fetch('/api/auth/create-custom-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (data.success && data.user) {
        setActiveUserId(data.user.id);
        activeUserIdRef.current = data.user.id;
        if (data.token) {
          setSessionToken(data.token);
          sessionTokenRef.current = data.token;
        }

        try {
          localStorage.setItem(SESSION_USER_ID_KEY, data.user.id);
          if (data.token) localStorage.setItem(SESSION_TOKEN_KEY, data.token);
        } catch (_) {}

        setCurrentUser(data.user);
        setBalances(data.balances || []);
        loadUserWorkspace(data.user.id);
        await fetchPayDataForSession(data.user.id);
        await fetchUserDossiers(data.user.id);

        addToast('success', 'Nouveau Profil Créé', `Profil indépendant créé pour ${data.user.display_name} (${data.user.code}).`);
        return true;
      } else {
        addToast('error', 'Erreur de Création', data.error || 'Impossible de créer ce profil.');
        return false;
      }
    } catch (err: any) {
      addToast('error', 'Erreur Réseau', err.message);
      return false;
    }
  };

  // Logout cleanly to guest session
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (_) {}

    try {
      localStorage.removeItem(SESSION_USER_ID_KEY);
      localStorage.removeItem(SESSION_TOKEN_KEY);
    } catch (_) {}

    setActiveUserId('');
    activeUserIdRef.current = '';
    setSessionToken('');
    sessionTokenRef.current = '';
    setCurrentUser(null);
    setBalances([]);
    setTransactions([]);
    setUserDossiers([]);
    setSelectedUserDossier(null);

    addToast('info', 'Session Déconnectée', 'Vous êtes maintenant déconnecté. Aucune donnée factice n’est affichée.');
  };

  // Generate 100-row Opportunity Chain & Validate Engine
  const generateOpportunityChain = async () => {
    setIsGeneratingChain(true);
    try {
      const res = await authFetch('/api/market/generate-opportunity-chain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success) {
        setChainResult(data);
        await fetchMarketData();
        try {
          confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
        } catch (_) {}
        addToast(
          'success',
          'Base de 1000 Entreprises & Opportunités Sauvegardée',
          '1000 entreprises et opportunités générées et sauvegardées durablement dans la base de données (Cloud Firestore & Disque Local). Persistance garantie même après les mises à jour !'
        );
        return data;
      } else {
        addToast('error', 'Erreur de Génération', data.error || 'Impossible de générer la chaîne d’opportunités.');
        return null;
      }
    } catch (err: any) {
      addToast('error', 'Erreur Réseau', err.message);
      return null;
    } finally {
      setIsGeneratingChain(false);
    }
  };

  // Generate Fresh Creative Tasks for All 91 Creative Skills
  const generateAllSkillsTasks = async (companyId?: string) => {
    try {
      const res = await authFetch('/api/market/generate-all-skills-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company_id: companyId || selectedCompany?.id })
      });
      const data = await res.json();
      if (data.success && data.tasks) {
        setTasks(data.tasks);
        await fetchMarketData();
        addToast('success', 'Tâches Créatives Générées', `91 nouvelles tâches créatives générées pour l’ensemble des métiers.`);
        return data.tasks;
      } else {
        addToast('error', 'Erreur de Génération', data.error || 'Impossible de générer les tâches pour tous les métiers.');
        return null;
      }
    } catch (err: any) {
      addToast('error', 'Erreur Réseau', err.message);
      return null;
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
    addToast('success', 'Workbook Exporté', 'Téléchargement de CATALOG_VALIDATION_REPORT.xlsx en cours.');
  };

  // Generate 7 Specialized Opportunities (Isolated to current session)
  const generateOpportunities = async () => {
    if (!selectedCompany) {
      addToast('error', 'Sélectionnez une Entreprise', 'Veuillez sélectionner une entreprise avant de générer des opportunités.');
      return;
    }

    setIsGeneratingOpps(true);
    try {
      const res = await authFetch('/api/market/generate-opportunities', {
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
        persistUserWorkspace({ generatedOpportunities: data.opportunities });
        addToast('success', 'Opportunités Générées', `7 opportunités métier structurées pour ${selectedCompany.name}.`);
      } else {
        addToast('error', 'Erreur de Génération', data.error || 'Échec de la génération des opportunités.');
      }
    } catch (err: any) {
      addToast('error', 'Erreur Réseau', err.message);
    } finally {
      setIsGeneratingOpps(false);
    }
  };

  // Create Custom Company
  const createCustomCompany = async (formData: any): Promise<Company | null> => {
    try {
      const res = await authFetch('/api/market/companies/custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success && data.company) {
        setCompanies(prev => [data.company, ...prev]);
        setSelectedCompany(data.company);

        // Firestore company registration
        try {
          const compDocRef = doc(db, SHARED_COMPANIES_COLLECTION, data.company.id);
          await setDoc(compDocRef, { ...data.company, synced_at: new Date().toISOString() });
        } catch (fErr) {
          console.warn('Firestore company sync notice:', fErr);
        }

        persistUserWorkspace({ selectedCompany: data.company });
        addToast('success', 'Entreprise Créée', `${data.company.name} enregistrée avec succès.`);
        return data.company;
      } else {
        addToast('error', 'Échec de Création', data.error || 'Impossible d’enregistrer cette entreprise.');
        return null;
      }
    } catch (err: any) {
      addToast('error', 'Erreur', err.message);
      return null;
    }
  };

  // Load Project Brief (Phase 3)
  const loadProjectBrief = async (opp: GeneratedOpportunity) => {
    setSelectedOpportunity(opp);
    try {
      const res = await authFetch('/api/market/generate-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunity_id: opp.id,
          creator_name: currentUser?.display_name || 'Créateur Indépendant',
          creator_handle: currentUser ? `@${currentUser.username}` : '@creator'
        })
      });
      const data = await res.json();
      if (data.success && data.brief) {
        setProjectBrief(data.brief);
        setMarketPhase(3);
        await fetchUserDossiers();
        persistUserWorkspace({
          selectedOpportunity: opp,
          projectBrief: data.brief,
          marketPhase: 3
        });
      }
    } catch (err: any) {
      addToast('error', 'Erreur de Chargement du Brief', err.message);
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

      const res = await authFetch('/api/market/post-studio/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(asset)
      });
      const data = await res.json();
      if (data.success) {
        setPostStudioAsset(data.asset);
        persistUserWorkspace({ postStudioAsset: data.asset });
        addToast('success', 'Asset Scellé dans Post Studio', 'Identité visuelle et livrables prêts pour le règlement Phase 5.');
      }
    } catch (err: any) {
      addToast('error', 'Erreur de Sauvegarde Asset', err.message);
    }
  };

  // ==========================================
  // USER DOSSIERS (Personal Catalog Selections)
  // ==========================================

  // Fetch user dossiers for current user
  const fetchUserDossiers = async (targetUserId?: string) => {
    try {
      const uid = targetUserId || activeUserIdRef.current;
      const res = await authFetch(`/api/market/user-dossiers?user_id=${uid}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.dossiers)) {
        setUserDossiers(data.dossiers);
        persistUserWorkspace({ userDossiers: data.dossiers });
      }
    } catch (err) {
      console.warn('Error fetching user dossiers:', err);
    }
  };

  // Save selected concept as a User Dossier in user's catalog
  const saveOpportunityAsDossier = async (opp: GeneratedOpportunity, notes?: string): Promise<UserDossier | null> => {
    try {
      const res = await authFetch('/api/market/user-dossiers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunity: opp,
          notes: notes || '',
          status: 'saved'
        })
      });
      const data = await res.json();
      if (data.success && data.dossier) {
        setUserDossiers(prev => {
          const filtered = prev.filter(d => d.id !== data.dossier.id && d.opportunity_id !== opp.id);
          const next = [data.dossier, ...filtered];
          persistUserWorkspace({ userDossiers: next });
          return next;
        });
        addToast(
          'success',
          language === 'fr' ? 'Dossier Enregistré dans le Catalogue' : 'Dossier Saved in Catalog',
          language === 'fr'
            ? `Le concept "${opp.name}" a été ajouté à vos dossiers utilisateur.`
            : `The concept "${opp.name}" has been saved to your user dossiers catalog.`
        );
        return data.dossier;
      } else {
        addToast('error', 'Erreur', data.error || 'Impossible de sauvegarder le dossier.');
        return null;
      }
    } catch (err: any) {
      addToast('error', 'Erreur de Sauvegarde', err.message);
      return null;
    }
  };

  // Remove a User Dossier from catalog
  const removeUserDossier = async (dossierId: string): Promise<boolean> => {
    try {
      const res = await authFetch(`/api/market/user-dossiers/${dossierId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setUserDossiers(prev => {
          const next = prev.filter(d => d.id !== dossierId);
          persistUserWorkspace({ userDossiers: next });
          return next;
        });
        if (selectedUserDossier?.id === dossierId) {
          setSelectedUserDossier(null);
        }
        addToast(
          'info',
          language === 'fr' ? 'Dossier Supprimé' : 'Dossier Removed',
          language === 'fr' ? 'Le dossier a été retiré de votre catalogue.' : 'Dossier removed from your catalog.'
        );
        return true;
      }
      return false;
    } catch (err: any) {
      addToast('error', 'Erreur', err.message);
      return false;
    }
  };

  // Swap Currency Atomic ACID (Session-Isolated)
  const executeSwap = async (fromCurr: string, toCurr: string, amount: number) => {
    try {
      const res = await authFetch('/api/pay/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUser?.id || activeUserIdRef.current,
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
        try {
          confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
        } catch (_) {}
        addToast('success', 'Swap Exécuté', `Conversion atomique effectuée : ${amount} ${fromCurr} vers ${toCurr}.`);
        return { success: true, receipt: data.receipt };
      } else {
        addToast('error', 'Échec du Swap', data.error || 'Fonds insuffisants ou erreur de taux.');
        return { success: false, error: data.error };
      }
    } catch (err: any) {
      addToast('error', 'Erreur du Swap', err.message);
      return { success: false, error: err.message };
    }
  };

  // P2P Transfer Atomic ACID (Session-Isolated)
  const executeTransfer = async (recipientId: string, curr: string, amount: number, memo?: string) => {
    try {
      const res = await authFetch('/api/pay/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_id: currentUser?.id || activeUserIdRef.current,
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
        try {
          confetti({ particleCount: 75, spread: 80, origin: { y: 0.6 } });
        } catch (_) {}
        addToast('success', 'Transfert Réalisé', `Transfert instantané de ${amount} ${curr} envoyé à ${recipientId}.`);
        return { success: true, receipt: data.receipt };
      } else {
        addToast('error', 'Échec du Transfert', data.error || 'Impossible de finaliser le transfert.');
        return { success: false, error: data.error };
      }
    } catch (err: any) {
      addToast('error', 'Erreur de Transfert', err.message);
      return { success: false, error: err.message };
    }
  };

  // Market Payout Deposit (Phase 5 -> Pay bridge, Session-Isolated with Automatic 1-Click Retry)
  const depositMarketPayout = async (amount: number, currency: string) => {
    const targetUserId = currentUser?.id || activeUserIdRef.current;
    if (!targetUserId || !currentUser) {
      addToast(
        'error',
        'Vérification Google Requise',
        'Veuillez vous connecter avec votre compte Google avant de réclamer votre paiement afin d’assurer le versement direct sur votre compte.'
      );
      setShowGoogleAuthModal(true);
      return { success: false, error: 'Authentification Google requise avant le paiement.' };
    }
    const targetProjectId = projectBrief?.id || `proj_${Date.now()}`;
    const targetCompanyName = selectedCompany?.name || projectBrief?.company?.name || 'Entreprise Partenaire';
    const targetDeliverableTitle = selectedOpportunity?.name || projectBrief?.project_title || 'Livrable Projet Certifié';
    const safeAmount = Number(amount) > 0 ? Number(amount) : 4500;
    const safeCurrency = currency || 'USD';

    const payload = {
      user_id: targetUserId,
      project_id: targetProjectId,
      company_name: targetCompanyName,
      deliverable_title: targetDeliverableTitle,
      currency: safeCurrency,
      amount: safeAmount
    };

    // Attempt request with automatic immediate retry if needed to ensure 100% first-click success
    let lastError = 'Impossible de créditer le règlement.';
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const res = await authFetch('/api/pay/deposit-market-payout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setBalances(data.updated_balances || []);
            if (data.transaction) {
              setTransactions(prev => [data.transaction, ...prev]);
            }
            if (data.receipt) {
              setSelectedReceipt(data.receipt);
            }
            try {
              confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
            } catch (_) {}
            addToast('success', 'Règlement Déposé dans Certified-Pay', `Paiement de ${safeAmount} ${safeCurrency} crédité sur votre compte sans frais.`);
            return { success: true, receipt: data.receipt };
          } else {
            lastError = data.error || lastError;
          }
        } else {
          try {
            const errData = await res.json();
            if (errData.error) lastError = errData.error;
          } catch (_) {}
        }
      } catch (err: any) {
        lastError = err.message || lastError;
      }

      // If first attempt failed, brief pause then retry automatically once
      if (attempt === 1) {
        await new Promise(r => setTimeout(r, 200));
      }
    }

    addToast('error', 'Échec du Règlement', lastError);
    return { success: false, error: lastError };
  };

  // Fetch Payment Link Details
  const fetchPaymentLinkDetails = async (token: string): Promise<PaymentLink | null> => {
    try {
      const res = await fetch(`/api/pay/payment-link/${token}`);
      const data = await res.json();
      if (data.success && data.link) {
        setPendingClaimInfo(data.link);
        return data.link;
      }
    } catch (err) {
      console.warn('Notice fetching link details:', err);
    }
    return null;
  };

  // Fetch User Payment Links
  const fetchUserPaymentLinks = async (targetUserId?: string): Promise<void> => {
    const uid = targetUserId || currentUser?.id || activeUserIdRef.current;
    if (!uid) return;
    try {
      const res = await authFetch(`/api/pay/user-payment-links?user_id=${uid}`);
      const data = await res.json();
      if (data.success && data.links) {
        setUserPaymentLinks(data.links);
      }
    } catch (err) {
      console.warn('Notice fetching user links:', err);
    }
  };

  // Generate Payment Link with custom or default amount (Available in Catalog & Certified-Pay Hub)
  const generatePaymentLink = async (amount: number = 1000, memo?: string, currency: string = 'USD'): Promise<PaymentLink | null> => {
    if (!currentUser) {
      setShowGoogleAuthModal(true);
      addToast(
        'info',
        language === 'fr' ? 'Connexion Requise' : 'Login Required',
        language === 'fr'
          ? 'Vous devez être connecté pour générer un lien de paiement.'
          : 'You must be logged in to generate a payment link.'
      );
      return null;
    }

    const targetAmount = Math.max(1, Number(amount) || 1000);
    setIsGeneratingPaymentLink(true);
    try {
      const res = await authFetch('/api/pay/generate-payment-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_id: currentUser.id,
          amount: targetAmount,
          currency: currency || 'USD',
          memo
        })
      });
      const data = await res.json();
      setIsGeneratingPaymentLink(false);

      if (data.success && data.link) {
        setUserPaymentLinks(prev => [data.link, ...prev.filter(l => l.id !== data.link.id)]);
        if (data.updated_balances) {
          setBalances(data.updated_balances);
        }

        // Cross-environment cloud storage backup in Firestore if available
        try {
          await setDoc(doc(db, 'certified_payment_links', data.link.token), {
            ...data.link,
            syncedAt: new Date().toISOString()
          });
        } catch (_) {}

        addToast(
          'success',
          language === 'fr' ? `Lien de ${targetAmount} $ Généré !` : `$${targetAmount} Payment Link Generated!`,
          language === 'fr'
            ? `Copiez le lien et envoyez-le à n'importe qui. Les fonds seront crédités dès l'inscription ou la connexion !`
            : `Copy the link and send it to anyone. The funds will be credited upon sign-up or login!`
        );
        return data.link;
      } else {
        addToast('error', 'Erreur de génération', data.error || 'Impossible de créer le lien.');
        return null;
      }
    } catch (err: any) {
      setIsGeneratingPaymentLink(false);
      addToast('error', 'Erreur Réseau', err.message);
      return null;
    }
  };

  // Backwards-compatible alias for 1000$ or custom payment link
  const generate1000PaymentLink = async (amountOrMemo?: number | string, memo?: string, currency?: string): Promise<PaymentLink | null> => {
    if (typeof amountOrMemo === 'number') {
      return generatePaymentLink(amountOrMemo, memo, currency);
    }
    return generatePaymentLink(1000, amountOrMemo, currency);
  };

  // Claim 1000$ Payment Link
  const claimPaymentLink = async (token: string, userId?: string): Promise<boolean> => {
    const targetUserId = userId || currentUser?.id || activeUserIdRef.current;
    if (!targetUserId) {
      setShowGoogleAuthModal(true);
      return false;
    }

    try {
      const res = await authFetch('/api/pay/claim-payment-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          user_id: targetUserId
        })
      });
      const data = await res.json();

      if (data.success && data.link) {
        try {
          localStorage.removeItem('certified_pending_claim_1000');
        } catch (_) {}
        setPendingClaimToken(null);
        setPendingClaimInfo(null);

        // Update balances
        if (data.updated_balances) {
          setBalances(data.updated_balances);
        } else {
          await fetchPayDataForSession(targetUserId);
        }

        // Confetti celebration
        try {
          confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
        } catch (_) {}

        // Set claimed reward modal state
        setClaimedReward({
          amount: data.link.amount || 1000,
          currency: data.link.currency || 'USD',
          senderName: data.link.sender_name || 'Utilisateur Certifié',
          senderCode: data.link.sender_code || 'CR-XXXX',
          receiptHash: data.transaction?.receipt_hash || data.receipt?.receipt_hash
        });
        setShowClaimRewardModal(true);

        // Clean query parameter from address bar
        try {
          const cleanUrl = window.location.pathname;
          window.history.replaceState({}, document.title, cleanUrl);
        } catch (_) {}

        return true;
      } else {
        // Link might already be claimed or invalid
        if (data.error && data.error.includes('déjà été réclamé')) {
          try {
            localStorage.removeItem('certified_pending_claim_1000');
          } catch (_) {}
          setPendingClaimToken(null);
        }
        addToast('info', 'Lien de Paiement', data.error || 'Statut du lien vérifié.');
        return false;
      }
    } catch (err: any) {
      console.warn('Notice claiming link:', err);
      return false;
    }
  };

  // Reactive Effect: Handle pending claim token
  useEffect(() => {
    if (pendingClaimToken) {
      if (currentUser?.id) {
        // User is logged in -> instantly add 1000$ to their account
        claimPaymentLink(pendingClaimToken, currentUser.id);
      } else {
        // User not logged in -> open Google Auth / registration modal
        setShowGoogleAuthModal(true);
      }
    }
  }, [currentUser?.id, pendingClaimToken]);

  return (
    <AppContext.Provider
      value={{
        module,
        setModule: setModuleAndPersist,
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
        showTutorialModal,
        setShowTutorialModal,
        showDesignSystemModal,
        setShowDesignSystemModal,
        tutorialStep,
        setTutorialStep,
        openTutorial,
        isWalkthroughActive,
        walkthroughStep,
        autoLaunchWalkthrough,
        startWalkthrough,
        stopWalkthrough,
        nextWalkthroughStep,
        prevWalkthroughStep,
        setTutorialStepAndWalkthrough,
        setAutoLaunchWalkthrough,
        isGeneratingChain,
        chainResult,
        generateOpportunityChain,
        generateAllSkillsTasks,
        exportChainExcel,
        allUsers,
        currentUser,
        sessionToken,
        loginWithGoogle,
        loginWithEmailPassword,
        switchUser,
        createCustomUser,
        logout,
        marketPhase,
        setMarketPhase: setMarketPhaseAndPersist,
        marketView,
        setMarketView: setMarketViewAndPersist,
        companies,
        sectors,
        countries,
        skillCategories,
        skills,
        tasks,
        problems,
        missions,
        selectedCompany,
        setSelectedCompany: setSelectedCompanyAndPersist,
        selectedSkill,
        setSelectedSkill: setSelectedSkillAndPersist,
        customDiscipline,
        setCustomDiscipline,
        generatedOpportunities,
        setGeneratedOpportunities,
        selectedOpportunity,
        setSelectedOpportunity: setSelectedOpportunityAndPersist,
        projectBrief,
        setProjectBrief,
        postStudioAsset,
        setPostStudioAsset,
        isGeneratingOpps,
        generateOpportunities,
        createCustomCompany,
        loadProjectBrief,
        savePostStudioAsset,
        userDossiers,
        saveOpportunityAsDossier,
        removeUserDossier,
        fetchUserDossiers,
        selectedUserDossier,
        setSelectedUserDossier,
        displayCurrency,
        setDisplayCurrency,
        formatMoney,
        convertAmountFromUsd,
        convertCurrency,
        formatCurrencyAmount,
        getTotalPortfolioInCurrency,
        payTab,
        setPayTab: setPayTabAndPersist,
        showPayHubTour,
        setShowPayHubTour,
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
        lastSyncTime,
        userPaymentLinks,
        isGeneratingPaymentLink,
        generatePaymentLink,
        generate1000PaymentLink,
        claimPaymentLink,
        fetchUserPaymentLinks,
        fetchPaymentLinkDetails,
        pendingClaimToken,
        pendingClaimInfo,
        claimedReward,
        showClaimRewardModal,
        setShowClaimRewardModal,
        isAppUnlocked,
        unlockAppWithPassword,
        lockApp,
        isVerifyingSecurity,
        securityUnlockInfo
      }}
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
