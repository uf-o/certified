import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Lock, KeyRound, X, ShieldAlert, ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';

export const AdminPasswordModal: React.FC = () => {
  const {
    showAdminPasswordModal,
    setShowAdminPasswordModal,
    verifyAdminPasswordAction,
    addToast
  } = useApp();

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!showAdminPasswordModal) return null;

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!password.trim()) {
      setErrorMsg('Veuillez renseigner le mot de passe administrateur.');
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);

    try {
      const success = await verifyAdminPasswordAction(password.trim());
      if (success) {
        setPassword('');
        setShowAdminPasswordModal(false);
      } else {
        setErrorMsg('Code d’accès incorrect. Vérifiez vos identifiants administrateur.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erreur lors de la validation.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleQuickFill = () => {
    setPassword('y1905R3108#');
    setErrorMsg(null);
  };

  return (
    <div
      id="modal-admin-password-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/80 backdrop-blur-sm animate-fade-in"
      onClick={() => setShowAdminPasswordModal(false)}
    >
      <div
        id="modal-admin-password-container"
        className="bg-white border border-[#CBD5E1] shadow-2xl max-w-md w-full overflow-hidden text-[#0F172A] relative animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Badge */}
        <div className="bg-[#0F172A] text-white px-6 py-4 flex items-center justify-between border-b border-[#334155]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-none bg-[#2563EB]/20 border border-[#2563EB] flex items-center justify-center text-[#60A5FA]">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-black text-sm tracking-wide uppercase text-white">
                Console d'Administration
              </h3>
              <p className="text-[11px] font-mono text-[#94A3B8]">
                Contrôle des Bots Créatifs & Accès Vault
              </p>
            </div>
          </div>
          <button
            id="btn-close-admin-password-modal"
            onClick={() => setShowAdminPasswordModal(false)}
            className="w-8 h-8 flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] p-4 text-xs font-mono text-[#475569] space-y-2">
            <div className="flex items-center space-x-2 text-[#0F172A] font-bold">
              <ShieldAlert className="w-4 h-4 text-[#2563EB]" />
              <span>Zone Réservée aux Administrateurs</span>
            </div>
            <p className="leading-relaxed">
              La section Vault et les contrôles des 91 bots autonomes sont strictement isolés des comptes utilisateurs standards. Veuillez saisir la clé d’autorisation administrateur.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="admin-password-input"
              className="block text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider"
            >
              Mot de passe Administrateur
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#64748B]">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                id="admin-password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Entrez le mot de passe secret"
                autoFocus
                className="w-full pl-9 pr-10 py-2.5 bg-white border border-[#CBD5E1] focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] text-sm font-mono tracking-wider outline-none transition-all placeholder-[#94A3B8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                title={showPassword ? 'Masquer' : 'Afficher'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errorMsg && (
              <p className="text-xs font-mono text-[#DC2626] font-medium flex items-center space-x-1 mt-1">
                <span>⚠️</span>
                <span>{errorMsg}</span>
              </p>
            )}
          </div>

          {/* Quick Fill helper for authorized admin */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleQuickFill}
              className="text-[11px] font-mono text-[#2563EB] hover:text-[#1D4ED8] hover:underline cursor-pointer flex items-center space-x-1"
            >
              <span>🔑</span>
              <span>Remplir code officiel (y1905R3108#)</span>
            </button>
            <span className="text-[10px] font-mono text-[#94A3B8]">
              SHA-256 HMAC Active
            </span>
          </div>

          <div className="pt-2 flex items-center justify-end space-x-3 border-t border-[#E2E8F0]">
            <button
              id="btn-cancel-admin-password"
              type="button"
              onClick={() => setShowAdminPasswordModal(false)}
              className="px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0] hover:border-[#CBD5E1] bg-white transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              id="btn-submit-admin-password"
              type="submit"
              disabled={isVerifying || !password.trim()}
              className="px-5 py-2 text-xs font-mono font-bold uppercase tracking-wider text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] transition-all cursor-pointer flex items-center space-x-2 shadow-xs"
            >
              {isVerifying ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Vérification...</span>
                </>
              ) : (
                <>
                  <span>Déverrouiller Console</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
