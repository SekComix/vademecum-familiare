import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWA_BANNER_DISMISSED_KEY = 'vademecum_pwa_banner_chiuso';

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return localStorage.getItem(PWA_BANNER_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);

  if (isInstalled || isDismissed) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleDismiss = () => {
    try {
      localStorage.setItem(PWA_BANNER_DISMISSED_KEY, 'true');
    } catch {
      // ignora
    }
    setIsDismissed(true);
    setShowIOSGuide(false);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setIsDismissed(true);
      }
      return;
    }
    if (isIOS) {
      setShowIOSGuide((prev) => !prev);
    }
  };

  return (
    <div
      role="region"
      aria-label="Installazione applicazione Vademecum"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-40 print:hidden"
    >
      <div className="bg-slate-900 text-white border border-slate-700 rounded-2xl shadow-2xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-sm text-white shrink-0">
            VF
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white leading-snug">
              Installa il Vademecum sul tuo dispositivo
            </p>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              Potrai consultare i fogli anche offline, direttamente dalla schermata Home.
            </p>

            {showIOSGuide && isIOS && (
              <div className="mt-2.5 rounded-xl bg-slate-800 border border-slate-700 p-3 text-xs text-slate-200 space-y-1">
                <p className="font-semibold text-amber-300 flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5" aria-hidden="true" />
                  Come installare su iPhone / iPad:
                </p>
                <p>1. Tocca il pulsante <strong>Condividi</strong> nella barra di Safari.</p>
                <p>2. Scorri e seleziona <strong>Aggiungi alla schermata Home</strong>.</p>
              </div>
            )}

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isInstallable ? 'Installa' : showIOSGuide ? 'Nascondi guida' : 'Installa'}</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Non ora
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Chiudi avviso installazione"
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallBanner;
