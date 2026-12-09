import React, { useState, useEffect, useRef } from 'react';
import {
  Printer,
  Calendar,
  Sun,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Eye,
  Edit3,
  Info,
  X,
  HeartHandshake
} from 'lucide-react';

/**
 * Props per il componente ManifestoInnoAllaVita.
 * Progettato per essere integrato come Foglio 15 del Vademecum o usato in autonomia.
 */
export interface ManifestoInnoAllaVitaProps {
  className?: string;
  defaultSignature?: string;
  onBack?: () => void;
}

export const STORAGE_KEY_MANIFESTO_DATA = 'vademecum_manifesto_data';
export const STORAGE_KEY_MANIFESTO_TESTO = 'vademecum_manifesto_testo';
export const STORAGE_KEY_MANIFESTO_FIRMA = 'vademecum_manifesto_firma';

/**
 * Testo precompilato anticonvenzionale, solare e sereno.
 * Privo di espressioni lugubri o convenzionali, incentrato su gratitudine, gioia di vivere
 * e indicazioni pratiche chiare per le onoranze funebri.
 */
export const DEFAULT_MANIFESTO_TESTO = `Amici, familiari e compagni di viaggio,

se state leggendo queste righe significa che il mio turno su questa splendida giostra è arrivato al capolinea. Prima di ogni cosa voglio dirvi grazie: grazie a chi ha condiviso con me un pezzo di strada, un caffè al volo, una chiacchierata sincera, un progetto folle o anche solo una bella risata di pancia. È questo il tesoro più grande che mi porto via.

Vi chiedo un solo favore grande così: non rattristatevi e non passate la giornata a sospirare. Oggi non si celebra una fine, si festeggia tutto ciò che di bello siamo riusciti a vivere insieme. Alzate un calice, brindate alla vita, raccontatevi gli aneddoti più buffi e continuate a vivere ogni singolo giorno con curiosità, leggerezza e pienezza, esattamente come vorrei vedervi fare.

Indicazioni pratiche per le Onoranze Funebri e per l'impaginazione:
• Scegliete un carattere tipografico solare, caldo e moderno: niente caratteri gotici, niente cornici nere spesse e vietato l'uso di annunci lugubri o frasi di circostanza.
• Mettete la mia foto più sorridente e spontanea, quella in cui si vede chiaramente che me la stavo spassando.
• Per chi passerà a salutarmi, preferisco musica allegra, abbracci veri, colori luminosi e tanta gratitudine verso il futuro.

Viva la vita, sempre!`;

