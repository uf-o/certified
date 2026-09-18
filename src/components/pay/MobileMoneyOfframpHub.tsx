import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext.js';
import {
  Smartphone,
  ShieldCheck,
  Camera,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Zap,
  ArrowRight,
  Lock,
  Database,
  Terminal,
  Info,
  Sparkles,
  Phone,
  Wallet,
  Building2,
  Check,
  Copy
} from 'lucide-react';
import { OfframpSolutionConfig, OfframpWithdrawalResult } from '../../types.js';

export const MobileMoneyOfframpHub: React.FC = () => {
  const {
    language,
    currentUser,
    balances,
    refreshPayData,
    addToast
  } = useApp();

  const isFr = language === 'fr';

  // Solutions data from server or default fallback
  const [solutions, setSolutions] = useState<OfframpSolutionConfig[]>([
    {
      id: 1,
      key: 'busha',
      name: 'Busha Ramp',
      tagline: 'Mode Développeur Anonyme • Hosted Flow',
      kycMode: '100% dans l\'iFrame par Busha (Pièce d\'identité + Selfie vidéo)',
      kybRequirement: 'ZÉRO KYB (Configuration publique / sandbox sans compte marchand)',
      badge: 'Zero-KYB Sandbox',
      supportedNetworks: ['Orange Money', 'MTN MoMo', 'Wave', 'Airtel Money'],
      description: 'Solution hébergée d\'accès direct au Mobile Money en Afrique subsaharienne. Tunnel KYC 100% externalisé dans l\'iFrame sans stockage de PII par l\'application.',
      accentColor: '#10B981'
    },
    {
      id: 2,
      key: 'transfi',
      name: 'TransFi Embed',
      tagline: 'Mode "No-Account Integration" • 250+ Méthodes',
      kycMode: 'SDK de vérification biométrique intégré (Caméra requise)',
      kybRequirement: 'ZÉRO KYB (Mode d\'évaluation open-code sans structure juridique liée)',
      badge: 'Open-Code Embed',
      supportedNetworks: ['Orange Money', 'MTN MoMo', 'Wave', 'Airtel'],
      description: 'Intégration iFrame open-code avec contrôle biométrique natif. Compatible avec tous les opérateurs mobiles majeurs en Afrique.',
      accentColor: '#3B82F6'
    },
    {
      id: 3,
      key: 'fonbnk',
      name: 'Fonbnk P2P Pay',
      tagline: 'Réseau P2P Public • Hosted Pay Widget',
      kycMode: 'Pris en charge par le réseau de routage et agents locaux agréés Fonbnk',
      kybRequirement: 'ZÉRO KYB (Widget de paiement public sans documentation d\'entreprise)',
      badge: 'P2P Public Hosted',
      supportedNetworks: ['Orange Money', 'MTN MoMo', 'Wave', 'Airtel'],
      description: 'Réseau décentralisé de distribution de liquidité mobile money. Débit de points internes et distribution P2P instantanée.',
      accentColor: '#8B5CF6'
    },
    {
      id: 4,
      key: 'reloadly',
      name: 'Distribution Recharge & Data (Reloadly)',
      tagline: 'Distribution d\'Aide & Philanthropie • Payout Télécom Direct',
      kycMode: 'Automatique (Porté par la carte SIM déjà enregistrée de l\'utilisateur)',
      kybRequirement: 'ZÉRO KYB (Accès développeur & petits volumes de distribution philanthropique)',
      badge: 'Philanthropic Payout',
      supportedNetworks: ['Orange Forfait & Data', 'MTN MoMo Airtime', 'Wave', 'Airtel Africa'],
      description: 'Conversion directe des points virtuels en crédit de communication ou forfaits Mobile Data sans intermédiaire bancaire complexe.',
      accentColor: '#F59E0B'
    }
  ]);

  // Form State
  const [selectedSolutionId, setSelectedSolutionId] = useState<number>(1);
  const [pointsInput, setPointsInput] = useState<string>('5000');
  const [selectedNetwork, setSelectedNetwork] = useState<string>('Orange Money');
  const [phoneNumber, setPhoneNumber] = useState<string>('+237 6 99 00 11 22');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [activeTabMode, setActiveTabMode] = useState<'form' | 'iframe' | 'sql'>('form');

  // Withdrawal Result
  const [withdrawalResult, setWithdrawalResult] = useState<OfframpWithdrawalResult | null>(null);
  const [iframeSourceType, setIframeSourceType] = useState<'preview' | 'external'>('preview');
  const [copiedRef, setCopiedRef] = useState<boolean>(false);

  // User virtual balance
  const ctrBalanceObj = balances.find(b => b.currency_code === 'CTR');
  const availablePoints = ctrBalanceObj ? ctrBalanceObj.available_balance : 25000;

  // Selected solution details
  const selectedSolution = solutions.find(s => s.id === selectedSolutionId) || solutions[0];
  const parsedPoints = Math.max(0, parseInt(pointsInput, 10) || 0);
  const fiatEquivalent = parsedPoints * 1000; // Parité officielle: 1 point = 1000 FCFA / XAF

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Fetch official solutions from API on load
  useEffect(() => {
    fetch('/api/payhub/solutions')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.solutions) && data.solutions.length > 0) {
          setSolutions(data.solutions);
        }
      })
      .catch(err => console.warn('Using default offramp solutions config:', err));
  }, []);

  // Listen for postMessage from the iframe when payout completes
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'OFFRAMP_PAYOUT_COMPLETED') {
        addToast(
          'success',
          isFr ? 'Virement Mobile Money Confirmé !' : 'Mobile Money Payout Confirmed!',
          isFr
            ? `Paiement de ${Number(event.data.amount).toLocaleString()} FCFA complété avec succès (Réf: ${event.data.reference})`
            : `Payout of ${Number(event.data.amount).toLocaleString()} FCFA successfully completed (Ref: ${event.data.reference})`
        );
        refreshPayData();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [addToast, isFr, refreshPayData]);

  // Handle Withdrawal Submission
  const handleGenerateWithdrawal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (parsedPoints <= 0) {
      addToast('error', isFr ? 'Montant Invalide' : 'Invalid Amount', isFr ? 'Veuillez saisir un nombre de points supérieur à 0.' : 'Please enter an amount of points greater than 0.');
      return;
    }

    if (parsedPoints > availablePoints && currentUser?.id !== 'usr_superadmin') {
      addToast('error', isFr ? 'Solde Insuffisant' : 'Insufficient Balance', isFr ? `Vous possédez ${availablePoints.toLocaleString()} points (demandé: ${parsedPoints.toLocaleString()}).` : `You have ${availablePoints.toLocaleString()} points (requested: ${parsedPoints.toLocaleString()}).`);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/payhub/generer-retrait', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: currentUser?.id || 'usr_alex',
          pointsAConvertir: parsedPoints,
          solutionChoisie: selectedSolutionId,
          network: selectedNetwork,
          phoneNumber: phoneNumber.trim(),
          conversionRate: 1
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Erreur lors du traitement du retrait.');
      }

      setWithdrawalResult(data);
      setActiveTabMode('iframe');
      addToast(
        'success',
        isFr ? 'Retrait Généré avec Succès' : 'Withdrawal Successfully Initiated',
        isFr
          ? `Débit atomique de ${parsedPoints} points effectué. Le widget ${data.solution.name} est prêt pour le KYC.`
          : `Atomic debit of ${parsedPoints} points processed. The ${data.solution.name} widget is ready for KYC.`
      );
      await refreshPayData();
    } catch (err: any) {
      console.error('Erreur offramp:', err);
      addToast('error', isFr ? 'Échec du Retrait' : 'Withdrawal Failed', err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyRefToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Architecture & Compliance Header */}
      <div className="bg-gradient-to-r from-[#0F172A] to-[#1E293B] text-white p-6 sm:p-8 rounded-xl border border-[#334155] shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Smartphone className="w-56 h-56 text-blue-400" />
        </div>

        <div className="relative z-10 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[11px] font-mono font-bold uppercase tracking-wider rounded-full flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              ZÉRO KYB CERTIFIED
            </span>
            <span className="px-3 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/40 text-[11px] font-mono font-bold uppercase tracking-wider rounded-full flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              100% USER KYC IN-IFRAME
            </span>
            <span className="px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[11px] font-mono font-bold uppercase tracking-wider rounded-full flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" />
              TRANSACTION ATOMIQUE ACID
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase">
            {isFr ? 'Passerelle Off-Ramp Mobile Money' : 'Mobile Money Off-Ramp Gateway'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
            {isFr
              ? 'Convertissez la monnaie virtuelle interne et exclusive de votre compte CERTIFIED en liquidité Mobile Money locale (Orange Money, MTN MoMo, Wave, Airtel). La conformité légale et la vérification d\'identité de l\'utilisateur (Selfie + Pièce d\'identité) sont gérées à 100% de manière autonome dans le widget iFrame sans stockage de données personnelles par CERTIFIED.'
              : 'Convert the internal, non-crypto virtual currency of your CERTIFIED account into local Mobile Money liquidity (Orange Money, MTN MoMo, Wave, Airtel). Compliance and user identity checks (Selfie + ID card) are handled 100% in the iFrame without CERTIFIED storing any personal KYC data.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-300 border-t border-slate-700/80 pt-4">
            <div>
              <span className="text-slate-400 uppercase">Solde Virtuel Disponible :</span>{' '}
              <strong className="text-emerald-400 font-black text-sm">{availablePoints.toLocaleString()} CTR</strong>
            </div>
            <div className="hidden sm:block text-slate-600">•</div>
            <div>
              <span className="text-slate-400 uppercase">Parité de conversion :</span>{' '}
              <strong className="text-white">1 Point = 1 FCFA (XAF)</strong>
            </div>
            <div className="hidden sm:block text-slate-600">•</div>
            <div>
              <span className="text-slate-400 uppercase">Frais Réseau :</span>{' '}
              <strong className="text-emerald-400 font-bold">0.00% Frais garantis</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Selector & Controls (Left) + Interactive iFrame Display (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: 4 Solutions + Withdrawal Form (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* 1. Solution Chooser */}
          <div className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#0F172A] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-black flex items-center justify-center">1</span>
                {isFr ? 'Choisir la Solution Off-Ramp (4 Options)' : 'Select Off-Ramp Solution (4 Options)'}
              </h3>
              <span className="text-[10px] font-mono font-bold text-blue-600 uppercase">Mode Zéro-KYB</span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {solutions.map(sol => {
                const isSelected = selectedSolutionId === sol.id;
                return (
                  <button
                    key={sol.id}
                    type="button"
                    onClick={() => {
                      setSelectedSolutionId(sol.id);
                      if (withdrawalResult) {
                        setWithdrawalResult(null);
                        setActiveTabMode('form');
                      }
                    }}
                    className={`text-left p-3.5 rounded-lg border transition-all cursor-pointer relative ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 shadow-xs ring-1 ring-blue-500'
                        : 'border-[#E2E8F0] hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#0F172A]">{sol.name}</span>
                          <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            {sol.badge}
                          </span>
                        </div>
                        <div className="text-[11px] font-medium text-slate-600 mt-1">{sol.tagline}</div>
                      </div>
                      <div
                        className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5"
                        style={{ borderColor: isSelected ? sol.accentColor : '#CBD5E1', backgroundColor: isSelected ? sol.accentColor : 'transparent' }}
                      >
                        {isSelected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                      </div>
                    </div>

                    <div className="mt-2 text-[10px] text-slate-500 line-clamp-2">
                      {sol.description}
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-200/70 flex flex-wrap items-center justify-between text-[10px] font-mono text-slate-500">
                      <span className="text-blue-700 font-semibold">{sol.kycMode.split('(')[0]}</span>
                      <span className="text-emerald-700 font-bold">{sol.supportedNetworks.length} réseaux</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Amount and Mobile Money Details Form */}
          <form onSubmit={handleGenerateWithdrawal} className="bg-white border border-[#E2E8F0] p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#0F172A] flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-black flex items-center justify-center">2</span>
                {isFr ? 'Montant & Destination Mobile' : 'Amount & Mobile Destination'}
              </h3>
              <span className="text-[10px] font-mono font-bold text-emerald-600 uppercase">1 Pt = 1 FCFA</span>
            </div>

            {/* Points to convert */}
            <div>
              <div className="flex items-center justify-between mb-1.5 text-xs">
                <label className="font-bold text-[#0F172A] uppercase">
                  {isFr ? 'Points Virtuels CERTIFIED à Débiter :' : 'Virtual Points to Debit:'}
                </label>
                <span className="text-[11px] text-slate-500 font-mono">
                  Dispo : <strong className="text-slate-900">{availablePoints.toLocaleString()} CTR</strong>
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="100"
                  max={availablePoints}
                  value={pointsInput}
                  onChange={e => setPointsInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-hidden font-mono"
                  placeholder="Ex: 5000"
                  required
                />
                <div className="absolute right-3 top-2.5 text-xs font-black text-slate-400">
                  CTR
                </div>
              </div>

              {/* Quick Amount Buttons */}
              <div className="flex items-center gap-1.5 mt-2">
                {[1000, 2500, 5000, 10000].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setPointsInput(String(amt))}
                    className="flex-1 py-1 px-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-mono font-bold rounded cursor-pointer transition-colors"
                  >
                    {amt >= 1000 ? `${amt / 1000}k` : amt}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPointsInput(String(availablePoints))}
                  className="py-1 px-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-mono font-black rounded cursor-pointer transition-colors"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Real-Time Conversion Display */}
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono text-emerald-800 uppercase font-semibold">
                  {isFr ? 'Vous recevrez sur Mobile Money :' : 'You will receive on Mobile Money:'}
                </div>
                <div className="text-xl font-black text-emerald-700 font-mono tracking-tight mt-0.5">
                  {fiatEquivalent.toLocaleString()} FCFA
                </div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-0.5 text-[9px] font-mono font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded">
                  0% FRAIS
                </span>
                <div className="text-[9px] text-emerald-600 mt-1 font-mono">Devise : Franc CFA (XAF)</div>
              </div>
            </div>

            {/* Mobile Money Carrier / Network */}
            <div>
              <label className="block text-xs font-bold text-[#0F172A] uppercase mb-1.5">
                {isFr ? 'Opérateur Mobile Money Bénéficiaire :' : 'Beneficiary Mobile Money Operator:'}
              </label>
              <select
                value={selectedNetwork}
                onChange={e => setSelectedNetwork(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-hidden"
              >
                {selectedSolution.supportedNetworks.map(net => (
                  <option key={net} value={net}>
                    {net}
                  </option>
                ))}
              </select>
            </div>

            {/* Phone Number Input */}
            <div>
              <label className="block text-xs font-bold text-[#0F172A] uppercase mb-1.5">
                {isFr ? 'Numéro de Téléphone Mobile Money :' : 'Mobile Money Phone Number:'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder="+237 6 99 00 11 22 ou +225 07 00 11 22"
                  className="w-full px-3 py-2.5 pl-9 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-blue-600 focus:outline-hidden"
                  required
                />
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                {isFr
                  ? 'Compatible Cameroun, Côte d\'Ivoire, Sénégal, RDC, Gabon, Bénin, Togo, etc.'
                  : 'Supports Cameroon, Ivory Coast, Senegal, DRC, Gabon, Benin, Togo, etc.'}
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || parsedPoints <= 0}
              className="w-full py-3 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-black text-xs uppercase tracking-wider rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{isFr ? 'Transaction Atomique en cours...' : 'Processing Atomic Transaction...'}</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>{isFr ? `Débiter & Ouvrir le Widget ${selectedSolution.name}` : `Debit & Launch ${selectedSolution.name} Widget`}</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Interactive iFrame Widget Container (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Header Tab Switcher for the Output View */}
          <div className="bg-white border border-[#E2E8F0] p-3 rounded-xl shadow-xs flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTabMode('iframe')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTabMode === 'iframe'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>{isFr ? 'Widget iFrame Actif' : 'Active iFrame Widget'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTabMode('sql')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 ${
                  activeTabMode === 'sql'
                    ? 'bg-slate-900 text-emerald-400'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{isFr ? 'Journal Transaction SQL (ACID)' : 'SQL Transaction Log (ACID)'}</span>
              </button>
            </div>

            {withdrawalResult && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIframeSourceType(iframeSourceType === 'preview' ? 'external' : 'preview')}
                  className="px-2.5 py-1 text-[11px] font-mono font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-200 cursor-pointer"
                  title={isFr ? "Basculer entre le simulateur avec caméra et l'URL externe" : "Switch between camera simulator and external URL"}
                >
                  {iframeSourceType === 'preview' ? 'Mode Sandbox Interactif' : 'URL Externe Officielle'}
                </button>

                <a
                  href={withdrawalResult.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 text-[11px] font-mono font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded border border-blue-200 flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>{isFr ? 'Ouvrir plein écran' : 'Open external'}</span>
                </a>
              </div>
            )}
          </div>

          {/* Active View Content */}
          {activeTabMode === 'iframe' && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
              {withdrawalResult ? (
                <div>
                  {/* Status Bar */}
                  <div className="px-5 py-3 bg-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <strong className="text-emerald-400 font-mono uppercase">{withdrawalResult.solution.name} iFrame</strong>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-300 font-mono">
                        {withdrawalResult.montantFiaToReceive.toLocaleString()} FCFA ({withdrawalResult.pointsAConvertir} pts débités)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-slate-400">Réf : {withdrawalResult.reference}</span>
                      <button
                        type="button"
                        onClick={() => copyRefToClipboard(withdrawalResult.reference)}
                        className="p-1 text-slate-400 hover:text-white rounded cursor-pointer"
                        title="Copier la référence"
                      >
                        {copiedRef ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </div>

                  {/* Mandatory iFrame Configuration with allow="camera; payment" */}
                  <div className="relative w-full bg-slate-950 flex flex-col items-center justify-center min-h-[580px]">
                    <iframe
                      ref={iframeRef}
                      id="offramp-payout-iframe"
                      title={`${withdrawalResult.solution.name} Off-Ramp Widget`}
                      src={iframeSourceType === 'preview' ? withdrawalResult.previewUrl : withdrawalResult.url}
                      /* STRICT COMPLIANCE REQUIREMENT: allow="camera; payment" for KYC selfie & document recognition */
                      allow="camera; payment; microphone"
                      className="w-full h-[620px] border-0"
                    />
                  </div>

                  {/* iFrame Footer Note */}
                  <div className="p-4 bg-slate-50 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        {isFr
                          ? 'Vérification biométrique (Caméra / KYC) isolée dans le bac à sable de l\'iFrame. Zéro PII stockée.'
                          : 'Biometric verification (Camera / KYC) isolated within the iFrame sandbox. Zero PII stored.'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (iframeRef.current) {
                          iframeRef.current.src = iframeSourceType === 'preview' ? withdrawalResult.previewUrl : withdrawalResult.url;
                        }
                      }}
                      className="text-[11px] text-blue-600 hover:underline flex items-center gap-1 font-mono font-bold cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      {isFr ? 'Rafraîchir le widget' : 'Reload widget'}
                    </button>
                  </div>
                </div>
              ) : (
                /* Empty Placeholder before generating withdrawal */
                <div className="p-12 text-center flex flex-col items-center justify-center space-y-4 min-h-[480px]">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                    <Smartphone className="w-8 h-8" />
                  </div>

                  <div className="max-w-md space-y-1.5">
                    <h4 className="text-base font-bold text-slate-900">
                      {isFr ? 'Widget Prêt à Charger' : 'Widget Ready to Load'}
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {isFr
                        ? 'Sélectionnez l\'une des 4 solutions (Busha Ramp, TransFi, Fonbnk, Reloadly), saisissez le montant de points internes à convertir, puis cliquez sur "Débiter & Ouvrir le Widget". L\'iFrame apparaîtra instantanément avec les autorisations caméra pour le KYC.'
                        : 'Select one of the 4 solutions (Busha Ramp, TransFi, Fonbnk, Reloadly), enter the internal points to convert, and click "Debit & Launch Widget". The iFrame will appear with camera permissions for KYC.'}
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-slate-600">
                    <span className="px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200">Busha Ramp</span>
                    <span className="px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200">TransFi Embed</span>
                    <span className="px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200">Fonbnk P2P</span>
                    <span className="px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200">Reloadly Distribution</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SQL Audit Log View */}
          {activeTabMode === 'sql' && (
            <div className="bg-[#0b0f19] text-slate-200 border border-slate-800 rounded-xl p-5 shadow-xs font-mono text-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Database className="w-4 h-4" />
                  <span className="font-bold uppercase tracking-wider text-xs">Simulateur Transaction SQL Sécurisée (ACID)</span>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded text-[10px]">
                  ATOMIQUE & AUDITÉ
                </span>
              </div>

              {withdrawalResult?.sqlSimulation ? (
                <div className="space-y-1.5 text-[11px] bg-slate-950 p-4 rounded-lg border border-slate-800 overflow-x-auto">
                  {withdrawalResult.sqlSimulation.map((line, idx) => (
                    <div
                      key={idx}
                      className={
                        line.startsWith('--')
                          ? 'text-slate-500 italic'
                          : line.startsWith('BEGIN') || line.startsWith('COMMIT')
                          ? 'text-emerald-400 font-bold'
                          : line.startsWith('ROLLBACK')
                          ? 'text-rose-400 font-bold'
                          : line.startsWith('UPDATE')
                          ? 'text-amber-300'
                          : 'text-blue-300'
                      }
                    >
                      {line}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-slate-500 text-center py-8">
                  {isFr
                    ? 'Aucune transaction exécutée pour l\'instant. Générez un retrait pour inspecter la requête SQL atomique.'
                    : 'No transaction executed yet. Generate a withdrawal to inspect the atomic SQL queries.'}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-[11px]">
                <div className="bg-slate-900/80 p-3 rounded border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase">Garantie Transactionnelle</div>
                  <div className="text-white font-bold mt-1">ACID (Zero Data Loss)</div>
                </div>
                <div className="bg-slate-900/80 p-3 rounded border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase">Cryptomonnaie</div>
                  <div className="text-emerald-400 font-bold mt-1">AUCUNE (Points SQL purs)</div>
                </div>
                <div className="bg-slate-900/80 p-3 rounded border border-slate-800">
                  <div className="text-slate-500 text-[10px] uppercase">Vérification KYC</div>
                  <div className="text-blue-400 font-bold mt-1">100% Déportée en iFrame</div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
