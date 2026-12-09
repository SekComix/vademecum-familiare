import React, { useState, useEffect } from 'react';
import {
  ScanLine,
  User,
  KeyRound,
  QrCode,
  Sun,
  Heart,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Shield
} from 'lucide-react';
import {
  QRRecipient,
  hashPinSha256,
  loadQRRecipients
} from '../utils/qrSecurity';
import {
  DEFAULT_MANIFESTO_TESTO,
  STORAGE_KEY_MANIFESTO_TESTO
} from './ManifestoInnoAllaVita';

export interface ScannerQRProps {
  className?: string;
  /** Token eventuale passato direttamente da Foglio 16 (Generatore QR) per test immediato */
  initialToken?: string;
}

type UnlockOutcome =
  | { type: 'idle' }
  | { type: 'personal'; recipientName: string; message: string }
  | { type: 'public'; message: string };

/**
 * Legge il testo del Manifesto "Inno alla Vita" da localStorage (Foglio 15),
 * utilizzato come Fallback Elegante pubblico qualora Token, Nome o PIN non corrispondano.
 */
function getPublicManifestoText(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_MANIFESTO_TESTO);
    if (saved && saved.trim().length > 0) {
      return saved;
    }
  } catch (err) {
    console.warn('Impossibile leggere vademecum_manifesto_testo:', err);
  }
  return DEFAULT_MANIFESTO_TESTO;
}

