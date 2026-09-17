import React, { useEffect, useState } from 'react';
import { Lock, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';

const ACCESS_KEY = 'certified_app_unlocked';

export const AppAccessGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    try {
      setUnlocked(sessionStorage.getItem(ACCESS_KEY) === 'true');
    } finally {
      setChecking(false);
    }
  }, []);

  const unlock = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!password.trim()) {
      setError('Veuillez saisir le mot de passe.');
      return;
    }

    setError('');
    try {
      const response = await fetch('/api/app/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: password.trim() })
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setError('Mot de passe incorrect.');
        return;
      }
      sessionStorage.setItem(ACCESS_KEY, 'true');
      setPassword('');
      setUnlocked(true);
    } catch {
      setError('Impossible de vérifier le mot de passe. Vérifiez la connexion au serveur.');
    }
  };

  if (checking) return <div className="min-h-screen bg-[#0F172A]" />;
  if (unlocked) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md border border-[#334155] bg-[#111827] shadow-2xl p-7">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 border border-[#2563EB] bg-[#2563EB]/10 flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#60A5FA]" />
          </div>
          <div>
            <div className="text-xs font-mono tracking-[0.25em] text-[#60A5FA] uppercase">Protected Application</div>
            <h1 className="text-2xl font-black tracking-tight">CERTIFIED</h1>
          </div>
        </div>

        <div className="border border-[#334155] bg-[#0F172A] p-4 mb-6 text-sm text-[#CBD5E1] leading-relaxed">
          <div className="flex items-center gap-2 text-white font-bold mb-2">
            <ShieldCheck className="w-4 h-4 text-[#60A5FA]" />
            Accès verrouillé
          </div>
          Entrez le mot de passe d'accès pour déverrouiller l'application.
        </div>

        <form onSubmit={unlock} className="space-y-4">
          <label htmlFor="app-access-password" className="block text-xs font-mono font-bold uppercase tracking-wider text-[#94A3B8]">
            Mot de passe d'accès
          </label>
          <div className="relative">
            <input
              id="app-access-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError('');
              }}
              placeholder="Saisissez votre mot de passe"
              autoFocus
              className="w-full bg-[#0F172A] border border-[#475569] focus:border-[#60A5FA] outline-none px-4 py-3 pr-11 font-mono text-sm text-white placeholder-[#64748B]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(value => !value)}
              className="absolute right-0 top-0 h-full px-3 text-[#64748B] hover:text-white"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && <p className="text-xs font-mono text-red-400">⚠ {error}</p>}

          <button
            type="submit"
            disabled={!password.trim()}
            className="w-full flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#334155] disabled:text-[#64748B] text-white py-3 font-mono font-bold uppercase tracking-wider transition-colors"
          >
            <span>Déverrouiller l'application</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
