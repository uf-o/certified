import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  ArrowUpDown,
  Zap,
  ShieldCheck,
  RefreshCw,
  Info,
  CheckCircle2,
  TrendingUp
} from 'lucide-react';

export const SwapCard: React.FC = () => {
  const { balances, currencies, executeSwap, addToast } = useApp();

  const [fromCurrency, setFromCurrency] = useState('CTR');
  const [toCurrency, setToCurrency] = useState('USD');
  const [inputAmount, setInputAmount] = useState('1000');
  const [calculatedOutput, setCalculatedOutput] = useState<number | null>(null);
  const [rateLabel, setRateLabel] = useState<string>('');
  const [isLoadingRate, setIsLoadingRate] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  // Available balance for source currency
  const sourceBalanceObj = balances.find(b => b.currency_code === fromCurrency);
  const availableSourceBalance = sourceBalanceObj
    ? fromCurrency === 'CTR' ? sourceBalanceObj.balance_minor : sourceBalanceObj.balance_minor / 100
    : 0;

  // Calculate swap quote
  const fetchQuote = async () => {
    if (!inputAmount || Number(inputAmount) <= 0) {
      setCalculatedOutput(0);
      return;
    }

    setIsLoadingRate(true);
    try {
      const res = await fetch('/api/pay/calculate-swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from_currency: fromCurrency,
          to_currency: toCurrency,
          amount: Number(inputAmount)
        })
      });
      const data = await res.json();
      if (data.output_amount !== undefined) {
        setCalculatedOutput(data.output_amount);
        setRateLabel(data.rate_label || '');
      }
    } catch (err) {
      console.error('Error fetching swap quote:', err);
    } finally {
      setIsLoadingRate(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, [fromCurrency, toCurrency, inputAmount]);

  const handleFlip = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const handleSetPercentage = (pct: number) => {
    const amt = (availableSourceBalance * pct).toFixed(fromCurrency === 'CTR' ? 0 : 2);
    setInputAmount(amt);
  };

  const handleExecute = async () => {
    const numAmt = Number(inputAmount);
    if (isNaN(numAmt) || numAmt <= 0) {
      addToast('error', 'Montant Invalide', 'Veuillez saisir un montant positif.');
      return;
    }

    if (numAmt > availableSourceBalance) {
      addToast('error', 'Fonds Insuffisants', `Vous disposez de ${availableSourceBalance.toLocaleString()} ${fromCurrency}.`);
      return;
    }

    setIsExecuting(true);
    await executeSwap(fromCurrency, toCurrency, numAmt);
    setIsExecuting(false);
  };

  return (
    <div className="bg-white border border-[#E2E8F0] shadow-sm max-w-xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex items-center space-x-1.5 text-xs font-mono text-[#2563EB] font-black uppercase tracking-widest mb-1">
            <OfficialCertificationBadge size="xs" />
            <span>Moteur de Conversion Instantanée FX & CTR</span>
          </div>
          <h2 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
            Conversion de Devises 0% Frais
          </h2>
        </div>

        <span className="px-2.5 py-1 bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 text-[10px] font-mono font-black uppercase">
          0.00% Frais
        </span>
      </div>

      {/* From Container */}
      <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 font-mono">
        <div className="flex items-center justify-between text-xs text-[#64748B] uppercase">
          <span>Vous Convertissez :</span>
          <span>
            Disponible : <button onClick={() => handleSetPercentage(1)} className="font-black text-[#2563EB] hover:underline cursor-pointer">{availableSourceBalance.toLocaleString()} {fromCurrency}</button>
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="number"
            value={inputAmount}
            onChange={e => setInputAmount(e.target.value)}
            placeholder="0.00"
            className="flex-1 text-3xl font-display font-black bg-transparent text-[#0F172A] focus:outline-none"
          />

          <select
            value={fromCurrency}
            onChange={e => {
              const val = e.target.value;
              if (val === toCurrency) handleFlip();
              else setFromCurrency(val);
            }}
            className="px-3 py-2 bg-white border border-[#CBD5E1] text-xs font-mono font-black text-[#0F172A] focus:border-[#2563EB] cursor-pointer"
          >
            {currencies.map(c => (
              <option key={c.code} value={c.code}>
                {c.symbol} {c.code}
              </option>
            ))}
          </select>
        </div>

        {/* Quick percentage pills */}
        <div className="flex items-center space-x-1.5 pt-1">
          {[0.25, 0.5, 0.75, 1.0].map(pct => (
            <button
              key={pct}
              onClick={() => handleSetPercentage(pct)}
              className="px-2.5 py-1 bg-white border border-[#CBD5E1] hover:border-[#2563EB] hover:text-[#2563EB] text-[10px] font-mono font-bold text-[#475569] cursor-pointer uppercase transition-colors"
            >
              {pct === 1.0 ? 'MAX' : `${pct * 100}%`}
            </button>
          ))}
        </div>
      </div>

      {/* Flipper Action */}
      <div className="flex justify-center -my-2 relative z-10">
        <button
          onClick={handleFlip}
          className="w-10 h-10 bg-white hover:bg-[#2563EB] text-[#0F172A] hover:text-white flex items-center justify-center shadow-sm border border-[#CBD5E1] hover:border-[#2563EB] transition-all cursor-pointer"
          title="Inverser les devises"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>
      </div>

      {/* To Container */}
      <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2 font-mono">
        <div className="flex items-center justify-between text-xs text-[#64748B] uppercase">
          <span>Vous Recevez (Estimé) :</span>
          <span>Règlement : <span className="text-[#2563EB] font-black">Instantané 24/7</span></span>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex-1 text-3xl font-display font-black text-[#2563EB]">
            {isLoadingRate ? (
              <span className="text-[#94A3B8] animate-pulse text-lg">Calcul du taux...</span>
            ) : calculatedOutput !== null ? (
              toCurrency === 'CTR' ? calculatedOutput.toLocaleString() : calculatedOutput.toFixed(2)
            ) : (
              '0.00'
            )}
          </div>

          <select
            value={toCurrency}
            onChange={e => {
              const val = e.target.value;
              if (val === fromCurrency) handleFlip();
              else setToCurrency(val);
            }}
            className="px-3 py-2 bg-white border border-[#CBD5E1] text-xs font-mono font-black text-[#0F172A] focus:border-[#2563EB] cursor-pointer"
          >
            {currencies.map(c => (
              <option key={c.code} value={c.code}>
                {c.symbol} {c.code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Rate & Fee Breakdown */}
      <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono space-y-1.5 text-[#475569]">
        <div className="flex items-center justify-between">
          <span className="text-[#64748B] uppercase">Taux Indicatif :</span>
          <span className="font-bold text-[#0F172A]">{rateLabel || `1 ${fromCurrency} → ${toCurrency}`}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#64748B] uppercase">Frais Protocolaires :</span>
          <span className="font-black text-[#2563EB]">0.00% ($0.00)</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#64748B] uppercase">Standard de Transaction :</span>
          <span className="text-[#0F172A]">Mutation Atomique ACID</span>
        </div>
      </div>

      {/* Execute Button */}
      <button
        id="btn-execute-swap"
        onClick={handleExecute}
        disabled={isExecuting || !calculatedOutput || calculatedOutput <= 0}
        className="w-full py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-sm transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Zap className="w-4 h-4 text-white fill-white" />
        <span>
          {isExecuting
            ? 'Exécution du Swap Atomique...'
            : `CONVERTIR ${inputAmount || '0'} ${fromCurrency} EN ${toCurrency}`}
        </span>
      </button>
    </div>
  );
};