function getTodayFormatted(): string {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export const ManifestoInnoAllaVita: React.FC<ManifestoInnoAllaVitaProps> = ({
  className = '',
  defaultSignature = '[NOME E COGNOME]'
}) => {
  // Ref al solo contenuto A4 stampabile (esclude barra controlli, textarea di editing e modali)
  const printContentRef = useRef<HTMLDivElement>(null);

  // ---------------------------------------------------------------------------
  // 1. PERSISTENZA IN REAL-TIME SU LOCALSTORAGE
  // Ogni modifica a data, firma o testo viene salvata istantaneamente tramite useEffect.
  // Chiavi dedicate:
  // - vademecum_manifesto_data (GG/MM/AAAA)
  // - vademecum_manifesto_testo (contenuto completo del manifesto)
  // - vademecum_manifesto_firma (nome segnaposto del firmatario)
  // ---------------------------------------------------------------------------
  const [manifestoData, setManifestoData] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MANIFESTO_DATA);
      if (saved) return saved;
    } catch (err) {
      console.warn('Impossibile leggere vademecum_manifesto_data:', err);
    }
    return getTodayFormatted();
  });

  const [manifestoTesto, setManifestoTesto] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MANIFESTO_TESTO);
      if (saved !== null) return saved;
    } catch (err) {
      console.warn('Impossibile leggere vademecum_manifesto_testo:', err);
    }
    return DEFAULT_MANIFESTO_TESTO;
  });

  const [manifestoFirma, setManifestoFirma] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_MANIFESTO_FIRMA);
      if (saved !== null) return saved;
    } catch (err) {
      console.warn('Impossibile leggere vademecum_manifesto_firma:', err);
    }
    return defaultSignature;
  });

  // Feedback visivo salvataggio automatico + modali interni sicuri
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [showPrintFallback, setShowPrintFallback] = useState<boolean>(false);

  // Salvataggio automatico della data su localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MANIFESTO_DATA, manifestoData);
    } catch (err) {
      console.warn('Errore salvataggio data manifesto:', err);
    }
  }, [manifestoData]);

  // Salvataggio automatico in tempo reale del testo su localStorage + badge 'Salvato'
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MANIFESTO_TESTO, manifestoTesto);
      localStorage.setItem(STORAGE_KEY_MANIFESTO_FIRMA, manifestoFirma);
      setJustSaved(true);
      const timer = setTimeout(() => setJustSaved(false), 1800);
      return () => clearTimeout(timer);
    } catch (err) {
      console.warn('Errore salvataggio testo manifesto:', err);
    }
  }, [manifestoTesto, manifestoFirma]);

  // Chiusura modali con tasto Escape per accessibilità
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

  const handleInputSelectAll = (e: React.FocusEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    setTimeout(() => {
      target.select();
    }, 25);
  };

  const handleConfirmReset = () => {
    setManifestoTesto(DEFAULT_MANIFESTO_TESTO);
    setManifestoFirma(defaultSignature);
    setManifestoData(getTodayFormatted());
    setShowResetModal(false);
  };

  // ---------------------------------------------------------------------------
  // 2. GESTIONE STAMPA SICURA IN NUOVA FINESTRA PULITA
  // Stessa logica robusta di SchedaPAC.tsx:
  // - window.open sincrono sul click dell'utente
  // - copia di tutti gli stili compilati dalla pagina principale
  // - inserimento della sola anteprima A4 (esclusa la textarea di modifica)
  // - barra sticky superiore con 'Stampa questa scheda' e 'Chiudi' (print:hidden)
  // - modale di fallback se il browser blocca i popup
  // ---------------------------------------------------------------------------
  const handleApriSchedaPerStampa = () => {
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

      const contentHtml = printContentRef.current ? printContentRef.current.innerHTML : '';

      printWin.document.open();
      printWin.document.write(`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Foglio 15 — Manifesto — Inno alla Vita (Stampa A4)</title>
  ${stylesHtml}
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm;
    }
    body {
      background: white !important;
      color: #1e293b !important;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      padding: 0 !important;
      margin: 0 !important;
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
      <span>Anteprima Manifesto A4 — Clicca <strong>Stampa questa scheda</strong> per procedere.</span>
    </div>
    <div style="display: flex; align-items: center; gap: 10px;">
      <button
        onclick="window.print()"
        style="background-color: #f59e0b; color: #020617; font-weight: 700; font-size: 13px; padding: 8px 18px; border-radius: 8px; border: none; cursor: pointer;"
      >
        Stampa questa scheda
      </button>
      <button
        onclick="window.close()"
        style="background-color: #334155; color: #f8fafc; font-weight: 600; font-size: 13px; padding: 8px 14px; border-radius: 8px; border: none; cursor: pointer;"
      >
        Chiudi
      </button>
    </div>
  </div>

  <div style="max-width: 210mm; margin: 16px auto; padding: 0 8px;">
    ${contentHtml}
  </div>
</body>
</html>`);
      printWin.document.close();
    } catch (err) {
      console.warn('Errore apertura finestra di stampa Manifesto:', err);
      setShowPrintFallback(true);
    }
  };

  // Suddivide il testo in paragrafi preservando righe vuote ed elenchi puntati per una resa tipografica impeccabile
  const paragrafi = manifestoTesto.split(/\n{2,}/);

  return (
    <div className={`manifesto-container relative w-full max-w-[210mm] mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm print:shadow-none print:border-none overflow-x-hidden ${className}`}>

      {/* =========================================================================
          BARRA DI CONTROLLO OPERATIVO (Nascosta in stampa)
         ========================================================================= */}
      <div className="p-3 sm:p-4 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <Sun className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 truncate">
              <span>Foglio 15 • Manifesto — Inno alla Vita</span>
              {justSaved && (
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-700/50 flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3 h-3" /> Salvato
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Salvataggio automatico in tempo reale su memoria locale
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            title="Ripristina il testo predefinito solare"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition border border-slate-700 active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Ripristina Testo</span>
            <span className="sm:hidden">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleApriSchedaPerStampa}
            title="Apre la sola anteprima A4 in una nuova finestra pronta per la stampa"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Apri scheda per la stampa</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          INTESTAZIONE EDITABILE DELLA SCHEDA + EDITOR DEL MANIFESTO (print:hidden)
         ========================================================================= */}
      <div className="p-4 sm:p-6 space-y-5 bg-slate-50/70 border-b border-slate-200 print:hidden">
        {/* Intestazione interattiva con Data in alto a destra */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-md">
                Foglio 15
              </span>
              <span className="text-xs font-semibold text-amber-800 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Messaggio Positivo & Disposizioni Tipografiche
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
              Manifesto — Inno alla Vita
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Personalizza il tuo messaggio di gioia e le indicazioni pratiche per le onoranze funebri. L'anteprima A4 qui sotto si aggiorna in tempo reale.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
            <label
              htmlFor="manifesto-data-input"
              className="flex items-center gap-1.5 text-xs text-slate-500 font-medium"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Data del Manifesto:</span>
            </label>
            <input
              id="manifesto-data-input"
              type="text"
              value={manifestoData}
              onChange={(e) => setManifestoData(e.target.value)}
              onFocus={handleInputSelectAll}
              onClick={handleInputSelectAll}
              placeholder="GG/MM/AAAA"
              className="mt-1 w-36 px-2.5 py-1.5 text-sm font-serif font-bold text-slate-900 md:text-right bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-amber-500 focus:outline-hidden"
            />
            <span className="text-[10px] text-slate-400 mt-0.5">Formato GG/MM/AAAA</span>
          </div>
        </div>

        {/* Editor di testo + Firma */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="manifesto-textarea"
              className="text-xs sm:text-sm font-serif font-bold text-slate-900 flex items-center gap-2"
            >
              <Edit3 className="w-4 h-4 text-amber-600" />
              <span>Testo del Manifesto (Modifica in tempo reale)</span>
            </label>
            <span className="text-[11px] text-slate-500">
              {manifestoTesto.length} caratteri • Salvato su <code className="text-[10px]">vademecum_manifesto_testo</code>
            </span>
          </div>

          <textarea
            id="manifesto-textarea"
            value={manifestoTesto}
            onChange={(e) => {
              setManifestoTesto(e.target.value);
              setManifestoData(getTodayFormatted());
            }}
            rows={11}
            placeholder="Scrivi qui il tuo messaggio positivo e solare..."
            className="w-full p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed bg-amber-50/30 border border-slate-300 rounded-xl focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-hidden resize-y"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 flex-1">
              <label htmlFor="manifesto-firma" className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                Firma in calce:
              </label>
              <input
                id="manifesto-firma"
                type="text"
                value={manifestoFirma}
                onChange={(e) => setManifestoFirma(e.target.value)}
                onFocus={handleInputSelectAll}
                onClick={handleInputSelectAll}
                placeholder="[NOME E COGNOME]"
                className="w-full max-w-xs px-2.5 py-1 text-xs font-serif font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-amber-500 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Questa zona di modifica viene esclusa automaticamente dalla stampa.</span>
            </div>
          </div>
        </div>

        {/* Etichetta di transizione verso l'anteprima A4 */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
            <Eye className="w-4 h-4 text-amber-700" />
            <span>Anteprima Tipografica A4 in Tempo Reale</span>
          </div>
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Formato reale 210 mm • Pronto per stampa o consegna in agenzia
          </span>
        </div>
      </div>

      {/* =========================================================================
          ANTEPRIMA A4 STAMPABILE (UNICA PARTE INVIATA ALLA FINESTRA DI STAMPA)
         ========================================================================= */}
      <div className="p-3 sm:p-6 bg-slate-100/80 print:p-0 print:bg-white">
        <div
          ref={printContentRef}
          className="w-full max-w-[210mm] mx-auto bg-white border-2 border-amber-300/80 rounded-xl shadow-md p-6 sm:p-12 print:border-2 print:border-amber-500 print:shadow-none print:rounded-none print:p-8 space-y-6"
        >
          {/* Cornice decorativa solare superiore */}
          <header className="border-b-2 border-amber-400 pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-widest text-amber-800 bg-amber-100 px-2.5 py-1 rounded print:bg-amber-50 print:border print:border-amber-400">
                <Sun className="w-3.5 h-3.5 text-amber-600" />
                <span>Foglio 15 • Celebrazione della Vita</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 tracking-tight">
                Manifesto — Inno alla Vita
              </h2>
              <p className="text-xs sm:text-sm italic text-amber-900 font-serif">
                “Non si celebra una fine, si brinda alla strada percorsa insieme.”
              </p>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                Data di redazione
              </div>
              <div className="text-sm sm:text-base font-serif font-bold text-slate-900">
                {manifestoData || 'GG/MM/AAAA'}
              </div>
            </div>
          </header>

          {/* Corpo tipografico del Manifesto aggiornato in tempo reale */}
          <article className="space-y-4 text-slate-800 font-serif text-sm sm:text-[15px] leading-relaxed">
            {manifestoTesto.trim() === '' ? (
              <p className="italic text-slate-400">
                Inizia a scrivere nella casella sopra per vedere qui l'anteprima del tuo Manifesto...
              </p>
            ) : (
              paragrafi.map((blocco, idx) => {
                const lines = blocco.split('\n');
                const isBulletBlock = lines.some((l) => l.trim().startsWith('•') || l.trim().startsWith('-'));

                if (isBulletBlock) {
                  const headerLines = lines.filter((l) => !l.trim().startsWith('•') && !l.trim().startsWith('-'));
                  const bulletLines = lines.filter((l) => l.trim().startsWith('•') || l.trim().startsWith('-'));
                  return (
                    <div
                      key={idx}
                      className="bg-amber-50/70 border border-amber-300 rounded-xl p-4 space-y-2 print:bg-amber-50/40 break-inside-avoid"
                    >
                      {headerLines.map((hl, hIdx) => (
                        <p key={hIdx} className="font-sans font-bold text-xs sm:text-sm text-amber-950">
                          {hl}
                        </p>
                      ))}
                      <ul className="space-y-1.5 font-sans text-xs sm:text-[13px] text-slate-800 list-disc pl-5 marker:text-amber-600">
                        {bulletLines.map((bl, bIdx) => (
                          <li key={bIdx}>{bl.replace(/^[•\-]\s*/, '')}</li>
                        ))}
                      </ul>
                    </div>
                  );
                }

                return (
                  <p key={idx} className="whitespace-pre-line">
                    {blocco}
                  </p>
                );
              })
            )}
          </article>

          {/* Firma e nota per chi legge */}
          <footer className="pt-6 border-t border-amber-300/80 flex flex-col sm:flex-row sm:items-end justify-between gap-4 break-inside-avoid">
            <div className="flex items-center gap-2 text-xs text-amber-900 font-sans">
              <HeartHandshake className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Nota per l'agenzia funebre:</strong> attenersi fedelmente allo stile solare e positivo indicato.
              </span>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <div className="text-[11px] text-slate-500 font-sans">Con un sorriso immenso,</div>
              <div className="text-base sm:text-lg font-serif font-bold text-slate-900 mt-0.5">
                {manifestoFirma || '[NOME E COGNOME]'}
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* =========================================================================
          MODALE CONFERMA RIPRISTINO TESTO PREDEFINITO
         ========================================================================= */}
      {showResetModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manifesto-reset-title"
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
                  <h3 id="manifesto-reset-title" className="text-base font-serif font-bold text-slate-900">
                    Ripristinare il testo predefinito?
                  </h3>
                  <p className="text-xs text-slate-500">Conferma sostituzione testo Manifesto</p>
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

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-amber-50/60 p-3 rounded-xl border border-amber-200">
              Il testo attuale del Manifesto verrà sostituito con il modello solare predefinito. L'operazione non è reversibile.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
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
          MODALE FALLBACK FINESTRA STAMPA BLOCCATA
         ========================================================================= */}
      {showPrintFallback && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manifesto-print-fallback-title"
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
                  <h3 id="manifesto-print-fallback-title" className="text-base font-serif font-bold text-slate-900">
                    Stampa non disponibile in questa modalità
                  </h3>
                  <p className="text-xs text-slate-500">Istruzioni di stampa alternativa</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintFallback(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
                aria-label="Chiudi finestra modale"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <p>
                Il browser ha bloccato l'apertura della finestra. Consenti i popup per questo sito, oppure premi{' '}
                <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">Ctrl+P</kbd> (Windows) o{' '}
                <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">Cmd+P</kbd> (Mac) per stampare direttamente la pagina.
              </p>
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowPrintFallback(false)}
                className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl shadow-xs transition cursor-pointer"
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

export default ManifestoInnoAllaVita;
