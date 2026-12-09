import React, { useState } from 'react';
import { Lock, ShieldCheck, KeyRound, AlertCircle, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface PasswordLockProps {
  onUnlock: () => void;
  savedPasswordHash: string | null;
  onSetPassword: (newPass: string) => void;
}

export const PasswordLock: React.FC<PasswordLockProps> = ({
  onUnlock,
  savedPasswordHash,
  onSetPassword
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSettingMode, setIsSettingMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!savedPasswordHash) {
      // First-time setup or no custom password registered yet
      if (!passwordInput.trim()) {
        setErrorMsg('Inserisci la parola d\'ordine segreta per continuare.');
        return;
      }
      onSetPassword(passwordInput.trim());
      onUnlock();
      return;
    }

    // Verify against saved password
    if (passwordInput.trim() === savedPasswordHash) {
      onUnlock();
    } else {
      setErrorMsg('Password non corretta. Ricordate la parola d\'ordine orale concordata tra noi.');
    }
  };

  const handleCustomSetup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      setErrorMsg('La password non può essere vuota.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Le due password non coincidono.');
      return;
    }
    onSetPassword(newPassword.trim());
    setIsSettingMode(false);
    onUnlock();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full bg-slate-800/90 backdrop-blur border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-slate-950/60"
      >
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4 text-amber-400">
            <Lock className="w-8 h-8" />
          </div>
          <span className="text-xs font-semibold tracking-wider text-amber-400 uppercase bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20 mb-2">
            Archivio Riservato Familiare
          </span>
          <h1 className="text-2xl font-serif font-bold text-white tracking-tight">
            Faldone delle Disposizioni
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Vademecum Patrimoniale, Disposizioni & Memorie
          </p>
        </div>

        {/* Family reminder box */}
        <div className="bg-slate-900/80 border border-slate-700/70 rounded-xl p-4 mb-6 text-left">
          <div className="flex items-start gap-3">
            <KeyRound className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300 leading-relaxed space-y-1">
              <p className="font-semibold text-amber-300">
                Istruzioni per i familiari:
              </p>
              <p>
                Questo faldone è protetto da una <strong className="text-white">chiave segreta</strong> nota esclusivamente a noi di famiglia e che per massima sicurezza <strong className="text-amber-200">non è stata scritta da nessuna parte</strong>.
              </p>
              <p className="text-slate-400 italic">
                Inserite la parola d'ordine concordata insieme per sbloccare l'accesso al libro e a tutti gli atti.
              </p>
            </div>
          </div>
        </div>

        {!isSettingMode ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="familyPasswordInput" className="block text-xs font-medium text-slate-300 mb-1.5">
                {savedPasswordHash ? 'Password segreta di famiglia:' : 'Crea o inserisci la password segreta di famiglia:'}
              </label>
              <div className="relative">
                <input
                  id="familyPasswordInput"
                  type="password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setErrorMsg('');
                  }}
                  placeholder="••••••••••••"
                  autoFocus
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-colors text-base"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2.5 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              id="unlockAppButton"
              className="w-full bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-slate-950 font-semibold py-3 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-amber-900/30"
            >
              <span>Accedi al Faldone</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {savedPasswordHash && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsSettingMode(true);
                    setErrorMsg('');
                  }}
                  className="text-xs text-slate-400 hover:text-slate-200 underline transition"
                >
                  Modifica la password segreta registrata
                </button>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handleCustomSetup} className="space-y-4">
            <div>
              <label htmlFor="newPasswordInput" className="block text-xs font-medium text-slate-300 mb-1">
                Nuova password segreta di famiglia:
              </label>
              <input
                id="newPasswordInput"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nuova parola d'ordine"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label htmlFor="confirmPasswordInput" className="block text-xs font-medium text-slate-300 mb-1">
                Conferma nuova password:
              </label>
              <input
                id="confirmPasswordInput"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ripeti la password"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 text-xs text-rose-400 bg-rose-950/40 border border-rose-800/60 p-2.5 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSettingMode(false)}
                className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 py-2.5 rounded-xl text-xs font-medium transition"
              >
                Annulla
              </button>
              <button
                type="submit"
                className="flex-1 bg-amber-600 hover:bg-amber-500 text-slate-950 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <ShieldCheck className="w-4 h-4" />
                Salva e Accedi
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-slate-700/60 text-center text-xs text-slate-500">
          Documentazione riservata protetta per la famiglia • Edizione Settembre 2026
        </div>
      </motion.div>
    </div>
  );
};
