import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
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
  Coins
} from 'lucide-react';

export const Phase5GetPaid: React.FC = () => {
  const {
    projectBrief,
    selectedOpportunity,
    selectedCompany,
    currentUser,
    setModule,
    setPayTab,
    depositMarketPayout,
    setMarketPhase
  } = useApp();

  const [isProcessing, setIsProcessing] = useState(false);
  const [payoutClaimed, setPayoutClaimed] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'EUR' | 'CTR'>('USD');

  if (!projectBrief || !selectedOpportunity) {
    return (
      <div className="bg-white border border-[#E2E8F0] p-12 text-center shadow-sm">
        <CreditCard className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
        <h3 className="font-display font-black text-xl text-[#0F172A] uppercase tracking-tight">Aucun Projet Vérifié pour le Règlement</h3>
        <p className="text-xs font-mono text-[#64748B] mt-1 uppercase">Veuillez finaliser le cahier des charges et la validation du Post Studio au préalable.</p>
        <button
          onClick={() => setMarketPhase(1)}
          className="mt-4 px-5 py-2.5 bg-[#2563EB] text-white text-xs font-black uppercase tracking-wider shadow-sm cursor-pointer hover:bg-[#1D4ED8]"
        >
          Commencer à l'Étape 01
        </button>
      </div>
    );
  }

  const payoutAmount = selectedCurrency === 'CTR' ? projectBrief.budget_ctr : projectBrief.budget_fiat;

  const handleClaimPayout = async () => {
    setIsProcessing(true);
    const result = await depositMarketPayout(payoutAmount, selectedCurrency);
    setIsProcessing(false);
    if (result.success) {
      setPayoutClaimed(true);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8F0] p-6 lg:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5 mb-5">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#2563EB] uppercase tracking-widest mb-1.5 font-black">
              <OfficialCertificationBadge size="xs" />
              <span>ÉTAPE 05 / 05 — RÈGLEMENT CERTIFIÉ INSTANTANÉ & PAYOUT</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-display font-black text-[#0F172A] uppercase tracking-tighter leading-none">
              RÈGLEMENT DU PROJET & VERSEMENT CRÉATEUR
            </h1>
            <p className="text-xs text-[#64748B] font-mono mt-1 uppercase">
              ENTREPRISE : {projectBrief.company.name} • PROJET : {projectBrief.project_title}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-3.5 py-1.5 bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 font-mono text-xs font-black uppercase tracking-wider flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
              <span>0.00% Frais de Plateforme Garantis</span>
            </span>
          </div>
        </div>

        <p className="text-xs font-mono text-[#475569] leading-relaxed max-w-3xl">
          Vos livrables et spécifications ont été vérifiés et scellés. Débloquez immédiatement les fonds séquestrés sur votre compte multi-devises Certified-Pay sans aucune déduction.
        </p>
      </div>

      {/* Main Payout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Settlement Calculation Card */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-6">
            <h3 className="font-display font-black text-xl text-[#0F172A] uppercase tracking-tight border-b border-[#E2E8F0] pb-4 flex items-center justify-between">
              <span>Décompte Financier du Contrat</span>
              <span className="text-xs font-mono text-[#2563EB] bg-[#2563EB]/10 px-2.5 py-1 font-bold border border-[#2563EB]/30">
                SÉQUESTRE VÉRIFIÉ
              </span>
            </h3>

            {/* Currency Choice */}
            <div className="font-mono text-xs space-y-2">
              <label className="block text-[#64748B] uppercase font-bold text-[10px]">
                Sélectionner la Devise de Règlement :
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['USD', 'EUR', 'CTR'] as const).map(curr => (
                  <button
                    key={curr}
                    onClick={() => setSelectedCurrency(curr)}
                    className={`py-3 px-4 border text-center transition-all cursor-pointer ${
                      selectedCurrency === curr
                        ? 'bg-[#2563EB] text-white border-[#2563EB] font-black shadow-xs'
                        : 'bg-[#F8FAFC] text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <div className="font-bold text-sm">{curr}</div>
                    <div className="text-[10px] opacity-80 mt-0.5">
                      {curr === 'CTR' ? 'Jeton Natif' : curr === 'USD' ? 'Dollar US' : 'Euro'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Net Payout Computation */}
            <div className="bg-[#F8FAFC] p-5 border border-[#E2E8F0] space-y-3 font-mono text-xs">
              <div className="flex justify-between text-[#64748B]">
                <span>Montant Brut des Honoraires :</span>
                <span className="text-[#0F172A] font-bold">
                  {selectedCurrency === 'CTR'
                    ? `${projectBrief.budget_ctr.toLocaleString()} CTR`
                    : `$${projectBrief.budget_fiat.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Frais de Transaction Protocolaires (0%) :</span>
                <span className="text-[#2563EB] font-bold">$0.00 (Gratuit)</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Frais d'Émission du Reçu :</span>
                <span className="text-[#2563EB] font-bold">$0.00 (Inclus)</span>
              </div>
              <div className="border-t border-[#E2E8F0] pt-3 flex justify-between items-baseline">
                <span className="font-bold text-[#0F172A] uppercase text-sm">Montant Net Versé :</span>
                <span className="font-display font-black text-2xl text-[#2563EB]">
                  {selectedCurrency === 'CTR'
                    ? `${projectBrief.budget_ctr.toLocaleString()} CTR`
                    : `$${projectBrief.budget_fiat.toLocaleString()}`}
                </span>
              </div>
            </div>

            {/* Claim Action Button */}
            {!payoutClaimed ? (
              <button
                id="btn-claim-market-payout"
                onClick={handleClaimPayout}
                disabled={isProcessing}
                className="w-full py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-black text-sm uppercase tracking-wider shadow-sm flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Zap className={`w-4 h-4 text-white ${isProcessing ? 'animate-spin' : ''}`} />
                <span>
                  {isProcessing ? 'Exécution du Virement ACID...' : 'RÉCLAMER LE PAIEMENT SANS FRAIS'}
                </span>
              </button>
            ) : (
              <div className="bg-emerald-50 border border-emerald-300 p-4 text-emerald-900 font-mono text-xs space-y-2">
                <div className="flex items-center space-x-2 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  <span>Fonds Crédités avec Succès sur votre Compte !</span>
                </div>
                <p className="text-emerald-800 text-[11px]">
                  La transaction est enregistrée dans le grand livre immutable. Un reçu officiel téléchargeable a été généré.
                </p>
                <button
                  onClick={() => {
                    setModule('pay');
                    setPayTab('history');
                  }}
                  className="mt-2 inline-flex items-center space-x-1.5 px-4 py-2 bg-[#2563EB] text-white font-bold uppercase text-[11px] cursor-pointer hover:bg-[#1D4ED8]"
                >
                  <span>Consulter le Grand Livre Pay Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Instant Guarantee & Certified Protocol */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-4 font-mono text-xs">
            <div className="flex items-center space-x-2 border-b border-[#E2E8F0] pb-3">
              <OfficialCertificationBadge size="sm" />
              <h4 className="font-display font-black text-base text-[#0F172A] uppercase">
                Garantie Protocol Certified
              </h4>
            </div>

            <div className="space-y-3 text-[#475569]">
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="font-bold text-[#0F172A] block uppercase text-[11px]">
                  Règlement ACID Instantané
                </span>
                <p className="text-[11px] leading-relaxed">
                  Chaque transaction garantit l'atomicité, la cohérence, l'isolation et la durabilité pour un virement sans délai.
                </p>
              </div>

              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="font-bold text-[#0F172A] block uppercase text-[11px]">
                  Reçu & Preuve Juridique
                </span>
                <p className="text-[11px] leading-relaxed">
                  Reçu certifié horodaté conforme aux standards comptables internationaux des industries culturelles et créatives.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