export const ScannerQR: React.FC<ScannerQRProps> = ({
  className = '',
  initialToken = ''
}) => {
  const [tokenInput, setTokenInput] = useState<string>(initialToken);
  const [nameInput, setNameInput] = useState<string>('');
  const [pinInput, setPinInput] = useState<string>('');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [outcome, setOutcome] = useState<UnlockOutcome>({ type: 'idle' });

  // Elenco token disponibili (solo per facilitare la simulazione nel prototipo)
  const [demoRecipients, setDemoRecipients] = useState<QRRecipient[]>(loadQRRecipients);

  useEffect(() => {
    setDemoRecipients(loadQRRecipients());
  }, []);

  useEffect(() => {
    if (initialToken) {
      setTokenInput(initialToken);
      setOutcome({ type: 'idle' });
    }
  }, [initialToken]);

  /**
   * VERIFICA A DOPPIA CHIAVE CON FALLBACK ELEGANTE:
   * 1. Ricarica i destinatari salvati su localStorage ('vademecum_qr_recipients').
   * 2. Calcola l'hash SHA-256 del PIN inserito con `crypto.subtle.digest('SHA-256', ...)`.
   * 3. Cerca corrispondenza esatta simultanea su:
   *    - Token (identificatore dal QR code)
   *    - Nome (normalizzato case-insensitive)
   *    - pinHash (digest SHA-256)
   * 4. Esito:
   *    - Match esatto -> sblocca il messaggio confidenziale dedicato.
   *    - Qualsiasi mancata corrispondenza -> NON mostra errori o allarmi, ma presenta
   *      con naturalezza il testo pubblico del Manifesto "Inno alla Vita".
   *
   * INTEGRAZIONE BACKEND REALE (FUTURA):
   * Sostituire la verifica locale con una richiesta `POST /api/qr/verify` inviando { token, nome, pin }.
   * Il server eseguirà il confronto sicuro su database e restituirà direttamente o il messaggio
   * riservato oppure quello pubblico, impedendo che i messaggi privati risiedano sul client.
   */
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);

    try {
      const currentRecipients = loadQRRecipients();
      const trimmedToken = tokenInput.trim();
      const normalizedName = nameInput.trim().toLowerCase();
      const enteredPinHash = await hashPinSha256(pinInput);

      const matched = currentRecipients.find(
        (r) =>
          r.token.trim() === trimmedToken &&
          r.nome.trim().toLowerCase() === normalizedName &&
          r.pinHash === enteredPinHash
      );

      if (matched) {
        setOutcome({
          type: 'personal',
          recipientName: matched.nome,
          message: matched.messaggio
        });
      } else {
        // FALLBACK ELEGANTE: nessun messaggio d'errore; l'utente vede il messaggio pubblico solare
        setOutcome({
          type: 'public',
          message: getPublicManifestoText()
        });
      }
    } catch (err) {
      console.warn('Errore durante verifica SHA-256:', err);
      setOutcome({
        type: 'public',
        message: getPublicManifestoText()
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleReset = () => {
    setNameInput('');
    setPinInput('');
    setOutcome({ type: 'idle' });
  };

  return (
    <div className={`scanner-qr-wrapper relative w-full max-w-[210mm] mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-hidden ${className}`}>

      {/* =========================================================================
          INTESTAZIONE DEL SIMULATORE
         ========================================================================= */}
      <div className="p-3 sm:p-4 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <ScanLine className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider truncate">
              Foglio 17 • Scanner QR & Verifica Doppia Chiave
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Simulazione accesso da santino speciale con Fallback Elegante
            </div>
          </div>
        </div>

        {outcome.type !== 'idle' && (
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Nuova Verifica</span>
          </button>
        )}
      </div>

      <div className="p-4 sm:p-6 space-y-6">

        {/* =======================================================================
            STRUMENTO RAPIDO DI SIMULAZIONE PROTOTIPO (SELEZIONE TOKEN)
           ======================================================================= */}
        <section className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-amber-600" />
                <span>Tocca un QR di esempio</span>
              </span>
              <p className="text-[11px] text-slate-500 italic">
                (senza fotocamera: scegli uno dei QR qui sotto per testare il sistema)
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {demoRecipients.length === 0 ? (
              <div className="text-xs text-slate-500 italic p-2 bg-slate-100 rounded-lg">
                Nessun destinatario disponibile. Creane uno nel Foglio 16 (Generatore QR Adesivi) per testare lo Scanner.
              </div>
            ) : (
              demoRecipients.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setTokenInput(r.token);
                    setOutcome({ type: 'idle' });
                  }}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition cursor-pointer ${
                    tokenInput.trim() === r.token
                      ? 'bg-amber-400 text-slate-950 border-amber-500 font-bold'
                      : 'bg-white text-slate-700 border-slate-300 hover:border-amber-400'
                  }`}
                >
                  QR {r.nome} ({r.token.slice(0, 8)}...)
                </button>
              ))
            )}
          </div>
        </section>

        {/* =======================================================================
            SCHERMATA DI INSERIMENTO CREDENZIALI (COME APPARE ALLO SMARTPHONE)
           ======================================================================= */}
        <section className="max-w-lg mx-auto bg-gradient-to-b from-amber-50/50 to-white border-2 border-amber-200 rounded-2xl p-5 sm:p-7 shadow-xs space-y-5">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto border border-amber-200">
              <Sun className="w-6 h-6" />
            </div>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-slate-900">
              Un Pensiero Speciale per Te
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Inserisci il tuo <strong>Nome</strong> e il tuo <strong>PIN</strong> personale per leggere il messaggio lasciato per te, oppure prosegui per leggere il saluto collettivo alla vita.
            </p>
          </div>

          <form onSubmit={handleVerify} className="space-y-3.5">
            {/* 1. Token dal QR Code */}
            <div>
              <label htmlFor="scanner-token" className="block text-xs font-semibold text-slate-700 mb-1">
                Token QR rilevato
              </label>
              <div className="relative flex items-center">
                <QrCode className="w-4 h-4 text-slate-400 absolute left-3" />
                <input
                  id="scanner-token"
                  type="text"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  placeholder="Incolla o seleziona l'UUID del QR code..."
                  className="w-full pl-9 pr-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-amber-500"
                />
              </div>
            </div>

            {/* 2. Nome */}
            <div>
              <label htmlFor="scanner-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Il tuo Nome
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-slate-400 absolute left-3" />
                <input
                  id="scanner-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Es. Figlio 1"
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-amber-500"
                />
              </div>
            </div>

            {/* 3. PIN */}
            <div>
              <label htmlFor="scanner-pin" className="block text-xs font-semibold text-slate-700 mb-1">
                Il tuo PIN personale
              </label>
              <div className="relative flex items-center">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3" />
                <input
                  id="scanner-pin"
                  type={showPin ? 'text' : 'password'}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Inserisci il PIN..."
                  className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm font-mono bg-white border border-slate-300 rounded-xl focus:outline-hidden focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  aria-label={showPin ? 'Nascondi PIN' : 'Mostra PIN'}
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{isVerifying ? 'Apertura messaggio...' : 'Apri il Messaggio'}</span>
            </button>
          </form>
        </section>

        {/* =======================================================================
            RISULTATO SBLOCCO: MESSAGGIO RISERVATO OPPURE FALLBACK ELEGANTE
            (In caso di mismatch, NON vengono mostrati errori o avvisi)
           ======================================================================= */}
        {outcome.type === 'personal' && (
          <section className="max-w-xl mx-auto bg-gradient-to-br from-emerald-50 via-white to-amber-50/50 border-2 border-emerald-400 rounded-2xl p-6 sm:p-8 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Heart className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-emerald-800">
                    Messaggio Personale Riservato
                  </div>
                  <h3 className="text-lg font-serif font-bold text-slate-900">
                    Ciao {outcome.recipientName}
                  </h3>
                </div>
              </div>
              <Shield className="w-5 h-5 text-emerald-600 shrink-0" />
            </div>

            <p className="text-sm sm:text-base font-serif text-slate-800 leading-relaxed whitespace-pre-line">
              {outcome.message}
            </p>

            <div className="pt-3 border-t border-emerald-200/80 text-right text-xs font-serif italic text-emerald-900">
              Con tutto il mio affetto, per sempre con te.
            </div>
          </section>
        )}

        {outcome.type === 'public' && (
          <section className="max-w-xl mx-auto bg-gradient-to-br from-amber-50 via-white to-amber-50/30 border-2 border-amber-300 rounded-2xl p-6 sm:p-8 shadow-md space-y-4">
            <div className="flex items-center gap-2.5 border-b border-amber-200 pb-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Sun className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-800">
                  Inno alla Vita • Saluto a Tutti Voi
                </div>
                <h3 className="text-lg font-serif font-bold text-slate-900">
                  Grazie per aver camminato con me
                </h3>
              </div>
            </div>

            <div className="text-sm font-serif text-slate-800 leading-relaxed whitespace-pre-line">
              {outcome.message}
            </div>

            <div className="pt-3 border-t border-amber-200/80 text-right text-xs font-serif italic text-amber-900">
              Alzate un calice e vivete con gioia!
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

export default ScannerQR;
