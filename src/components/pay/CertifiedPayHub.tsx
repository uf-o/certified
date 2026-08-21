import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { SwapCard } from './SwapCard.js';
import { TransferCard } from './TransferCard.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  Zap,
  Send,
  QrCode,
  History,
  User,
  ShieldCheck,
  CreditCard,
  Copy,
  CheckCircle2,
  ExternalLink,
  Receipt as ReceiptIcon,
  Search,
  Filter,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Coins,
  Twitter,
  Instagram
} from 'lucide-react';
import { Transaction } from '../../types.js';

export const CertifiedPayHub: React.FC = () => {
  const {
    payTab,
    setPayTab,
    currentUser,
    balances,
    transactions,
    setSelectedReceipt,
    addToast
  } = useApp();

  const [historyFilter, setHistoryFilter] = useState<'ALL' | 'SWAP' | 'TRANSFER_P2P' | 'MARKET_PAYOUT'>('ALL');
  const [historySearch, setHistorySearch] = useState('');

  const ctrBalance = balances.find(b => b.currency_code === 'CTR')?.balance_formatted || '12,450';
  const usdBalance = balances.find(b => b.currency_code === 'USD')?.balance_formatted || '4,850.00';
  const eurBalance = balances.find(b => b.currency_code === 'EUR')?.balance_formatted || '1,200.00';
  const gbpBalance = balances.find(b => b.currency_code === 'GBP')?.balance_formatted || '850.00';

  const copyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    addToast('success', `${label} Copié`, `${text} a été copié dans le presse-papiers.`);
  };

  const filteredTransactions = transactions.filter(tx => {
    const matchesType = historyFilter === 'ALL' || tx.type === historyFilter;
    const matchesSearch =
      historySearch.trim() === '' ||
      tx.id.toLowerCase().includes(historySearch.toLowerCase()) ||
      tx.description.toLowerCase().includes(historySearch.toLowerCase()) ||
      (tx.recipient_identifier && tx.recipient_identifier.toLowerCase().includes(historySearch.toLowerCase())) ||
      (tx.receipt_number && tx.receipt_number.toLowerCase().includes(historySearch.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const handleOpenReceipt = async (receiptId: string) => {
    try {
      const res = await fetch(`/api/pay/receipts/${receiptId}`);
      const data = await res.json();
      if (data.receipt) {
        setSelectedReceipt(data.receipt);
      }
    } catch (err) {
      console.error('Error fetching receipt:', err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Balances & Vault Header Matrix */}
      <div className="bg-white text-[#0F172A] p-6 lg:p-8 shadow-sm border border-[#E2E8F0]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#E2E8F0] pb-6 mb-6">
          <div>
            <div className="flex items-center space-x-2 text-xs font-mono text-[#2563EB] uppercase tracking-widest mb-1.5 font-black">
              <OfficialCertificationBadge size="xs" />
              <span>GRAND LIVRE MULTI-DEVISES & SETTLEMENT CERTIFIED-PAY</span>
            </div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl lg:text-4xl font-display font-black text-[#0F172A] uppercase tracking-tighter">
                {currentUser?.display_name || 'Alexandre Laurent'}
              </h1>
              <span className="px-2.5 py-0.5 bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 text-xs font-mono font-black uppercase">
                @{currentUser?.username || 'alex.creator'}
              </span>
            </div>
            <div className="flex items-center space-x-3 text-xs font-mono text-[#64748B] mt-1 uppercase">
              <span>IDENTIFIANT CERTIFIED : <strong className="text-[#0F172A] font-bold">{currentUser?.code || 'CR-8842'}</strong></span>
              <span>•</span>
              <span className="text-[#2563EB] font-black">VÉRIFIÉ ACID TIER 1</span>
            </div>
          </div>

          {/* Guaranteed Fee Badge */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-center space-x-4">
            <OfficialCertificationBadge size="md" />
            <div>
              <div className="text-xs font-mono font-black text-[#0F172A] uppercase tracking-wider">GARANTIE CERTIFIED</div>
              <p className="text-[11px] font-mono text-[#64748B] leading-tight uppercase">
                0.00% Frais de Transaction • Finalité Instantanée
              </p>
            </div>
          </div>
        </div>

        {/* Currency Balances Bento Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
          <div className="bg-[#F8FAFC] p-4 border border-[#2563EB]/40 shadow-xs">
            <div className="text-[10px] text-[#2563EB] uppercase font-black">Points Natifs (CTR)</div>
            <div className="text-2xl font-display font-black text-[#2563EB] mt-1">
              {ctrBalance} <span className="text-xs text-[#2563EB]/70 font-normal">CTR</span>
            </div>
            <span className="text-[9px] text-[#64748B] uppercase font-semibold">1 CTR = $0.10 USD</span>
          </div>

          <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
            <div className="text-[10px] text-[#64748B] uppercase font-black">Dollar US (USD)</div>
            <div className="text-2xl font-display font-black text-[#0F172A] mt-1">
              ${usdBalance}
            </div>
            <span className="text-[9px] text-[#64748B] uppercase font-semibold">Réserve Principale</span>
          </div>

          <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
            <div className="text-[10px] text-[#64748B] uppercase font-black">Euro (EUR)</div>
            <div className="text-2xl font-display font-black text-[#0F172A] mt-1">
              €{eurBalance}
            </div>
            <span className="text-[9px] text-[#64748B] uppercase font-semibold">SEPA Instantané</span>
          </div>

          <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0]">
            <div className="text-[10px] text-[#64748B] uppercase font-black">Livre Sterling (GBP)</div>
            <div className="text-2xl font-display font-black text-[#0F172A] mt-1">
              £{gbpBalance}
            </div>
            <span className="text-[9px] text-[#64748B] uppercase font-semibold">FPS Settlement</span>
          </div>
        </div>
      </div>

      {/* Certified-Pay Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3 font-mono">
        {[
          { id: 'swap', label: 'Conversion Instantanée', icon: Zap },
          { id: 'transfer', label: 'Virement P2P', icon: Send },
          { id: 'receive', label: 'Recevoir & ID', icon: QrCode },
          { id: 'history', label: 'Grand Livre & Reçus', icon: History },
          { id: 'profile', label: 'Coffre Multi-Devises', icon: User },
          { id: 'guarantee', label: 'Garantie 0% Frais', icon: ShieldCheck }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = payTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setPayTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-white text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#2563EB]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Views */}
      {payTab === 'swap' && (
        <div className="py-2">
          <SwapCard />
        </div>
      )}

      {payTab === 'transfer' && (
        <div className="py-2">
          <TransferCard />
        </div>
      )}

      {payTab === 'receive' && (
        <div className="max-w-xl mx-auto bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-6">
          <div className="border-b border-[#E2E8F0] pb-4">
            <h2 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
              Recevoir des Fonds & Carte d'Identité
            </h2>
            <p className="text-xs font-mono text-[#64748B] mt-0.5 uppercase">
              Partagez votre handle ou code unique Certified pour recevoir des virements instantanés sans frais.
            </p>
          </div>

          {/* QR Code Graphic Representation */}
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-6 flex flex-col items-center justify-center space-y-3 text-center">
            <div className="w-48 h-48 bg-white p-3 border-2 border-[#2563EB] shadow-sm flex items-center justify-center relative">
              <svg viewBox="0 0 100 100" className="w-full h-full text-[#0F172A]" fill="currentColor">
                <rect x="5" y="5" width="25" height="25" fill="#0F172A" />
                <rect x="8" y="8" width="19" height="19" fill="white" />
                <rect x="11" y="11" width="13" height="13" fill="#2563EB" />
                
                <rect x="70" y="5" width="25" height="25" fill="#0F172A" />
                <rect x="73" y="8" width="19" height="19" fill="white" />
                <rect x="76" y="11" width="13" height="13" fill="#2563EB" />

                <rect x="5" y="70" width="25" height="25" fill="#0F172A" />
                <rect x="8" y="73" width="19" height="19" fill="white" />
                <rect x="11" y="76" width="13" height="13" fill="#2563EB" />

                <rect x="35" y="10" width="8" height="8" />
                <rect x="48" y="10" width="14" height="8" />
                <rect x="35" y="24" width="24" height="8" />
                <rect x="10" y="38" width="30" height="8" />
                <rect x="45" y="38" width="15" height="8" />
                <rect x="68" y="38" width="22" height="8" />
                <rect x="38" y="52" width="24" height="8" />
                <rect x="70" y="52" width="10" height="8" />
                <rect x="35" y="68" width="10" height="22" />
                <rect x="52" y="68" width="18" height="10" />
                <rect x="75" y="68" width="18" height="22" />
                <rect x="52" y="82" width="18" height="8" />
              </svg>
            </div>
            <span className="text-[11px] font-mono text-[#64748B] uppercase">Scannez pour effectuer un virement instantané</span>
          </div>

          {/* Copyable Identity Fields */}
          <div className="space-y-3 font-mono text-xs">
            <div>
              <label className="block text-[#64748B] uppercase font-bold mb-1">
                Votre Nom d'Utilisateur Certified :
              </label>
              <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#CBD5E1]">
                <span className="font-bold text-[#2563EB]">@{currentUser?.username || 'alex.creator'}</span>
                <button
                  onClick={() => copyText(`@${currentUser?.username || 'alex.creator'}`, 'Username')}
                  className="flex items-center space-x-1 text-white font-black uppercase bg-[#2563EB] hover:bg-[#1D4ED8] px-3 py-1 text-[10px] cursor-pointer"
                >
                  <Copy className="w-3 h-3 text-white" />
                  <span>Copier</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[#64748B] uppercase font-bold mb-1">
                Votre Code Identifiant Unique :
              </label>
              <div className="flex items-center justify-between p-3.5 bg-[#F8FAFC] border border-[#CBD5E1]">
                <span className="font-bold text-[#0F172A]">{currentUser?.code || 'CR-8842'}</span>
                <button
                  onClick={() => copyText(currentUser?.code || 'CR-8842', 'Code Identifiant')}
                  className="flex items-center space-x-1 text-[#0F172A] font-black uppercase bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#CBD5E1] px-3 py-1 text-[10px] cursor-pointer"
                >
                  <Copy className="w-3 h-3 text-[#2563EB]" />
                  <span>Copier</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {payTab === 'history' && (
        <div className="bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
                Grand Livre des Transactions & Reçus
              </h2>
              <p className="text-xs font-mono text-[#64748B] mt-0.5 uppercase">
                Chaque transaction est signée et archivée dans le catalogue immutable.
              </p>
            </div>

            <div className="flex items-center space-x-2 font-mono">
              {(['ALL', 'SWAP', 'TRANSFER_P2P', 'MARKET_PAYOUT'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setHistoryFilter(f)}
                  className={`px-3 py-1.5 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                    historyFilter === f
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] border border-[#CBD5E1]'
                  }`}
                >
                  {f === 'ALL' ? 'Tous' : f === 'TRANSFER_P2P' ? 'Virements' : f === 'SWAP' ? 'Swaps' : 'Paiements'}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div className="relative font-mono text-xs">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-[#94A3B8]" />
            <input
              type="text"
              value={historySearch}
              onChange={e => setHistorySearch(e.target.value)}
              placeholder="Rechercher par numéro de reçu, description ou destinataire..."
              className="w-full pl-10 pr-4 py-3 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          {/* Transactions List */}
          <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0]">
            {filteredTransactions.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-[#64748B] uppercase">
                Aucune transaction ne correspond à votre filtre.
              </div>
            ) : (
              filteredTransactions.map(tx => {
                const isPositive = tx.recipient_id === currentUser?.id && tx.type !== 'SWAP';
                return (
                  <div
                    key={tx.id}
                    onClick={() => tx.receipt_id && handleOpenReceipt(tx.receipt_id)}
                    className="p-4 hover:bg-[#F8FAFC] flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-9 h-9 border flex items-center justify-center shrink-0 ${
                          tx.type === 'MARKET_PAYOUT'
                            ? 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/30'
                            : tx.type === 'SWAP'
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : 'bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]'
                        }`}
                      >
                        {tx.type === 'SWAP' ? (
                          <Zap className="w-4 h-4 text-[#2563EB]" />
                        ) : isPositive ? (
                          <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-[#2563EB]" />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-display font-black text-[#0F172A] uppercase tracking-tight">
                            {tx.description}
                          </h4>
                          <span className="text-[9px] font-mono uppercase bg-[#F1F5F9] text-[#475569] px-1.5 py-0.5 border border-[#E2E8F0]">
                            {tx.type}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-[11px] font-mono text-[#64748B] mt-0.5">
                          <span>{new Date(tx.created_at).toLocaleString('fr-FR')}</span>
                          {tx.receipt_number && (
                            <>
                              <span>•</span>
                              <span className="text-[#2563EB] font-bold">REÇU #{tx.receipt_number}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <div className={`text-sm font-black ${isPositive ? 'text-emerald-600' : 'text-[#0F172A]'}`}>
                        {isPositive ? '+' : ''}{tx.amount.toLocaleString()} {tx.currency_code}
                      </div>
                      <div className="text-[10px] text-[#2563EB] font-bold uppercase flex items-center justify-end space-x-1">
                        <ReceiptIcon className="w-3 h-3" />
                        <span>Voir Reçu</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {payTab === 'profile' && (
        <div className="max-w-2xl mx-auto bg-white border border-[#E2E8F0] p-6 shadow-sm space-y-6 font-mono text-xs">
          <div className="border-b border-[#E2E8F0] pb-4">
            <h2 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
              Profil du Coffre-Fort & Multi-Devises
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5 uppercase">
              Gestion de votre identité et vos paramètres de règlement.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-2">
              <span className="text-[10px] text-[#64748B] uppercase font-bold">Titulaire du Compte</span>
              <div className="text-base font-display font-black text-[#0F172A]">{currentUser?.display_name}</div>
              <div className="text-[#64748B]">{currentUser?.email}</div>
            </div>

            <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-2">
              <span className="text-[10px] text-[#64748B] uppercase font-bold">Protocoles Actifs</span>
              <div className="flex items-center space-x-2 text-[#2563EB] font-bold">
                <OfficialCertificationBadge size="xs" />
                <span>Zero-Fee ACID Settlement Protocol (0% Platform Fee)</span>
              </div>
            </div>

            <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-3">
              <span className="text-[10px] text-[#64748B] uppercase font-bold">Réseaux Sociaux Officiels</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <a
                  href="https://x.com/certified_ply"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 bg-white hover:bg-[#2563EB] text-[#0F172A] hover:text-white border border-[#CBD5E1] hover:border-[#2563EB] transition-all font-bold group"
                >
                  <div className="flex items-center space-x-2">
                    <Twitter className="w-3.5 h-3.5 text-[#2563EB] group-hover:text-white" />
                    <span>X : @certified_ply</span>
                  </div>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>

                <a
                  href="https://www.instagram.com/certified.ply/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 bg-white hover:bg-[#2563EB] text-[#0F172A] hover:text-white border border-[#CBD5E1] hover:border-[#2563EB] transition-all font-bold group"
                >
                  <div className="flex items-center space-x-2">
                    <Instagram className="w-3.5 h-3.5 text-[#2563EB] group-hover:text-white" />
                    <span>Instagram : @certified.ply</span>
                  </div>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {payTab === 'guarantee' && (
        <div className="max-w-3xl mx-auto bg-white border border-[#E2E8F0] p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2 border-b border-[#E2E8F0] pb-6">
            <OfficialCertificationBadge size="lg" className="mx-auto" />
            <h2 className="text-3xl font-display font-black text-[#0F172A] uppercase tracking-tight mt-2">
              GARANTIE PROTOCOLE CERTIFIED
            </h2>
            <p className="text-xs font-mono text-[#2563EB] font-black uppercase tracking-widest">
              0.00% FRAIS DE TRANSACTION • SOUVERAINETÉ CRÉATIVE TOTALE
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
            <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-2">
              <div className="font-bold text-[#0F172A] uppercase text-sm">Zéro Frais Cachés</div>
              <p className="text-[#475569] leading-relaxed text-[11px]">
                100% de la valeur de vos missions vous revient. Aucun pourcentage, aucune commission sur les transferts P2P ou paiements d'entreprises.
              </p>
            </div>

            <div className="bg-[#F8FAFC] p-4 border border-[#E2E8F0] space-y-2">
              <div className="font-bold text-[#0F172A] uppercase text-sm">Preuve & Reçu Juridique</div>
              <p className="text-[#475569] leading-relaxed text-[11px]">
                Chaque opération génère un reçu officiel doté d'une cocarde crantée et d'un hachage de conformité pour vos déclarations fiscales.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
