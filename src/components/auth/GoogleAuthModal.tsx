import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { OfficialCertificationBadge } from '../OfficialCertificationBadge.js';
import { AdminVerificationView } from './AdminVerificationView.js';
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  UserCheck,
  LogOut,
  UserPlus,
  Sparkles,
  Info,
  Eye,
  EyeOff,
  Mail,
  KeyRound,
  Copy,
  Check,
  Wallet,
  Coins
} from 'lucide-react';

const ADMIN_SECURITY_PASSWORD = 'y1905R3108@';

export const GoogleAuthModal: React.FC = () => {
  const {
    showGoogleAuthModal,
    setShowGoogleAuthModal,
    currentUser,
    allUsers,
    loginWithGoogle,
    loginWithEmailPassword,
    switchUser,
    createCustomUser,
    logout,
    addToast,
    language,
    pendingClaimToken,
    pendingClaimInfo,
    displayCurrency,
    formatMoney,
    formatCurrencyAmount,
    getTotalPortfolioInCurrency,
    balances,
    setModule
  } = useApp() as any;

  const isFr = language === 'fr';

  // Default tab: if user already logged in, show 'profile', otherwise 'google'
  const [activeTab, setActiveTab] = useState<'profile' | 'google' | 'password' | 'switch'>(
    currentUser ? 'profile' : 'google'
  );

  // Google SSO state
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');

  // Email + Password state
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCopiedCode, setIsCopiedCode] = useState(false);

  // Loading state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin Verification Security States (Silent intercept, never exposed in UI)
  const [showAdminVerification, setShowAdminVerification] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState<string | null>(null);
  const [pendingTargetEmail, setPendingTargetEmail] = useState('admin@certified.app');
  const [pendingTargetName, setPendingTargetName] = useState('Certified');
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  if (!showGoogleAuthModal) return null;

  // Filter out any admin accounts from public view: lambda users should NEVER see admin accounts
  const visibleUsers = (allUsers || []).filter((u: any) => {
    const isSuper = Boolean(u.is_superadmin);
    const isAdminEmail = (u.email || '').toLowerCase() === 'admin@certified.app';
    const isAdminName = (u.display_name || '').toLowerCase() === 'certified';
    const isSuperId = u.id === 'usr_google_jeanchristophe';
    return !isSuper && !isAdminEmail && !isAdminName && !isSuperId;
  });

  const handleInitiateAdminVerification = (
    email: string = 'admin@certified.app',
    name: string = 'Certified',
    userId: string = 'usr_google_jeanchristophe'
  ) => {
    setPendingTargetEmail(email);
    setPendingTargetName(name);
    setPendingUserId(userId);
    setAdminPasswordInput('');
    setAdminPasswordError(null);
    setShowAdminVerification(true);
  };

  const handleCancelAdminVerification = () => {
    setShowAdminVerification(false);
    setAdminPasswordInput('');
    setAdminPasswordError(null);
  };

  const handleCloseModal = () => {
    setShowAdminVerification(false);
    setAdminPasswordInput('');
    setAdminPasswordError(null);
    setShowGoogleAuthModal(false);
  };

  const handleVerifyAndLoginAdmin = async (enteredPassword: string) => {
    setAdminPasswordError(null);
    const entered = enteredPassword.trim();
    if (!entered) {
      setAdminPasswordError(
        isFr ? 'Veuillez saisir le mot de passe administrateur.' : 'Please enter administrator password.'
      );
      return;
    }

    if (entered !== ADMIN_SECURITY_PASSWORD) {
      setAdminPasswordError(
        isFr ? 'Mot de passe administrateur incorrect. Accès refusé.' : 'Incorrect password. Access denied.'
      );
      addToast(
        'error',
        isFr ? 'Accès Refusé' : 'Access Denied',
        isFr ? 'Le mot de passe administrateur est incorrect.' : 'The administrator password is incorrect.'
      );
      return;
    }

    setIsSubmitting(true);
    let success = false;
    if (pendingUserId) {
      success = await switchUser(pendingUserId, entered);
    } else {
      success = await loginWithGoogle(
        pendingTargetEmail,
        pendingTargetName,
        undefined,
        entered
      );
    }
    setIsSubmitting(false);

    if (success) {
      setShowAdminVerification(false);
      setShowGoogleAuthModal(false);
    } else {
      setAdminPasswordError(
        isFr ? 'Échec de vérification administrateur.' : 'Administrator verification failed.'
      );
    }
  };

  // Google / Gmail SSO login handler
  const handleGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailTrimmed = googleEmail.trim();
    const nameTrimmed = googleName.trim();

    if (!emailTrimmed || !emailTrimmed.includes('@')) {
      addToast(
        'error',
        isFr ? 'Adresse Email Invalide' : 'Invalid Email',
        isFr ? 'Veuillez saisir une adresse email Gmail ou Google valide.' : 'Please enter a valid Google email.'
      );
      return;
    }

    // Intercept if targeting administrator profile
    if (emailTrimmed.toLowerCase() === 'admin@certified.app' || nameTrimmed.toLowerCase() === 'certified') {
      handleInitiateAdminVerification(emailTrimmed, nameTrimmed || 'Certified', 'usr_google_jeanchristophe');
      return;
    }

    setIsSubmitting(true);
    const fallbackName = nameTrimmed || emailTrimmed.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const success = await loginWithGoogle(emailTrimmed, fallbackName);
    setIsSubmitting(false);

    if (success) {
      setShowGoogleAuthModal(false);
    }
  };

  // Quick 1-click Google popup simulator
  const handleQuickGoogleSSO = async () => {
    const defaultGoogleEmail = googleEmail.trim() || 'user.certified@gmail.com';
    const defaultGoogleName = googleName.trim() || 'Utilisateur Google';
    setIsSubmitting(true);
    const success = await loginWithGoogle(defaultGoogleEmail, defaultGoogleName);
    setIsSubmitting(false);
    if (success) {
      setShowGoogleAuthModal(false);
    }
  };

  // Email + Password login handler
  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailTrimmed = emailInput.trim();
    const passwordTrimmed = passwordInput.trim();

    if (!emailTrimmed || !emailTrimmed.includes('@')) {
      addToast(
        'error',
        isFr ? 'Email Invalide' : 'Invalid Email',
        isFr ? 'Veuillez saisir une adresse email valide.' : 'Please provide a valid email address.'
      );
      return;
    }

    if (!passwordTrimmed || passwordTrimmed.length < 4) {
      addToast(
        'error',
        isFr ? 'Mot de Passe Trop Court' : 'Password Too Short',
        isFr ? 'Le mot de passe doit comporter au moins 4 caractères.' : 'Password must be at least 4 characters.'
      );
      return;
    }

    // Intercept if targeting administrator profile
    if (emailTrimmed.toLowerCase() === 'admin@certified.app') {
      handleInitiateAdminVerification(emailTrimmed, 'Certified', 'usr_google_jeanchristophe');
      return;
    }

    setIsSubmitting(true);
    const success = await loginWithEmailPassword(
      emailTrimmed,
      passwordTrimmed,
      displayNameInput.trim() || undefined,
      authMode
    );
    setIsSubmitting(false);

    if (success) {
      setShowGoogleAuthModal(false);
    }
  };

  const handleSwitch = async (userId: string) => {
    const target = allUsers.find((u: any) => u.id === userId);
    const isTargetAdmin =
      userId === 'usr_google_jeanchristophe' ||
      target?.email?.toLowerCase() === 'admin@certified.app' ||
      target?.display_name?.toLowerCase() === 'certified' ||
      Boolean((target as any)?.is_superadmin);

    if (isTargetAdmin) {
      handleInitiateAdminVerification('admin@certified.app', 'Certified', userId);
      return;
    }

    const success = await switchUser(userId);
    if (success) {
      setShowGoogleAuthModal(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setActiveTab('google');
  };

  const handleCopyCode = () => {
    if (!currentUser?.code) return;
    navigator.clipboard.writeText(currentUser.code);
    setIsCopiedCode(true);
    setTimeout(() => setIsCopiedCode(false), 2000);
    addToast('success', isFr ? 'Copié' : 'Copied', isFr ? 'Code Certifié copié dans le presse-papier' : 'Certified code copied');
  };

  // Converted portfolio summary
  const portfolio = getTotalPortfolioInCurrency ? getTotalPortfolioInCurrency(displayCurrency) : { formatted: '$0.00', total: 0 };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 font-mono animate-in fade-in duration-200">
      <div className="bg-white border border-[#CBD5E1] shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#F8FAFC] p-4 sm:p-5 flex items-center justify-between border-b border-[#E2E8F0]">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-[#2563EB] text-white flex items-center justify-center font-black font-display text-lg shrink-0">
              {currentUser ? <UserCheck className="w-5 h-5" /> : 'G'}
            </div>
            <div>
              <h3 className="font-display font-black text-sm sm:text-base text-[#0F172A] uppercase tracking-tight">
                {showAdminVerification
                  ? (isFr ? "Vérification de Sécurité Requise" : "Security Verification Required")
                  : currentUser
                  ? (isFr ? "Espace Profil & Compte" : "User Profile & Account")
                  : (isFr ? "Connexion & Inscription" : "Sign In & Registration")}
              </h3>
              <p className="text-[10px] text-[#2563EB] font-bold uppercase tracking-wider flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3 inline text-emerald-600" />
                <span>{isFr ? "Session Protégée • Chiffrement ACID" : "Secure Session • ACID Cryptography"}</span>
              </p>
            </div>
          </div>

          <button
            onClick={handleCloseModal}
            className="text-[#64748B] hover:text-[#0F172A] p-1.5 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Active Session Mini Banner */}
        <div className="bg-[#0F172A] text-white px-4 py-2.5 flex items-center justify-between text-xs gap-3">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${currentUser ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            <div className="min-w-0">
              <span className="text-[#94A3B8] text-[9px] uppercase font-bold block truncate">
                {currentUser ? (isFr ? "Profil Actif Détecté" : "Active Profile") : (isFr ? "Statut du Compte" : "Account Status")}
              </span>
              <span className="font-bold text-[#F8FAFC] text-xs truncate block">
                {currentUser ? `${currentUser.display_name} • ${currentUser.code}` : (isFr ? "Visiteur Non Connecté" : "Guest (Not logged in)")}
              </span>
            </div>
          </div>

          {currentUser ? (
            <button
              onClick={handleLogout}
              className="px-2.5 py-1 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 text-[10px] font-bold uppercase transition-colors flex items-center space-x-1 cursor-pointer shrink-0"
              title={isFr ? "Fermer la session active" : "Sign out"}
            >
              <LogOut className="w-3 h-3" />
              <span>{isFr ? "Déconnexion" : "Logout"}</span>
            </button>
          ) : (
            <span className="text-[10px] text-amber-300 uppercase font-bold">
              {isFr ? "Connexion Requise" : "Login Required"}
            </span>
          )}
        </div>

        {/* Pending Reward Banner if token present */}
        {pendingClaimToken && (() => {
          const claimCurrency = pendingClaimInfo?.currency || 'USD';
          const claimAmount = pendingClaimInfo?.amount ?? 1000;
          const formattedClaim = formatMoney ? formatMoney(claimAmount, claimCurrency) : `$${claimAmount}`;
          return (
            <div className="bg-emerald-50 border-b border-emerald-400 p-3 flex items-center space-x-3 text-emerald-900">
              <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="text-xs leading-tight min-w-0">
                <span className="font-bold block uppercase">{isFr ? `Avoir de ${formattedClaim} en attente` : `${formattedClaim} pending P2P settlement`}</span>
                <span className="text-[10px] text-emerald-700">{isFr ? "Connectez-vous pour créditer automatiquement ces fonds." : "Log in to claim."}</span>
              </div>
            </div>
          );
        })()}

        {/* Admin Verification Modal View (Only triggered upon specific admin credentials) */}
        {showAdminVerification ? (
          <AdminVerificationView
            onVerify={handleVerifyAndLoginAdmin}
            onCancel={handleCancelAdminVerification}
            isLoggingIn={isSubmitting}
            isFr={isFr}
            error={adminPasswordError}
            setError={setAdminPasswordError}
          />
        ) : (
          <>
            {/* Top Navigation Tabs */}
            <div className="flex border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] shrink-0">
              {currentUser && (
                <button
                  id="tab-btn-auth-profile"
                  onClick={() => setActiveTab('profile')}
                  className={`flex-1 py-2.5 text-center font-black uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
                    activeTab === 'profile'
                      ? 'bg-white text-[#2563EB] border-[#2563EB]'
                      : 'text-[#64748B] hover:text-[#0F172A] border-transparent'
                  }`}
                >
                  {isFr ? "Mon Profil" : "My Profile"}
                </button>
              )}

              <button
                id="tab-btn-auth-google"
                onClick={() => setActiveTab('google')}
                className={`flex-1 py-2.5 text-center font-black uppercase tracking-wider transition-colors cursor-pointer border-b-2 flex items-center justify-center space-x-1 ${
                  activeTab === 'google'
                    ? 'bg-white text-[#2563EB] border-[#2563EB]'
                    : 'text-[#64748B] hover:text-[#0F172A] border-transparent'
                }`}
              >
                <span>Gmail / Google</span>
              </button>

              <button
                id="tab-btn-auth-password"
                onClick={() => setActiveTab('password')}
                className={`flex-1 py-2.5 text-center font-black uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
                  activeTab === 'password'
                    ? 'bg-white text-[#2563EB] border-[#2563EB]'
                    : 'text-[#64748B] hover:text-[#0F172A] border-transparent'
                }`}
              >
                {isFr ? "Email & Mot de Passe" : "Email & Password"}
              </button>

              {visibleUsers.length > 0 && (
                <button
                  id="tab-btn-auth-switch"
                  onClick={() => setActiveTab('switch')}
                  className={`flex-1 py-2.5 text-center font-black uppercase tracking-wider transition-colors cursor-pointer border-b-2 ${
                    activeTab === 'switch'
                      ? 'bg-white text-[#2563EB] border-[#2563EB]'
                      : 'text-[#64748B] hover:text-[#0F172A] border-transparent'
                  }`}
                >
                  {isFr ? `Comptes (${visibleUsers.length})` : `Switch (${visibleUsers.length})`}
                </button>
              )}
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs text-[#0F172A]">

              {/* TAB 1: MON PROFIL CONNECTÉ */}
              {activeTab === 'profile' && currentUser && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  {/* Identity Card */}
                  <div className="p-4 bg-gradient-to-br from-[#F8FAFC] to-white border border-[#CBD5E1] shadow-2xs">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center space-x-3.5 min-w-0">
                        <img
                          src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                          alt={currentUser.display_name}
                          className="w-14 h-14 object-cover border-2 border-[#2563EB] shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-display font-black text-sm sm:text-base text-[#0F172A] uppercase truncate">
                              {currentUser.display_name}
                            </h4>
                            <OfficialCertificationBadge size="xs" />
                          </div>
                          <p className="text-[11px] text-[#64748B] truncate font-mono">
                            {currentUser.email}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="px-2 py-0.5 bg-[#EFF6FF] text-[#2563EB] font-mono font-black text-[10px] border border-[#2563EB]/30">
                              {currentUser.code}
                            </span>
                            <button
                              onClick={handleCopyCode}
                              className="text-[10px] text-[#64748B] hover:text-[#2563EB] flex items-center space-x-1 cursor-pointer transition-colors"
                              title="Copier le code certifié"
                            >
                              {isCopiedCode ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              <span>{isCopiedCode ? (isFr ? 'Copié' : 'Copied') : (isFr ? 'Copier ID' : 'Copy ID')}</span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-mono font-black uppercase tracking-wider border border-emerald-300 shrink-0">
                        {isFr ? "Vérifié" : "Verified"}
                      </span>
                    </div>

                    {/* Total Converted Portfolio Card */}
                    <div className="mt-4 pt-4 border-t border-[#E2E8F0]">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider flex items-center space-x-1">
                          <Wallet className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span>{isFr ? `Avoirs Totaux (${displayCurrency})` : `Total Assets (${displayCurrency})`}</span>
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold">
                          {isFr ? "Taux Officiels en direct" : "Live Market Rates"}
                        </span>
                      </div>

                      <div className="text-xl sm:text-2xl font-mono font-black text-[#0F172A] tracking-tight">
                        {portfolio.formatted}
                      </div>

                      {/* Currency balance breakdown */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-dashed border-[#E2E8F0] font-mono text-[10px]">
                        {['USD', 'EUR', 'FCFA', 'CTR'].map(cCode => {
                          const userBal = balances?.find((b: any) => b.currency_code === cCode);
                          const divisor = (cCode === 'CTR' || cCode === 'FCFA') ? 1 : 100;
                          const rawAmount = userBal?.available_balance ?? (userBal ? userBal.balance_minor / divisor : 0);
                          const formattedBal = formatCurrencyAmount(rawAmount, cCode);
                          return (
                            <div key={cCode} className="p-2 bg-white border border-[#E2E8F0]">
                              <span className="text-[#64748B] block text-[9px] font-bold">{cCode}</span>
                              <span className="font-black text-[#0F172A] block truncate">{formattedBal}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => {
                        setModule('pay');
                        setShowGoogleAuthModal(false);
                      }}
                      className="flex-1 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                    >
                      <Coins className="w-3.5 h-3.5" />
                      <span>{isFr ? "Accéder au Pay Hub" : "Open Pay Hub"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setActiveTab('password')}
                      className="py-2.5 px-4 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] font-mono font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer border border-[#CBD5E1]"
                    >
                      {isFr ? "Changer de Compte" : "Switch Account"}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: CONNEXION GOOGLE / GMAIL */}
              {activeTab === 'google' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-3 bg-[#EFF6FF] border border-[#BFDBFE] text-[#1E3A8A] text-xs">
                    <p className="font-bold flex items-center space-x-1.5">
                      <OfficialCertificationBadge size="xs" />
                      <span>{isFr ? "Connexion Sécurisée Google" : "Google Secure Sign In"}</span>
                    </p>
                    <p className="text-[11px] text-[#3B82F6] mt-0.5">
                      {isFr
                        ? "Connectez votre compte Gmail pour créer ou reprendre votre session isolée en 1 clic."
                        : "Sign in with your Gmail account to start or resume your isolated session in 1 click."}
                    </p>
                  </div>

                  {/* 1-Click Google Sign-In Button */}
                  <button
                    type="button"
                    id="btn-google-sso-action"
                    onClick={handleQuickGoogleSSO}
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 bg-white hover:bg-[#F8FAFC] border-2 border-[#CBD5E1] hover:border-[#2563EB] text-[#0F172A] font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-3 transition-all shadow-xs cursor-pointer active:scale-98 disabled:opacity-50"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>
                      {isSubmitting
                        ? (isFr ? 'Connexion en cours...' : 'Connecting...')
                        : (isFr ? 'Continuer avec Google / Gmail' : 'Continue with Google / Gmail')}
                    </span>
                  </button>

                  <div className="relative flex items-center justify-center my-3">
                    <div className="border-t border-[#E2E8F0] w-full" />
                    <span className="bg-white px-3 text-[10px] uppercase font-bold text-[#64748B] absolute">
                      {isFr ? "Ou saisissez votre adresse Gmail" : "Or enter your Gmail address"}
                    </span>
                  </div>

                  {/* Gmail Direct Input Form */}
                  <form onSubmit={handleGoogleSubmit} className="space-y-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#64748B] mb-1">
                        {isFr ? "Adresse Gmail (@gmail.com)" : "Gmail Address (@gmail.com)"}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={googleEmail}
                          onChange={e => setGoogleEmail(e.target.value)}
                          placeholder="votre.nom@gmail.com"
                          className="w-full pl-9 pr-3.5 py-2 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#2563EB]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#64748B] mb-1">
                        {isFr ? "Nom Complet / Nom d'Utilisateur (Optionnel)" : "Full Name / Display Name (Optional)"}
                      </label>
                      <input
                        type="text"
                        value={googleName}
                        onChange={e => setGoogleName(e.target.value)}
                        placeholder={isFr ? "ex: Marc Vincent" : "e.g. Marc Vincent"}
                        className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#2563EB]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-bold uppercase text-xs transition-colors cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      <span>{isFr ? "Connecter mon Compte Gmail" : "Connect My Gmail Account"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 3: FORMULAIRE EMAIL + MOT DE PASSE */}
              {activeTab === 'password' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  {/* Mode switcher: Login vs Sign Up */}
                  <div className="flex bg-[#F1F5F9] p-1 border border-[#CBD5E1]">
                    <button
                      type="button"
                      id="btn-submode-login"
                      onClick={() => setAuthMode('login')}
                      className={`flex-1 py-1.5 text-center font-black uppercase text-[10px] transition-colors cursor-pointer ${
                        authMode === 'login' ? 'bg-white text-[#2563EB] shadow-2xs' : 'text-[#64748B]'
                      }`}
                    >
                      {isFr ? "Se Connecter" : "Sign In"}
                    </button>
                    <button
                      type="button"
                      id="btn-submode-signup"
                      onClick={() => setAuthMode('signup')}
                      className={`flex-1 py-1.5 text-center font-black uppercase text-[10px] transition-colors cursor-pointer ${
                        authMode === 'signup' ? 'bg-white text-[#2563EB] shadow-2xs' : 'text-[#64748B]'
                      }`}
                    >
                      {isFr ? "Créer un Compte" : "Sign Up"}
                    </button>
                  </div>

                  <form onSubmit={handleEmailPasswordSubmit} className="space-y-3">
                    {authMode === 'signup' && (
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-[#64748B] mb-1">
                          {isFr ? "Nom & Prénom / Nom de Créateur" : "Full Name / Display Name"}
                        </label>
                        <input
                          type="text"
                          required
                          value={displayNameInput}
                          onChange={e => setDisplayNameInput(e.target.value)}
                          placeholder="ex: Alex Dupont"
                          className="w-full px-3.5 py-2 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#2563EB]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#64748B] mb-1">
                        {isFr ? "Adresse Email" : "Email Address"}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          value={emailInput}
                          onChange={e => setEmailInput(e.target.value)}
                          placeholder="votre.email@exemple.com"
                          className="w-full pl-9 pr-3.5 py-2 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#2563EB]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-[#64748B] mb-1">
                        {isFr ? "Mot de Passe" : "Password"}
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-[#94A3B8] absolute left-3 top-2.5" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={passwordInput}
                          onChange={e => setPasswordInput(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-9 pr-9 py-2 bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] text-xs focus:outline-none focus:border-[#2563EB]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono font-bold uppercase text-xs transition-colors cursor-pointer flex items-center justify-center space-x-2 disabled:opacity-50 mt-4"
                    >
                      <span>
                        {isSubmitting
                          ? (isFr ? 'Traitement en cours...' : 'Processing...')
                          : authMode === 'signup'
                          ? (isFr ? 'Créer mon Compte et se Connecter' : 'Create Account & Sign In')
                          : (isFr ? 'Se Connecter' : 'Sign In')}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 4: SWITCH PROFILES (Only standard lambda users visible, NO admin) */}
              {activeTab === 'switch' && (
                <div className="space-y-2 animate-in fade-in duration-150">
                  <p className="text-[11px] text-[#64748B] mb-2">
                    {isFr
                      ? "Sélectionnez un profil pour charger sa session et ses avoirs en toute isolation :"
                      : "Select a profile to load their isolated session and portfolio:"}
                  </p>
                  {visibleUsers.map((user: any) => (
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

                      <span className="text-[10px] text-[#2563EB] font-bold uppercase">
                        {currentUser?.id === user.id ? (isFr ? "Actif" : "Active") : (isFr ? "Basculer" : "Switch")}
                      </span>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </>
        )}

        {/* Footer Note */}
        <div className="bg-[#F8FAFC] p-3 border-t border-[#E2E8F0] text-[10px] text-[#64748B] text-center font-mono">
          {isFr
            ? "Protocole Sécurisé Certified : Sessions privées étanches avec chiffrement ACID."
            : "Certified Protocol: Isolated private sessions with ACID cryptographic security."}
        </div>
      </div>
    </div>
  );
};
