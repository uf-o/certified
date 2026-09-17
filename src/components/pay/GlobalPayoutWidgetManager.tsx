import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDownToLine, CheckCircle2, ExternalLink, Loader2, LockKeyhole, ShieldCheck, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext.js';

type PayoutProvider = 'SWAN' | 'MOMO';
type PayoutStatus = 'IDLE' | 'INITIALIZING' | 'OPEN' | 'SUCCESS' | 'FAILED' | 'CANCELLED';

interface GlobalPayoutWidgetManagerProps {
  className?: string;
}

interface PayoutMessage {
  provider?: string;
  status?: string;
  payoutId?: string;
  reference?: string;
  amount?: number;
}

/**
 * GlobalPayoutWidgetManager
 *
 * Couche UI universelle pour les parcours de payout embarqués.
 * Les données bancaires restent dans l'interface du prestataire.
 * Le frontend CERTIFIED ne reçoit qu'un statut technique via postMessage.
 *
 * IMPORTANT : les URLs de production doivent pointer vers de vrais endpoints
 * d'embed/checkout fournis par le partenaire après activation commerciale.
 * On ne met jamais de secret API dans ce composant.
 */
export const GlobalPayoutWidgetManager: React.FC<GlobalPayoutWidgetManagerProps> = ({ className = '' }) => {
  const { balances = [], addToast, language } = useApp();
  const isFr = language === 'fr';

  const [provider, setProvider] = useState<PayoutProvider>('MOMO');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<PayoutStatus>('IDLE');
  const [iframeUrl, setIframeUrl] = useState('');
  const [payoutId, setPayoutId] = useState('');
  const [error, setError] = useState('');

  const fcfaBalance = useMemo(() => {
    const balance = Array.isArray(balances)
      ? balances.find(item => item?.currency_code === 'FCFA' || item?.currency_code === 'XAF')
      : undefined;
    return Number(balance?.balance || String(balance?.balance_formatted || '0').replace(/[^0-9.-]/g, '')) || 0;
  }, [balances]);

  const providerLabel = provider === 'SWAN' ? 'Swan / Banque européenne' : 'Mobile Money multi-pays';

  useEffect(() => {
    const onMessage = (event: MessageEvent<PayoutMessage>) => {
      if (!iframeUrl || !event.origin) return;

      try {
        const iframeOrigin = new URL(iframeUrl).origin;
        if (event.origin !== iframeOrigin) return;
      } catch {
        return;
      }

      const message = event.data || {};
      if (!message.status) return;

      const normalized = String(message.status).toUpperCase();
      if (normalized === 'SUCCESS' || normalized === 'COMPLETED') {
        setStatus('SUCCESS');
        setIframeUrl('');
        addToast('success', isFr ? 'Retrait confirmé' : 'Payout confirmed', isFr
          ? 'Le prestataire a confirmé le transfert. Le règlement du solde sera confirmé côté serveur.'
          : 'The provider confirmed the transfer. Balance settlement will be confirmed server-side.');
        return;
      }

      if (normalized === 'FAILED' || normalized === 'CANCELLED') {
        setStatus(normalized === 'CANCELLED' ? 'CANCELLED' : 'FAILED');
        setIframeUrl('');
        addToast('error', isFr ? 'Retrait non finalisé' : 'Payout not completed', isFr
          ? 'Le solde virtuel reste disponible tant que le serveur n’a pas confirmé un débit.'
          : 'The virtual balance remains available until the server confirms a debit.');
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [addToast, iframeUrl, isFr]);

  const openPayoutEmbed = async () => {
    const numericAmount = Number(amount);
    setError('');

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError(isFr ? 'Saisissez un montant supérieur à 0.' : 'Enter an amount greater than 0.');
      return;
    }

    if (numericAmount > fcfaBalance && provider === 'MOMO') {
      setError(isFr ? 'Le montant dépasse votre solde FCFA disponible.' : 'The amount exceeds your available CFA balance.');
      return;
    }

    setStatus('INITIALIZING');

    try {
      const response = await fetch('/api/pay/payout-widget/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, amount: numericAmount, currency: provider === 'SWAN' ? 'EUR' : 'XAF' })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.url) {
        throw new Error(data?.error || 'Payout provider is not configured.');
      }

      setPayoutId(String(data.payoutId || ''));
      setIframeUrl(String(data.url));
      setStatus('OPEN');
    } catch (err) {
      setStatus('FAILED');
      setError(err instanceof Error ? err.message : 'Unable to initialize payout.');
    }
  };

  const closeEmbed = () => {
    setIframeUrl('');
    setStatus('CANCELLED');
    setError('');
  };

  return (
    <section className={`bg-white border border-[#E2E8F0] shadow-sm ${className}`}>
      <div className="p-5 sm:p-7 border-b border-[#E2E8F0]">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#2563EB]">
              <ShieldCheck className="w-4 h-4" />
              <span>GlobalPayoutWidgetManager</span>
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-display font-black uppercase tracking-tight text-[#0F172A]">
              {isFr ? 'Retirer mes gains sans quitter CERTIFIED' : 'Withdraw earnings without leaving CERTIFIED'}
            </h2>
            <p className="mt-1.5 max-w-3xl text-xs text-[#64748B] leading-relaxed">
              {isFr
                ? 'Un parcours de payout isolé : CERTIFIED orchestre le montant et le statut, tandis que le partenaire traite les données financières sensibles.'
                : 'An isolated payout flow: CERTIFIED orchestrates the amount and status while the partner handles sensitive financial data.'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2">
            <LockKeyhole className="w-3.5 h-3.5 text-[#10B981]" />
            <span>{isFr ? 'Données financières isolées' : 'Financial data isolated'}</span>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-7 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#64748B] mb-2">
              {isFr ? 'Portefeuille cible' : 'Destination wallet'}
            </label>
            <select
              value={provider}
              onChange={event => setProvider(event.target.value as PayoutProvider)}
              className="w-full h-12 border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-xs font-mono font-bold text-[#0F172A] outline-none focus:border-[#2563EB]"
            >
              <option value="MOMO">Mobile Money — National & International</option>
              <option value="SWAN">Swan — Banque européenne / IBAN</option>
            </select>
            <p className="mt-1.5 text-[10px] text-[#94A3B8]">{providerLabel}</p>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-[#64748B] mb-2">
              {isFr ? 'Montant du retrait' : 'Payout amount'}
            </label>
            <div className="flex">
              <input
                value={amount}
                onChange={event => setAmount(event.target.value.replace(/[^0-9.]/g, ''))}
                inputMode="decimal"
                placeholder="0.00"
                className="w-full h-12 border border-[#CBD5E1] bg-white px-3 text-sm font-mono font-black text-[#0F172A] outline-none focus:border-[#2563EB]"
              />
              <span className="h-12 px-3 flex items-center bg-[#F1F5F9] border-y border-r border-[#CBD5E1] text-xs font-black">{provider === 'SWAN' ? 'EUR' : 'XAF'}</span>
            </div>
          </div>
        </div>

        {error && <div className="border border-red-200 bg-red-50 text-red-700 p-3 text-xs font-mono">{error}</div>}

        <button
          onClick={openPayoutEmbed}
          disabled={status === 'INITIALIZING' || status === 'OPEN'}
          className="w-full sm:w-auto px-6 py-3 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] text-white text-xs font-mono font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
        >
          {status === 'INITIALIZING' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowDownToLine className="w-4 h-4" />}
          <span>{isFr ? 'Lancer le transfert in-app' : 'Start in-app payout'}</span>
        </button>

        {(status === 'SUCCESS' || status === 'FAILED' || status === 'CANCELLED') && (
          <div className={`flex items-center gap-2 p-3 text-xs font-mono border ${status === 'SUCCESS' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}>
            {status === 'SUCCESS' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{status === 'SUCCESS' ? (isFr ? `Payout confirmé${payoutId ? ` — ${payoutId}` : ''}.` : `Payout confirmed${payoutId ? ` — ${payoutId}` : ''}.`) : (isFr ? 'Payout annulé ou échoué.' : 'Payout cancelled or failed.')}</span>
          </div>
        )}
      </div>

      {iframeUrl && (
        <div className="fixed inset-0 z-[80] bg-[#020617]/75 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center">
          <div className="w-full max-w-4xl max-h-[94vh] bg-white shadow-2xl border border-[#334155] flex flex-col overflow-hidden">
            <div className="h-12 px-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC] shrink-0">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#0F172A]">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                <span>{providerLabel}</span>
              </div>
              <button onClick={closeEmbed} className="p-2 text-[#64748B] hover:text-[#0F172A] cursor-pointer" aria-label="Close payout widget">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <iframe
              title={`${providerLabel} payout widget`}
              src={iframeUrl}
              style={{ width: '100%', height: '500px', border: 'none' }}
              className="min-h-[500px] bg-white"
              allow="payment *; publickey-credentials-get *"
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <div className="px-4 py-2 border-t border-[#E2E8F0] text-[9px] text-[#64748B] font-mono flex items-center gap-1.5">
              <ExternalLink className="w-3 h-3" />
              <span>{isFr ? 'Fenêtre sécurisée fournie par le prestataire. Ne partagez jamais votre OTP.' : 'Secure provider window. Never share your OTP.'}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
