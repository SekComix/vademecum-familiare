import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  QrCode,
  Printer,
  Plus,
  Trash2,
  KeyRound,
  ShieldCheck,
  Copy,
  Check,
  RotateCcw,
  X,
  ScanLine,
  Info,
  Eye,
  EyeOff,
  Scissors
} from 'lucide-react';
import {
  QRRecipient,
  STORAGE_KEY_QR_RECIPIENTS,
  DEFAULT_MOCK_RECIPIENTS,
  hashPinSha256,
  generateUniqueToken,
  loadQRRecipients
} from '../utils/qrSecurity';

export interface GeneratoreQRAdesiviProps {
  className?: string;
  /** Callback opzionale per saltare direttamente allo Scanner QR (Foglio 17) precompilando il token */
  onTestInScanner?: (token: string) => void;
}

export const GeneratoreQRAdesivi: React.FC<GeneratoreQRAdesiviProps> = ({
  className = '',
  onTestInScanner
}) => {
  const printLabelsRef = useRef<HTMLDivElement>(null);

  // Stato destinatari persistito su localStorage ('vademecum_qr_recipients')
  const [recipients, setRecipients] = useState<QRRecipient[]>(loadQRRecipients);

  // Mappa token -> DataURL PNG del QR Code (il QR codifica ESCLUSIVAMENTE il token UUID)
  const [qrDataUrls, setQrDataUrls] = useState<Record<string, string>>({});

  // Stato del form di inserimento nuovo destinatario
  const [newName, setNewName] = useState<string>('');
  const [newPin, setNewPin] = useState<string>('');
  const [newMessage, setNewMessage] = useState<string>('');
  const [showNewPin, setShowNewPin] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isHashing, setIsHashing] = useState<boolean>(false);

  // Opzione per mostrare/nascondere il nome sull'etichetta adesiva (utile per sapere su quale santino incollarla)
  const [showNameOnSticker, setShowNameOnSticker] = useState<boolean>(true);

  // Stato UI: copia token, modali reset & fallback stampa
  const [copiedTokenId, setCopiedTokenId] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [showPrintFallback, setShowPrintFallback] = useState<boolean>(false);

  // Salvataggio automatico su localStorage ad ogni modifica dell'elenco destinatari
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_QR_RECIPIENTS, JSON.stringify(recipients));
    } catch (err) {
      console.warn('Errore salvataggio destinatari QR su localStorage:', err);
    }
  }, [recipients]);

  // Generazione asincrona delle immagini QR Code.
  // NOTA DI SICUREZZA: il payload del QR contiene esclusivamente `r.token` (UUID univoco anonimo),
  // mai il nome del destinatario né il testo del messaggio confidenziale.
  useEffect(() => {
    let active = true;
    const buildQRCodes = async () => {
      const nextMap: Record<string, string> = {};
      for (const r of recipients) {
        try {
          const url = await QRCode.toDataURL(r.token, {
            width: 240,
            margin: 1,
            errorCorrectionLevel: 'M',
            color: {
              dark: '#0f172a',
              light: '#ffffff'
            }
          });
          nextMap[r.id] = url;
        } catch (err) {
          console.warn(`Errore generazione QR per ${r.id}:`, err);
        }
      }
      if (active) setQrDataUrls(nextMap);
    };
    buildQRCodes();
    return () => {
      active = false;
    };
  }, [recipients]);

  // Chiusura modali con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowResetModal(false);
        setShowPrintFallback(false);
      }
    };
    if (showResetModal || showPrintFallback) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showResetModal, showPrintFallback]);

  /**
   * Aggiunge un nuovo destinatario eseguendo prima l'hashing SHA-256 del PIN.
   * Il PIN in chiaro viene scartato immediatamente dopo il calcolo del digest.
   * In produzione, questa operazione verrà sostituita da una POST su endpoint protetto del backend.
   */
  const handleAddRecipient = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = newName.trim();
    const trimmedPin = newPin.trim();
    const trimmedMsg = newMessage.trim();

    if (!trimmedName || !trimmedPin || !trimmedMsg) {
      setFormError('Compila Nome destinatario, PIN personale e Messaggio riservato.');
      return;
    }

    if (trimmedPin.length < 4) {
      setFormError('Il PIN deve avere almeno 4 caratteri per garantire una protezione minima.');
      return;
    }

    try {
      setIsHashing(true);
      // Calcolo digest SHA-256 tramite Web Crypto API: il PIN in chiaro NON viene mai salvato
      const pinHash = await hashPinSha256(trimmedPin);
      const uniqueToken = generateUniqueToken();

      const newRecipient: QRRecipient = {
        id: `qr-${Date.now()}`,
        token: uniqueToken,
        nome: trimmedName,
        pinHash,
        messaggio: trimmedMsg,
        createdAt: new Date().toLocaleDateString('it-IT')
      };

      setRecipients((prev) => [...prev, newRecipient]);
      setNewName('');
      setNewPin('');
      setNewMessage('');
    } catch (err) {
      console.warn('Errore durante hashing PIN:', err);
      setFormError('Impossibile calcolare l’impronta crittografica del PIN in questo browser.');
    } finally {
      setIsHashing(false);
    }
  };

  const handleDeleteRecipient = (id: string) => {
    setRecipients((prev) => prev.filter((r) => r.id !== id));
  };

  const handleCopyToken = async (recipient: QRRecipient) => {
    try {
      await navigator.clipboard.writeText(recipient.token);
      setCopiedTokenId(recipient.id);
      setTimeout(() => setCopiedTokenId(null), 1800);
    } catch {
      // Fallback silenzioso se clipboard API non permessa
    }
  };

  const handleConfirmReset = () => {
    setRecipients(DEFAULT_MOCK_RECIPIENTS);
    setShowResetModal(false);
  };

  /**
   * Apertura finestra di stampa pulita dedicata esclusivamente alle etichette adesive 4cm x 8cm su foglio A4.
   * Implementa la stessa logica sicura degli altri fogli con barra sticky e fallback modale se popup bloccati.
   */
  const handleStampaEtichetteA4 = () => {
    try {
      const printWin = window.open('', '_blank', 'width=950,height=1200');
      if (!printWin) {
        setShowPrintFallback(true);
        return;
      }

      let stylesHtml = '';
      const styleElements = document.querySelectorAll('style, link[rel="stylesheet"]');
      styleElements.forEach((el) => {
        stylesHtml += el.outerHTML;
      });

      const contentHtml = printLabelsRef.current ? printLabelsRef.current.innerHTML : '';

      printWin.document.open();
      printWin.document.write(`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Foglio 16 — Stampa Etichette Adesive QR (4cm x 8cm)</title>
  ${stylesHtml}
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm;
    }
    body {
      background: white !important;
      color: #0f172a !important;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      margin: 0 !important;
      padding: 0 !important;
    }
    .sticky-print-bar {
      position: sticky;
      top: 0;
      z-index: 99999;
      background-color: #0f172a;
      color: #f8fafc;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.15);
      border-bottom: 1px solid #334155;
    }
    @media print {
      .sticky-print-bar {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="sticky-print-bar">
    <div style="font-size: 13px; font-weight: 500; color: #cbd5e1; display: flex; align-items: center; gap: 8px;">
      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #f59e0b;"></span>
      <span>Foglio A4 Etichette Adesive (4cm × 8cm) — Clicca <strong>Stampa Etichette A4</strong> per procedere.</span>
    </div>
    <div style="display: flex; align-items: center; gap: 10px;">
      <button
        onclick="window.print()"
        style="background-color: #f59e0b; color: #020617; font-weight: 700; font-size: 13px; padding: 8px 18px; border-radius: 8px; border: none; cursor: pointer;"
      >
        Stampa Etichette A4
      </button>
      <button
        onclick="window.close()"
        style="background-color: #334155; color: #f8fafc; font-weight: 600; font-size: 13px; padding: 8px 14px; border-radius: 8px; border: none; cursor: pointer;"
      >
        Chiudi
      </button>
    </div>
  </div>

  <div style="max-width: 210mm; margin: 12px auto; padding: 8px;">
    ${contentHtml}
  </div>
</body>
</html>`);
      printWin.document.close();
    } catch (err) {
      console.warn('Errore apertura finestra stampa etichette:', err);
      setShowPrintFallback(true);
    }
  };

  return (
    <div className={`generatore-qr-wrapper relative w-full max-w-[210mm] mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-hidden ${className}`}>

      {/* =========================================================================
          BARRA DI CONTROLLO SUPERIORE
         ========================================================================= */}
      <div className="p-3 sm:p-4 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <QrCode className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider truncate">
              Foglio 16 • Generatore QR Adesivi Riservati
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Doppia chiave crittografica: Token anonimo su QR + Hash SHA-256 PIN
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Ripristina Demo</span>
            <span className="sm:hidden">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleStampaEtichetteA4}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Stampa Etichette A4</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-6">

        {/* =======================================================================
            SPIEGAZIONE ARCHITETTURA DI SICUREZZA (PROTOTIPO -> BACKEND)
           ======================================================================= */}
        <section className="bg-amber-50/70 border border-amber-300 rounded-xl p-4 space-y-2 print:hidden">
          <div className="flex items-center gap-2 text-amber-950 font-serif font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Modello di Sicurezza a Doppia Chiave (Santini Personalizzati)</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            Ogni QR code adesivo contiene <strong>esclusivamente un Token UUID anonimo</strong> (nessun nome e nessun messaggio al suo interno). Il PIN personale scelto viene trasformato istantaneamente in un'impronta crittografica irreversibile tramite <code className="text-[11px] bg-white px-1 py-0.5 rounded border border-amber-200">crypto.subtle.digest('SHA-256')</code> prima di essere salvato.
          </p>
          <div className="text-[11px] text-amber-900 bg-white/80 px-3 py-2 rounded-lg border border-amber-200 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>PIN demo precaricati per test immediato nello Scanner (Foglio 17):</strong>{' '}
              <em>Figlio 1</em> → PIN <code className="font-mono font-bold">1234</code> •{' '}
              <em>Figlio 2</em> → PIN <code className="font-mono font-bold">5678</code> •{' '}
              <em>Amico Intimo</em> → PIN <code className="font-mono font-bold">9012</code>.
            </span>
          </div>
        </section>

        {/* Banner condizionale destinatari dimostrativi attivi */}
        {recipients.some((r) => r.isDemo === true || r.id.startsWith('qr-mock-')) && (
          <section className="bg-amber-50 border-l-4 border-amber-600 rounded-r-xl p-4 text-xs sm:text-sm text-amber-950 leading-relaxed print:hidden">
            ⚠️ <strong>Destinatari dimostrativi attivi</strong>: i 3 destinatari attuali (Figlio 1, Figlio 2, Amico Intimo) sono solo per testare lo Scanner QR.{' '}
            <strong>Sostituiscili con destinatari reali</strong> prima di stampare le etichette definitive. Puoi eliminarli con il cestino o sostituirli creando nuovi destinatari.
          </section>
        )}

        {/* =======================================================================
            FORM AGGIUNGI NUOVO DESTINATARIO CON HASHING SHA-256
           ======================================================================= */}
        <section className="bg-slate-50 border border-slate-300 rounded-xl p-4 sm:p-5 space-y-4 print:hidden">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-serif font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-700" />
              <span>Aggiungi Destinatario Riservato</span>
            </h2>
            <span className="text-[11px] text-slate-500">
              {recipients.length} {recipients.length === 1 ? 'etichetta' : 'etichette'} attive
            </span>
          </div>

          <form onSubmit={handleAddRecipient} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="qr-name-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome o Ruolo Destinatario (es. [NOME FIGLIO])
                </label>
                <input
                  id="qr-name-input"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Es. Figlio 1 o Amico Intimo"
                  className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <div>
                <label htmlFor="qr-pin-input" className="block text-xs font-semibold text-slate-700 mb-1">
                  PIN Personale (verrà salvato solo l'hash SHA-256)
                </label>
                <div className="relative flex items-center">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3" />
                  <input
                    id="qr-pin-input"
                    type={showNewPin ? 'text' : 'password'}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="Min. 4 caratteri (es. 2468)"
                    className="w-full pl-9 pr-9 py-2 text-xs sm:text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPin(!showNewPin)}
                    className="absolute right-2.5 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    aria-label={showNewPin ? 'Nascondi PIN' : 'Mostra PIN'}
                  >
                    {showNewPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="qr-msg-input" className="block text-xs font-semibold text-slate-700 mb-1">
                Messaggio Confidenziale (sbloccabile solo con Token + Nome + PIN esatto)
              </label>
              <textarea
                id="qr-msg-input"
                rows={3}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Scrivi qui il messaggio personale destinato solo a questa persona..."
                className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-amber-500"
              />
            </div>

            {formError && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
                {formError}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isHashing}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-xl shadow-xs transition cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-400" />
                <span>{isHashing ? 'Calcolo SHA-256...' : 'Genera QR Univoco & Salva'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* =======================================================================
            ELENCO DESTINATARI REGISTRATI (CON HASH TRONCATO & AZIONI RAPIDE)
           ======================================================================= */}
        <section className="space-y-3 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
              Registro Destinatari & Token Univoci
            </h3>
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showNameOnSticker}
                onChange={(e) => setShowNameOnSticker(e.target.checked)}
                className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
              <span>Mostra nome sull'etichetta adesiva (per incollarla sul santino giusto)</span>
            </label>
          </div>

          <div className="space-y-2.5">
            {recipients.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-amber-300 transition"
              >
                <div className="min-w-0 space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif font-bold text-sm text-slate-900">{r.nome}</span>
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                      SHA-256: {r.pinHash.slice(0, 12)}...
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 truncate" title={r.token}>
                    Token QR: <span className="text-slate-800">{r.token}</span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 italic">“{r.messaggio}”</p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyToken(r)}
                    title="Copia Token UUID negli appunti"
                    className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                  >
                    {copiedTokenId === r.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copiato</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copia Token</span>
                      </>
                    )}
                  </button>

                  {onTestInScanner && (
                    <button
                      type="button"
                      onClick={() => onTestInScanner(r.token)}
                      title="Apri Foglio 17 (Scanner QR) con questo Token precompilato"
                      className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition cursor-pointer"
                    >
                      <ScanLine className="w-3.5 h-3.5 text-amber-700" />
                      <span>Testa Scanner</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteRecipient(r.id)}
                    title="Elimina destinatario"
                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =======================================================================
            ANTEPRIMA GRIGLIA ETICHETTE ADESIVE A4 (DIMENSIONI REALI 4cm x 8cm)
            Questa sezione viene estratta nella finestra di stampa dedicata.
           ======================================================================= */}
        <section className="space-y-3">
          <div className="flex items-center justify-between print:hidden">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Scissors className="w-4 h-4 text-amber-700" />
              <span>Anteprima Foglio A4 Etichette Adesive (4 cm × 8 cm)</span>
            </h3>
            <span className="text-[11px] text-slate-500">
              Ritagliare lungo il bordo tratteggiato o stampare su fogli adesivi A4
            </span>
          </div>

          <div
            ref={printLabelsRef}
            className="bg-slate-100/70 border border-slate-200 rounded-xl p-4 sm:p-6 print:bg-white print:border-none print:p-0"
          >
            <div className="mb-3 pb-2 border-b border-slate-300 flex items-center justify-between text-[11px] text-slate-600">
              <span className="font-serif font-bold text-slate-900">
                Vademecum Familiare • Foglio Etichette QR Riservate (Formato 4 cm × 8 cm)
              </span>
              <span className="font-mono">Contenuto QR: solo Token UUID</span>
            </div>

            {recipients.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                Nessun destinatario configurato. Aggiungi almeno un destinatario sopra per generare le etichette.
              </div>
            ) : (
              /* Griglia A4 a 2 colonne di etichette 80mm x 40mm (8cm larghezza x 4cm altezza) */
              <div className="flex flex-wrap justify-center sm:justify-start gap-3 print:grid print:grid-cols-2 print:gap-4">
                {recipients.map((r) => (
                  <div
                    key={r.id}
                    className="w-[80mm] h-[40mm] bg-white border border-dashed border-slate-400 rounded-md p-2.5 flex items-center gap-3 box-border break-inside-avoid shadow-2xs print:shadow-none"
                  >
                    {/* Sinistra: Immagine QR Code contenente ESCLUSIVAMENTE r.token */}
                    <div className="w-[30mm] h-[30mm] shrink-0 flex items-center justify-center border border-slate-200 rounded bg-white p-0.5">
                      {qrDataUrls[r.id] ? (
                        <img
                          src={qrDataUrls[r.id]}
                          alt={`QR Token per ${r.nome}`}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-[9px] text-slate-400">QR...</span>
                      )}
                    </div>

                    {/* Destra: Informazioni fisiche dell'etichetta sul santino */}
                    <div className="min-w-0 flex-1 flex flex-col justify-between h-full py-0.5">
                      <div>
                        <div className="text-[8pt] font-mono uppercase tracking-wider text-amber-800 font-bold">
                          Messaggio Riservato
                        </div>
                        {showNameOnSticker && (
                          <div className="text-[10.5pt] font-serif font-bold text-slate-900 truncate mt-0.5">
                            Per: {r.nome}
                          </div>
                        )}
                        <p className="text-[7.5pt] text-slate-600 leading-tight mt-1">
                          Inquadra il QR e inserisci il tuo Nome e PIN personale.
                        </p>
                      </div>

                      <div className="border-t border-slate-200 pt-1 text-[6.5pt] font-mono text-slate-500 truncate">
                        ID: {r.token.slice(0, 18)}...
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

      </div>

      {/* =========================================================================
          MODALE CONFERMA RIPRISTINO MOCK DEFAULT
         ========================================================================= */}
      {showResetModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowResetModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900">
                    Ripristinare i destinatari demo?
                  </h3>
                  <p className="text-xs text-slate-500">Sovrascrive l'elenco locale</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
                aria-label="Chiudi finestra modale"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 bg-amber-50/60 p-3 rounded-xl border border-amber-200">
              Tutti i destinatari personalizzati verranno sostituiti con i 3 destinatari prototipo (Figlio 1, Figlio 2, Amico Intimo).
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 text-xs font-bold text-white bg-amber-700 hover:bg-amber-800 rounded-xl shadow-xs transition cursor-pointer"
              >
                Conferma ripristino
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODALE FALLBACK STAMPA BLOCCATA
         ========================================================================= */}
      {showPrintFallback && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowPrintFallback(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <Printer className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900">
                    Stampa etichette non disponibile in questa modalità
                  </h3>
                  <p className="text-xs text-slate-500">Consenti i popup oppure stampa la pagina</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintFallback(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
                aria-label="Chiudi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
              Il browser ha bloccato l'apertura della finestra di stampa. Consenti i popup per questo sito, oppure premi{' '}
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">Ctrl+P</kbd> (Windows) o{' '}
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">Cmd+P</kbd> (Mac).
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowPrintFallback(false)}
                className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl cursor-pointer"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeneratoreQRAdesivi;
