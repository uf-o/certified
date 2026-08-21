import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Zap,
  ArrowRight,
  UserCheck,
  Globe2,
  Sparkles,
  Key
} from 'lucide-react';

export const GoogleAuthModal: React.FC = () => {
  const {
    showGoogleAuthModal,
    setShowGoogleAuthModal,
    currentUser,
    allUsers,
    loginWithGoogle,
    switchUser,
    addToast
  } = useApp();

  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState<'google' | 'switch'>('google');

  if (!showGoogleAuthModal) return null;

  const handleJeanChristopheLogin = async () => {
    setIsLoggingIn(true);
    const success = await loginWithGoogle(
      'nsekewangjeanchristophe@gmail.com',
      'Jean-Christophe Nsekewang'
    );
    setIsLoggingIn(false);
    if (success) {
      setShowGoogleAuthModal(false);
    }
  };

  const handleCustomGoogleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim() || !customEmail.includes('@')) {
      addToast('error', 'Email Invalide', 'Veuillez saisir une adresse email Google valide.');
      return;
    }
    setIsLoggingIn(true);
    const success = await loginWithGoogle(
      customEmail.trim(),
      customName.trim() || customEmail.split('@')[0]
    );
    setIsLoggingIn(false);
    if (success) {
      setShowGoogleAuthModal(false);
    }
  };

  const handleSwitch = async (userId: string) => {
    const success = await switchUser(userId);
    if (success) {
      setShowGoogleAuthModal(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 font-mono animate-in fade-in duration-200">
      <div className="bg-white border border-[#CBD5E1] shadow-2xl max-w-lg w-full overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-[#F8FAFC] p-5 flex items-center justify-between border-b border-[#E2E8F0]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-[#2563EB] text-white flex items-center justify-center font-black font-display text-lg">
              G
            </div>
            <div>
              <h3 className="font-display font-black text-base text-[#0F172A] uppercase tracking-tight">
                Authentification Google & Profil
              </h3>
              <p className="text-[10px] font-mono text-[#2563EB] font-bold uppercase tracking-wider">
                CERTIFIED PROTOCOL • SINGLE SIGN-ON
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowGoogleAuthModal(false)}
            className="text-[#64748B] hover:text-[#0F172A] p-1.5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-mono">
          <button
            onClick={() => setActiveTab('google')}
            className={`flex-1 py-3 text-center font-black uppercase tracking-wider transition-colors cursor-pointer ${
              activeTab === 'google'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Connexion Google
          </button>
          <button
            onClick={() => setActiveTab('switch')}
            className={`flex-1 py-3 text-center font-black uppercase tracking-wider transition-colors cursor-pointer ${
              activeTab === 'switch'
                ? 'bg-[#2563EB] text-white'
                : 'text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            Changer de Profil ({allUsers.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 text-xs text-[#0F172A]">
          {activeTab === 'google' ? (
            <div className="space-y-5">
              {/* Primary User Shortcut: Jean-Christophe Nsekewang */}
              <div className="p-4 bg-[#F8FAFC] border-2 border-[#2563EB]/40 hover:border-[#2563EB] transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-[#2563EB] uppercase tracking-widest flex items-center space-x-1.5">
                    <OfficialCertificationBadge size="xs" />
                    <span>Compte Principal Développeur</span>
                  </span>
                  <span className="px-2 py-0.5 bg-[#2563EB]/10 text-[#2563EB] text-[9px] font-bold border border-[#2563EB]/30 uppercase">
                    1-Click Fast Auth
                  </span>
                </div>

                <div className="flex items-center space-x-3 mb-4">
                  <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"
                    alt="Jean-Christophe Nsekewang"
                    className="w-12 h-12 object-cover border border-[#CBD5E1]"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-display font-black text-sm text-[#0F172A] uppercase">
                      Jean-Christophe Nsekewang
                    </h4>
                    <p className="text-[11px] font-mono text-[#64748B]">
                      nsekewangjeanchristophe@gmail.com
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-[10px] font-mono text-[#2563EB] font-black">
                        150,000 CTR
                      </span>
                      <span className="text-[#CBD5E1]">•</span>
                      <span className="text-[10px] font-mono text-[#475569]">
                        $45,000.00 USD
                      </span>
                      <span className="text-[#CBD5E1]">•</span>
                      <span className="text-[10px] font-mono text-[#475569]">
                        12,500,000 FCFA
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleJeanChristopheLogin}
                  disabled={isLoggingIn}
                  className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-display font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer transition-all shadow-sm active:scale-98 disabled:opacity-50"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span>
                    {isLoggingIn ? 'Connexion en cours...' : 'Se Connecter avec Google (Jean-Christophe)'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Custom Google Account Form */}
              <div className="border-t border-[#E2E8F0] pt-4">
                <p className="text-[11px] text-[#64748B] uppercase mb-3">
                  Ou connectez-vous avec une autre adresse Google :
                </p>

                <form onSubmit={handleCustomGoogleLogin} className="space-y-3">
                  <div>
                    <input
                      type="email"
                      value={customEmail}
                      onChange={e => setCustomEmail(e.target.value)}
                      placeholder="votre.email@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] font-mono text-xs focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={customName}
                      onChange={e => setCustomName(e.target.value)}
                      placeholder="Nom d'affichage (ex: Jean Dupont)"
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] font-mono text-xs focus:outline-none focus:border-[#2563EB]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-bold border border-[#CBD5E1] uppercase text-xs transition-colors cursor-pointer"
                  >
                    Valider le compte Google
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* Switch User tab */
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {allUsers.map(user => (
                <div
                  key={user.id}
                  onClick={() => handleSwitch(user.id)}
                  className={`p-3 border flex items-center justify-between transition-colors cursor-pointer ${
                    currentUser?.id === user.id
                      ? 'bg-[#2563EB]/10 border-[#2563EB]'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={user.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                      alt={user.display_name}
                      className="w-8 h-8 object-cover border border-[#CBD5E1]"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-[#0F172A]">{user.display_name}</span>
                        {currentUser?.id === user.id && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                        )}
                      </div>
                      <span className="text-[10px] text-[#64748B]">@{user.username} • {user.code}</span>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono text-[#2563EB] font-bold uppercase">
                    Sélectionner
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
