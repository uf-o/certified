import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import { sanitizeEmailForDisplay } from '../../utils/sanitizeEmail.js';
import {
  CreditCard,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Building2,
  Lock,
  ExternalLink,
  Receipt as ReceiptIcon,
  RefreshCw,
  Coins,
  FileText,
  UserCheck
} from 'lucide-react';

export const Phase5GetPaid: React.FC = () => {
  const {
    projectBrief,
    selectedOpportunity,
    selectedCompany,
    currentUser,
    setShowGoogleAuthModal,
    setModule,
    setPayTab,
    depositMarketPayout,
    setMarketPhase,
    selectedReceipt,
    setSelectedReceipt,
    t,
    language
  } = useApp();

  const isFr = language === 'fr';

  const [isProcessing, setIsProcessing] = useState(false);
  const [payoutClaimed, setPayoutClaimed] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<'FCFA' | 'USD' | 'EUR' | 'CTR' | 'GBP' | 'CHF'>('FCFA');
  const [latestReceipt, setLatestReceipt] = useState<any | null>(null);

  const isUserAuthenticated = Boolean(currentUser && currentUser.id && currentUser.email);

  if (!projectBrief || !selectedOpportunity) {
    return (
      <div className="bg-white border border-[#E2E8F0] p-12 text-center shadow-sm font-mono">
        <CreditCard className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
        <h3 className="font-display font-black text-xl text-[#0F172A] uppercase tracking-tight">
          {isFr ? "Aucun Projet Vérifié pour le Règlement" : "No Verified Project for Settlement"}
        </h3>
        <p className="text-xs text-[#64748B] mt-1 uppercase">
          {isFr ? "Veuillez finaliser le cahier des charges et la validation du Post Studio au préalable." : "Please finalize specifications and Post Studio validation beforehand."}
        </p>
        <button
          onClick={() => setMarketPhase(1)}
          className="mt-4 px-5 py-2.5 bg-[#2563EB] text-white text-xs font-black uppercase tracking-wider shadow-sm cursor-pointer hover:bg-[#1D4ED8]"
        >
          {t('p5_back_to_p1', "Commencer à l'Étape 01")}
        </button>
      </div>
    );
  }

  // Calculate currency conversions based on base USD budget
  const getPayoutAmount = (curr: string) => {
    const baseUsd = projectBrief.budget_fiat || 4500;
    switch (curr) {
      case 'CTR':
        return projectBrief.budget_ctr || baseUsd * 10;
      case 'EUR':
        return Math.round(baseUsd * 0.92 * 100) / 100;
      case 'FCFA':
      case 'XAF':
        return Math.round(baseUsd * 605);
      case 'GBP':
        return Math.round(baseUsd * 0.79 * 100) / 100;
      case 'CHF':
        return Math.round(baseUsd * 0.88 * 100) / 100;
      case 'USD':
      default:
        return baseUsd;
    }
  };

  const payoutAmount = getPayoutAmount(selectedCurrency);

  const handleClaimPayout = async () => {
    if (isProcessing || payoutClaimed) return;
    if (!isUserAuthenticated) {
      setShowGoogleAuthModal(true);
      return;
    }
    setIsProcessing(true);
    try {
      const result = await depositMarketPayout(payoutAmount, selectedCurrency);
      if (result.success) {
        setPayoutClaimed(true);
        if (result.receipt) {
          setLatestReceipt(result.receipt);
        }
      }
    } catch (e) {
      console.error('Error claiming payout:', e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 font-mono">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-xs text-[#2563EB] uppercase tracking-widest mb-1.5 font-black">
              <OfficialCertificationBadge size="xs" />
              <span>{t('p5_header_tag', 'ÉTAPE 05 / 05 — RÈGLEMENT & VERSEMENT 0% FRAIS')}</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-display font-black text-[#0F172A] uppercase tracking-tighter leading-none">
              {isFr ? "RÈGLEMENT DU PROJET & VERSEMENT CRÉATEUR" : "PROJECT SETTLEMENT & CREATOR PAYOUT"}
            </h1>
            <p className="text-xs text-[#64748B] mt-1 uppercase">
              {isFr ? "ENTREPRISE :" : "ENTERPRISE:"} {projectBrief.company.name} • {isFr ? "PROJET :" : "PROJECT:"} {projectBrief.project_title}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-3.5 py-1.5 bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 text-xs font-black uppercase tracking-wider flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
              <span>{isFr ? "0.00% Frais • Débit Centralisé Superadmin" : "0.00% Fees • Superadmin Central Debit"}</span>
            </span>
          </div>
        </div>

        <p className="text-xs text-[#475569] leading-relaxed max-w-3xl">
          {isFr
            ? "Vos livrables ont été scellés. Cliquez sur « RÉCLAMER LE PAIEMENT SANS FRAIS » pour recevoir immédiatement votre versement dans la devise de votre choix. Les fonds sont directement débités depuis le compte de Certified, avec transfert légal de la propriété intellectuelle et émission d'une facture certifiée."
            : "Your deliverables have been sealed. Click 'CLAIM 0% FEE PAYOUT' to immediately receive your payout in the currency of your choice. Funds are directly debited from the Certified account, with legal intellectual property transfer and certified invoice."}
        </p>
      </div>

      {/* Main Payout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Settlement Calculation Card */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-6">
            <h3 className="font-display font-black text-xl text-[#0F172A] uppercase tracking-tight border-b border-[#E2E8F0] pb-4 flex items-center justify-between">
              <span>{isFr ? "Décompte Financier du Contrat" : "Financial Contract Breakdown"}</span>
              <span className="text-xs text-[#2563EB] bg-[#2563EB]/10 px-2.5 py-1 font-bold border border-[#2563EB]/30">
                {isFr ? "SÉQUESTRE VÉRIFIÉ ACID" : "ACID VERIFIED ESCROW"}
              </span>
            </h3>

            {/* Currency Choice */}
            <div className="text-xs space-y-2">
              <label className="block text-[#64748B] uppercase font-bold text-[10px]">
                {isFr ? "Sélectionner la Devise de Règlement (Paiement sans frais) :" : "Select Settlement Currency (0% fee payout):"}
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {(['FCFA', 'USD', 'EUR', 'CTR', 'GBP', 'CHF'] as const).map(curr => (
                  <button
                    key={curr}
                    onClick={() => setSelectedCurrency(curr)}
                    className={`py-2.5 px-3 border text-center transition-all cursor-pointer ${
                      selectedCurrency === curr
                        ? 'bg-[#2563EB] text-white border-[#2563EB] font-black shadow-xs'
                        : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <div className="font-bold text-xs">{curr}</div>
                    <div className="text-[9px] opacity-80 mt-0.5">
                      {curr === 'CTR' ? (isFr ? 'Natif' : 'Native') : curr === 'FCFA' ? 'Franc CFA' : curr}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Source Debtor Info (Certified) */}
            <div className="p-3.5 bg-blue-50/60 border border-blue-200 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-[#1E3A8A] font-bold">
                <span className="flex items-center space-x-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{isFr ? "Compte Émetteur & Débiteur Central :" : "Issuer & Central Debtor Account:"}</span>
                </span>
                <span className="px-2 py-0.5 bg-blue-100 text-[#1E3A8A] text-[10px] font-black border border-blue-300">
                  SUPERADMIN
                </span>
              </div>
              <div className="text-[11px] text-[#334155] grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1">
                <div>{isFr ? "Nom :" : "Name:"} <span className="font-bold text-[#0F172A]">Certified</span></div>
                <div>{isFr ? "Code :" : "Code:"} <span className="font-bold text-[#0F172A]">CR-9901</span></div>
                <div className="sm:col-span-2">Email: <span className="font-bold text-[#2563EB]">admin@certified.app</span></div>
              </div>
            </div>

            {/* Destination Beneficiary Account Verification (Google SSO) */}
            {isUserAuthenticated ? (
              <div className="p-4 bg-emerald-50/70 border border-emerald-300 text-xs space-y-2">
                <div className="flex items-center justify-between text-emerald-950 font-bold">
                  <span className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{isFr ? "Compte Bénéficiaire Vérifié (Votre Compte) :" : "Verified Beneficiary Account (Your Account):"}</span>
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-black border border-emerald-300 uppercase">
                    {isFr ? "Vérifié Google" : "Google Verified"}
                  </span>
                </div>
                <div className="text-[11px] text-emerald-900 grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1">
                  <div>{isFr ? "Bénéficiaire :" : "Beneficiary:"} <span className="font-bold text-[#0F172A]">{currentUser.display_name}</span></div>
                  <div>{isFr ? "Identifiant :" : "Identifier:"} <span className="font-bold text-[#0F172A]">{currentUser.code}</span></div>
                  <div className="sm:col-span-2">Email de réception: <span className="font-bold text-emerald-700">{sanitizeEmailForDisplay(currentUser.email)}</span></div>
                </div>
                <div className="text-[10px] text-emerald-700 font-semibold pt-1 border-t border-emerald-200">
                  {isFr
                    ? "✓ Le montant sera crédité instantanément et sans aucun frais sur ce compte personnel."
                    : "✓ Payout will be credited instantly with 0% fee directly to this personal account."}
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50 border border-amber-300 text-xs space-y-3">
                <div className="flex items-center space-x-2 text-amber-900 font-black uppercase tracking-wide">
                  <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{isFr ? "Vérification Requise Avant Paiement" : "Verification Required Before Payout"}</span>
                </div>
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  {isFr
                    ? "Pour assurer la traçabilité des fonds et garantir que le montant est versé sur votre compte personnel, veuillez vous connecter avec votre compte Google avant de réclamer votre paiement."
                    : "To guarantee fund security and verify that money is credited to your personal wallet, please authenticate via Google before claiming payout."}
                </p>
                <button
                  type="button"
                  onClick={() => setShowGoogleAuthModal(true)}
                  className="w-full py-2.5 px-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
                >
                  <div className="w-4 h-4 bg-white flex items-center justify-center p-0.5">
                    <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                  </div>
                  <span>{isFr ? "Se Connecter avec Google pour Débloquer le Versement" : "Sign in with Google to Unlock Payout"}</span>
                </button>
              </div>
            )}

            {/* Net Payout Computation */}
            <div className="bg-[#F8FAFC] p-5 border border-[#E2E8F0] space-y-3 text-xs">
              <div className="flex justify-between text-[#64748B]">
                <span>{isFr ? "Montant Brut des Honoraires :" : "Gross Compensation Amount:"}</span>
                <span className="text-[#0F172A] font-bold">
                  {payoutAmount.toLocaleString()} {selectedCurrency}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>{isFr ? "Frais de Transaction Protocolaires (0%) :" : "Protocol Transaction Fees (0%):"}</span>
                <span className="text-[#2563EB] font-bold">0.00 {selectedCurrency} ({isFr ? "0% Frais Garantis" : "0% Guaranteed Fees"})</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>{isFr ? "Frais d'Émission Facture & Reçu Légal :" : "Invoice & Legal Receipt Fee:"}</span>
                <span className="text-[#2563EB] font-bold">0.00 {selectedCurrency} ({isFr ? "Inclus" : "Included"})</span>
              </div>
              <div className="border-t border-[#E2E8F0] pt-3 flex justify-between items-baseline">
                <span className="font-bold text-[#0F172A] uppercase text-sm">{isFr ? "Montant Net Versé au Créateur :" : "Net Creator Payout Amount:"}</span>
                <span className="font-display font-black text-2xl text-[#2563EB]">
                  {payoutAmount.toLocaleString()} {selectedCurrency}
                </span>
              </div>
            </div>

            {/* Claim Action Button */}
            {!payoutClaimed ? (
              <button
                id="btn-claim-market-payout"
                onClick={handleClaimPayout}
                disabled={isProcessing}
                className="w-full py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Zap className={`w-4 h-4 text-white ${isProcessing ? 'animate-spin' : ''}`} />
                <span>
                  {isProcessing
                    ? (isFr ? 'Exécution du Virement ACID...' : 'Executing ACID Settlement...')
                    : isUserAuthenticated
                    ? t('p5_claim_btn', 'RÉCLAMER LE PAIEMENT SANS FRAIS')
                    : (isFr ? 'SE CONNECTER AVEC GOOGLE ET RÉCLAMER' : 'SIGN IN WITH GOOGLE & CLAIM PAYOUT')}
                </span>
              </button>
            ) : (
              <div className="bg-emerald-50 border border-emerald-300 p-5 text-emerald-900 text-xs space-y-3">
                <div className="flex items-center space-x-2 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span>{isFr ? "Paiement Réclamé & Crédité avec Succès !" : "Payment Claimed & Credited Successfully!"}</span>
                </div>
                <p className="text-emerald-800 text-[11px] leading-relaxed">
                  {isFr
                    ? `Le montant de ${payoutAmount.toLocaleString()} ${selectedCurrency} a été transféré sans frais depuis le compte de Certified (CR-9901) vers votre compte. La propriété intellectuelle a été légalement transférée à Certified et la facture a été scellée.`
                    : `The amount of ${payoutAmount.toLocaleString()} ${selectedCurrency} was transferred with 0% fee from the account of Certified (CR-9901) to your account. IP is transferred to Certified and invoice sealed.`}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    onClick={() => {
                      if (latestReceipt) {
                        setSelectedReceipt(latestReceipt);
                      }
                    }}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#0F172A] text-white font-bold uppercase text-[11px] cursor-pointer hover:bg-[#1E293B]"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{isFr ? "Voir la Facture & Reçu Certifié" : "View Invoice & Certified Receipt"}</span>
                  </button>
                  <button
                    onClick={() => {
                      setModule('pay');
                      setPayTab('history');
                    }}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 bg-[#2563EB] text-white font-bold uppercase text-[11px] cursor-pointer hover:bg-[#1D4ED8]"
                  >
                    <span>{isFr ? "Consulter le Grand Livre Pay Hub" : "View Pay Hub Ledger"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Instant Guarantee, IP Transfer & Certified Protocol */}
        <div className="lg:col-span-5 space-y-6">
          {/* IP Transfer Legal Notice Card */}
          <div className="bg-amber-50/70 border border-amber-300 p-6 shadow-sm space-y-3 text-xs">
            <div className="flex items-center space-x-2 text-amber-900 font-bold uppercase tracking-wide border-b border-amber-200 pb-2">
              <Lock className="w-4 h-4 text-amber-700" />
              <span>{isFr ? "Cession de Propriété Intellectuelle" : "Intellectual Property Transfer"}</span>
            </div>
            <p className="text-[11px] text-amber-950 leading-relaxed">
              {isFr
                ? "Toutes les entreprises générées et l'application appartiennent à Certified."
                : "All generated enterprises and the application belong to certified."}
            </p>
            <p className="text-[11px] text-amber-950 leading-relaxed">
              {isFr
                ? "Dès lors que le paiement est réclamé et effectué, l'intégralité des droits d'auteur, de propriété intellectuelle, de reproduction et d'exploitation commerciale de l'œuvre est transférée au Superadmin, et la facture officielle FAC-PI-... est scellée dans l'audit immutable."
                : "Upon claiming and settling payout, all copyright, IP rights, reproduction and commercial exploitation rights are transferred to the Superadmin, and the official FAC-PI-... invoice is sealed in the immutable audit log."}
            </p>
          </div>

          <div className="bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-4 text-xs">
            <div className="flex items-center space-x-2 border-b border-[#E2E8F0] pb-3">
              <OfficialCertificationBadge size="sm" />
              <h4 className="font-display font-black text-base text-[#0F172A] uppercase">
                {isFr ? "Garanties du Protocole" : "Protocol Guarantees"}
              </h4>
            </div>

            <div className="space-y-3 text-[#475569]">
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="font-bold text-[#0F172A] block uppercase text-[11px]">
                  {isFr ? "Règlement ACID Instantané" : "Instant ACID Settlement"}
                </span>
                <p className="text-[11px] leading-relaxed">
                  {isFr ? "Atomicité, cohérence et durabilité garanties. Virement instantané 24/7 sur le compte multi-devises." : "Atomicity, consistency and durability guaranteed. Instant 24/7 settlement."}
                </p>
              </div>

              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="font-bold text-[#0F172A] block uppercase text-[11px]">
                  {isFr ? "Facture & Preuve Juridique" : "Invoice & Legal Audit Proof"}
                </span>
                <p className="text-[11px] leading-relaxed">
                  {isFr ? "Facture conforme aux normes comptables et fiscales avec empreinte SHA-256 inaltérable." : "Compliant tax & accounting invoice with SHA-256 tamper-proof fingerprint."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
