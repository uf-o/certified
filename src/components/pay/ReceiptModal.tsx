import React from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  X,
  CheckCircle2,
  Download,
  Copy,
  ShieldCheck,
  Printer,
  ExternalLink,
  ArrowRight
} from 'lucide-react';

export const ReceiptModal: React.FC = () => {
  const { selectedReceipt, setSelectedReceipt, addToast } = useApp();

  if (!selectedReceipt) return null;

  const handleCopyHash = () => {
    navigator.clipboard.writeText(selectedReceipt.verification_hash);
    addToast('success', 'Hachage Copié', 'Hachage SHA-256 copié dans le presse-papiers.');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 font-mono">
      <div className="bg-white border border-[#CBD5E1] shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Receipt Header */}
        <div className="bg-[#F8FAFC] text-[#0F172A] p-6 relative border-b border-[#E2E8F0]">
          <button
            onClick={() => setSelectedReceipt(null)}
            className="absolute top-4 right-4 text-[#64748B] hover:text-[#0F172A] p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center space-x-2 text-xs font-mono text-[#2563EB] uppercase tracking-widest mb-1.5 font-black">
            <OfficialCertificationBadge size="xs" />
            <span>Reçu Officiel Cryptographique Certified-Pay</span>
          </div>

          <h3 className="text-2xl font-display font-black text-[#0F172A] uppercase tracking-tight">
            Transaction Compensée
          </h3>
          <p className="text-xs font-mono text-[#64748B] mt-0.5 uppercase">
            N° DE REÇU : <span className="text-[#0F172A] font-bold">{selectedReceipt.receipt_number}</span>
          </p>
        </div>

        {/* Receipt Body */}
        <div className="p-6 space-y-5 text-xs font-mono">
          {/* Amount banner */}
          <div className="bg-[#F8FAFC] p-5 border border-[#2563EB]/40 text-center">
            <span className="text-[10px] text-[#64748B] uppercase block font-black">Valeur Totale Compensée</span>
            <div className="text-3xl font-display font-black text-[#2563EB] mt-1">
              {selectedReceipt.currency === 'CTR'
                ? `${selectedReceipt.amount.toLocaleString()} CTR`
                : `${selectedReceipt.amount.toFixed(2)} ${selectedReceipt.currency}`}
            </div>
            <span className="inline-block mt-1.5 text-[9px] bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/30 font-black px-2.5 py-0.5 uppercase">
              0.00% Frais Appliqués
            </span>
          </div>

          {/* Key transaction metadata */}
          <div className="space-y-2.5 border-t border-b border-[#E2E8F0] py-4 text-[#334155]">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B] uppercase">Type de Transaction :</span>
              <span className="font-black text-[#0F172A] uppercase">{selectedReceipt.type}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#64748B] uppercase">Horodatage (UTC) :</span>
              <span className="font-semibold text-[#0F172A]">{new Date(selectedReceipt.timestamp).toUTCString()}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#64748B] uppercase">Émetteur :</span>
              <span className="font-bold text-[#0F172A]">{selectedReceipt.sender_name} ({selectedReceipt.sender_identifier})</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#64748B] uppercase">Bénéficiaire :</span>
              <span className="font-bold text-[#0F172A]">{selectedReceipt.recipient_name} ({selectedReceipt.recipient_identifier})</span>
            </div>

            {selectedReceipt.memo && (
              <div className="flex items-center justify-between">
                <span className="text-[#64748B] uppercase">Motif :</span>
                <span className="font-bold text-[#2563EB]">{selectedReceipt.memo}</span>
              </div>
            )}
          </div>

          {/* Cryptographic SHA-256 Hash */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase font-black text-[#64748B]">Hachage d'Audit Immuable SHA-256</span>
              <button
                onClick={handleCopyHash}
                className="flex items-center space-x-1 text-[10px] text-[#2563EB] hover:underline cursor-pointer uppercase font-black"
              >
                <Copy className="w-3 h-3" />
                <span>Copier Hachage</span>
              </button>
            </div>
            <div className="p-3 bg-[#F8FAFC] border border-[#CBD5E1] text-[10px] font-mono break-all text-[#334155] leading-tight">
              {selectedReceipt.verification_hash}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2.5 border border-[#CBD5E1] hover:border-[#0F172A] text-[#0F172A] font-bold flex items-center space-x-1.5 cursor-pointer uppercase text-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimer</span>
            </button>

            <button
              onClick={() => setSelectedReceipt(null)}
              className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-black uppercase text-xs cursor-pointer"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
