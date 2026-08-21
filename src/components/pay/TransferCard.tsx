import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  Send,
  UserCheck,
  UserX,
  Search,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { CertifiedUser } from '../../types.js';

export const TransferCard: React.FC = () => {
  const { balances, currencies, executeTransfer, addToast } = useApp();

  const [recipientQuery, setRecipientQuery] = useState('@elena.design');
  const [verifiedRecipient, setVerifiedRecipient] = useState<CertifiedUser | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [transferAmount, setTransferAmount] = useState('250.00');
  const [memo, setMemo] = useState('Creative design sprint milestone settlement');
  const [isExecuting, setIsExecuting] = useState(false);

  // Available balance for chosen currency
  const balanceObj = balances.find(b => b.currency_code === selectedCurrency);
  const availableBal = balanceObj
    ? selectedCurrency === 'CTR' ? balanceObj.balance_minor : balanceObj.balance_minor / 100
    : 0;

  // Search recipient
  const handleLookup = async () => {
    if (!recipientQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`/api/pay/lookup?query=${encodeURIComponent(recipientQuery.trim())}`);
      const data = await res.json();
      if (data.found && data.user) {
        setVerifiedRecipient(data.user);
      } else {
        setVerifiedRecipient(null);
      }
    } catch (err) {
      console.error('Error looking up recipient:', err);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    handleLookup();
  }, [recipientQuery]);

  const handleExecute = async () => {
    if (!verifiedRecipient) {
      addToast('error', 'Destinataire Non Vérifié', 'Veuillez saisir un nom d\'utilisateur ou un code valide.');
      return;
    }

    const numAmt = Number(transferAmount);
    if (isNaN(numAmt) || numAmt <= 0) {
      addToast('error', 'Montant Invalide', 'Veuillez saisir un montant de transfert valide.');
      return;
    }

    if (numAmt > availableBal) {
      addToast('error', 'Solde Insuffisant', `Vous ne disposez que de ${availableBal.toLocaleString()} ${selectedCurrency}.`);
      return;
    }

    setIsExecuting(true);
    await executeTransfer(verifiedRecipient.id, selectedCurrency, numAmt, memo);
    setIsExecuting(false);
  };

  return (
    <div className="bg-white border border-[#E2E8F0] shadow-sm max-w-xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex items-center space-x-1.5 text-xs font-mono text-[#2563EB] font-black uppercase tracking-widest mb-1">
            <OfficialCertificationBadge size="xs" />
            <span>Moteur de Virement Peer-to-Peer</span>
          </div>
          <h2 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
            Virement Global Sans Frais
          </h2>
        </div>

        <span className="px-2.5 py-1 bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 text-[10px] font-mono font-black uppercase">
          0% Frais
        </span>
      </div>

      {/* Recipient Lookup Field */}
      <div className="space-y-2 font-mono text-xs">
        <label className="block uppercase font-black text-[#475569]">
          Destinataire (Nom d'utilisateur ou Code Certified) :
        </label>
        <div className="relative">
          <input
            type="text"
            value={recipientQuery}
            onChange={e => setRecipientQuery(e.target.value)}
            placeholder="@username ou CR-XXXX"
            className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
          />
          <button
            onClick={handleLookup}
            className="absolute right-2 top-2 px-3 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black uppercase text-[10px] cursor-pointer"
          >
            Vérifier
          </button>
        </div>

        {/* Quick select demo recipients */}
        <div className="flex items-center space-x-2 pt-1">
          <span className="text-[10px] text-[#64748B] uppercase">Sélection rapide :</span>
          {['@elena.design', '@marcus.architect', '@sophie.audio', 'CR-9921'].map(id => (
            <button
              key={id}
              onClick={() => setRecipientQuery(id)}
              className="text-[10px] bg-[#F1F5F9] hover:bg-[#2563EB]/10 hover:text-[#2563EB] text-[#475569] px-2 py-0.5 border border-[#CBD5E1] cursor-pointer uppercase"
            >
              {id}
            </button>
          ))}
        </div>

        {/* Recipient verification card */}
        {verifiedRecipient ? (
          <div className="mt-2 bg-[#F8FAFC] border border-[#2563EB]/40 p-3.5 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-[#2563EB] text-white flex items-center justify-center font-black text-xs font-display">
                {(verifiedRecipient.display_name || verifiedRecipient.username || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="font-display font-black text-sm text-[#0F172A] uppercase">{verifiedRecipient.display_name}</span>
                  <OfficialCertificationBadge size="xs" />
                </div>
                <div className="text-[10px] text-[#64748B] uppercase">
                  @{verifiedRecipient.username} • ID : {verifiedRecipient.code}
                </div>
              </div>
            </div>
            <span className="text-[9px] font-black uppercase bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 px-2 py-0.5">
              Membre Vérifié
            </span>
          </div>
        ) : (
          <div className="mt-2 bg-amber-50 border border-amber-300 p-3 text-xs text-amber-800 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-mono text-[11px] uppercase">Aucun membre trouvé pour « {recipientQuery} ». Essayez @elena.design</span>
          </div>
        )}
      </div>

      {/* Currency & Amount */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 font-mono">
        <div className="sm:col-span-8 space-y-1">
          <label className="block text-xs uppercase font-black text-[#475569]">Montant du Virement :</label>
          <input
            type="number"
            value={transferAmount}
            onChange={e => setTransferAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#CBD5E1] text-2xl font-display font-black text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
          />
          <div className="text-[10px] text-[#64748B] flex justify-between pt-1 uppercase">
            <span>Disponible : {availableBal.toLocaleString()} {selectedCurrency}</span>
            <button
              onClick={() => setTransferAmount(availableBal.toString())}
              className="text-[#2563EB] hover:underline font-black cursor-pointer"
            >
              MAX
            </button>
          </div>
        </div>

        <div className="sm:col-span-4 space-y-1">
          <label className="block text-xs uppercase font-black text-[#475569]">Devise :</label>
          <select
            value={selectedCurrency}
            onChange={e => setSelectedCurrency(e.target.value)}
            className="w-full px-3 py-3.5 bg-white border border-[#CBD5E1] text-xs font-mono font-black text-[#0F172A] focus:border-[#2563EB] cursor-pointer"
          >
            {currencies.map(c => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Memo Field */}
      <div className="space-y-1 font-mono">
        <label className="block text-xs uppercase font-black text-[#475569]">Motif / Référence du Virement :</label>
        <input
          type="text"
          value={memo}
          onChange={e => setMemo(e.target.value)}
          placeholder="Ex: Règlement Sprint Design Créatif"
          className="w-full px-4 py-3 bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
        />
      </div>

      {/* Zero Fee Guarantee Notice */}
      <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono space-y-1 text-[#475569]">
        <div className="flex items-center justify-between">
          <span className="text-[#64748B] uppercase">Vitesse de Règlement :</span>
          <span className="font-black text-[#2563EB] uppercase">Instantané 24/7 (&lt; 15ms)</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#64748B] uppercase">Frais de Transaction :</span>
          <span className="font-black text-[#2563EB] uppercase">$0.00 (0% Garanti)</span>
        </div>
      </div>

      {/* Submit Button */}
      <button
        id="btn-execute-transfer"
        onClick={handleExecute}
        disabled={isExecuting || !verifiedRecipient || Number(transferAmount) <= 0}
        className="w-full py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Send className="w-4 h-4 text-white" />
        <span>
          {isExecuting
            ? 'Virement Atomique en cours...'
            : `ENVOYER ${transferAmount || '0'} ${selectedCurrency} À @${verifiedRecipient?.username || 'destinataire'}`}
        </span>
      </button>
    </div>
  );
};
