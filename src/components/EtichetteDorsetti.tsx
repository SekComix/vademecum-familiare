import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  Printer,
  Calendar,
  BookMarked,
  QrCode,
  Scissors,
  RotateCcw,
  CheckCircle2,
  Ruler,
  Link as LinkIcon,
  Type,
  X,
  Info
} from 'lucide-react';

export interface EtichetteDorsettiProps {
  className?: string;
}

export const STORAGE_KEY_DORSETTI_DATA = 'vademecum_dorsetti_data';
export const STORAGE_KEY_DORSETTI_TITOLO = 'vademecum_dorsetti_titolo';
export const STORAGE_KEY_DORSETTI_SOTTOTITOLO = 'vademecum_dorsetti_sottotitolo';
export const STORAGE_KEY_DORSETTI_LARGHEZZA = 'vademecum_dorsetti_larghezza_cm';
export const STORAGE_KEY_DORSETTI_URL = 'vademecum_dorsetti_qr_url';

export const DEFAULT_DORSO_TITOLO = 'VADEMECUM FAMILIARE E PATRIMONIALE';
export const DEFAULT_DORSO_SOTTOTITOLO = 'CUSTODIRE CON CURA';
export const DEFAULT_DORSO_LARGHEZZA_CM = 4;

function getTodayFormatted(): string {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function getDefaultQrUrl(): string {
  if (typeof window !== 'undefined' && window.location && window.location.origin) {
    return window.location.origin;
  }
  return 'https://vademecum.example';
}

export const EtichetteDorsetti: React.FC<EtichetteDorsettiProps> = ({ className = '' }) => {
  // Ref al solo foglio A4 stampabile (esclude controlli di configurazione e pulsanti)
  const printSheetRef = useRef<HTMLDivElement>(null);

  // Data scheda (GG/MM/AAAA) salvata in localStorage con chiave 'vademecum_dorsetti_data'
  const [dorsettiData, setDorsettiData] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DORSETTI_DATA);
      if (saved) return saved;
    } catch (err) {
      console.warn('Errore lettura vademecum_dorsetti_data:', err);
    }
    return getTodayFormatted();
  });

  // Configurazione editabile del dorso
  const [titoloDorso, setTitoloDorso] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DORSETTI_TITOLO);
      if (saved !== null) return saved;
    } catch {
      // ignora
    }
    return DEFAULT_DORSO_TITOLO;
  });

  const [sottotitoloDorso, setSottotitoloDorso] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DORSETTI_SOTTOTITOLO);
      if (saved !== null) return saved;
    } catch {
      // ignora
    }
    return DEFAULT_DORSO_SOTTOTITOLO;
  });

  const [larghezzaCm, setLarghezzaCm] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DORSETTI_LARGHEZZA);
      const parsed = saved ? parseFloat(saved) : DEFAULT_DORSO_LARGHEZZA_CM;
      if (!Number.isNaN(parsed) && parsed >= 3 && parsed <= 8) return parsed;
    } catch {
      // ignora
    }
    return DEFAULT_DORSO_LARGHEZZA_CM;
  });

  const [qrUrl, setQrUrl] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DORSETTI_URL);
      if (saved !== null) return saved;
    } catch {
      // ignora
    }
    return getDefaultQrUrl();
  });

  // Data URL PNG del QR code generato dinamicamente con la libreria `qrcode`
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrError, setQrError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState<boolean>(false);
  const [showPrintFallback, setShowPrintFallback] = useState<boolean>(false);

  // Salvataggio automatico della data e dei parametri del dorso su localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DORSETTI_DATA, dorsettiData);
      localStorage.setItem(STORAGE_KEY_DORSETTI_TITOLO, titoloDorso);
      localStorage.setItem(STORAGE_KEY_DORSETTI_SOTTOTITOLO, sottotitoloDorso);
      localStorage.setItem(STORAGE_KEY_DORSETTI_LARGHEZZA, String(larghezzaCm));
      localStorage.setItem(STORAGE_KEY_DORSETTI_URL, qrUrl);
      setJustSaved(true);
      const timer = setTimeout(() => setJustSaved(false), 1600);
      return () => clearTimeout(timer);
    } catch (err) {
      console.warn('Errore salvataggio configurazione dorsetti:', err);
    }
  }, [dorsettiData, titoloDorso, sottotitoloDorso, larghezzaCm, qrUrl]);

  /**
   * Generazione del QR code tramite `qrcode` (QRCode.toDataURL).
   * Usiamo errorCorrectionLevel 'H' (30% di tolleranza) e dimensione 320px per garantire
   * la leggibilità nitida in stampa su dorso stretto (3–4 cm) anche a faldone chiuso in libreria.
   */
  useEffect(() => {
    let active = true;
    const targetUrl = qrUrl.trim() || 'https://vademecum.example';

    const generateQr = async () => {
      try {
        setQrError(null);
        const url = await QRCode.toDataURL(targetUrl, {
          width: 320,
          margin: 1,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#0f172a',
            light: '#ffffff'
          }
        });
        if (active) setQrDataUrl(url);
      } catch (err) {
        console.warn('Errore generazione QR dorso:', err);
        if (active) setQrError('Impossibile generare il QR code per l’URL inserito.');
      }
    };

    generateQr();
    return () => {
      active = false;
    };
  }, [qrUrl]);

  // Chiusura modale fallback stampa con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPrintFallback(false);
    };
    if (showPrintFallback) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showPrintFallback]);

  const handleLarghezzaChange = (val: string) => {
    const parsed = parseFloat(val);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(8, Math.max(3, parsed));
    setLarghezzaCm(clamped);
  };

  const handleResetDefaults = () => {
    setTitoloDorso(DEFAULT_DORSO_TITOLO);
    setSottotitoloDorso(DEFAULT_DORSO_SOTTOTITOLO);
    setLarghezzaCm(DEFAULT_DORSO_LARGHEZZA_CM);
    setQrUrl(getDefaultQrUrl());
  };

  const handleInputSelectAll = (
    e: React.FocusEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>
  ) => {
    const target = e.currentTarget;
    setTimeout(() => {
      target.select();
    }, 25);
  };

  /**
   * Gestione Stampa Sicura in nuova finestra pulita:
   * - Apertura sincrona `window.open('', '_blank', 'width=950,height=1200')` sul click dell'utente.
   * - Copia dei fogli di stile compilati dal documento principale.
   * - Inserimento del solo foglio A4 con le due strisce (`printSheetRef.current.innerHTML`),
   *   escludendo tutti i campi di configurazione.
   * - Barra sticky superiore con "Stampa questa scheda" e "Chiudi" nascosta in `@media print`.
   * - Modale fallback se il browser blocca i popup.
   */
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

      const contentHtml = printSheetRef.current ? printSheetRef.current.innerHTML : '';

      printWin.document.open();
      printWin.document.write(`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Foglio 20 — Etichette e Dorsetti per il Faldone Fisico (Stampa A4)</title>
  ${stylesHtml}
      <style>
    @page {
      size: A4 portrait;
      margin: 5mm;
    }
    body {
      background: #f1f5f9 !important;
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
    .print-page-frame {
      display: flex;
      justify-content: center;
      padding: 16px;
    }
    @media print {
      body {
        background: white !important;
      }
      .sticky-print-bar {
        display: none !important;
      }
      .print-page-frame {
        padding: 0 !important;
        margin: 0 !important;
      }
      .dorsetti-a4-sheet {
        box-shadow: none !important;
        border: none !important;
        margin: 0 auto !important;
      }
    }
  </style>
</head>
<body>
  <div class="sticky-print-bar">
    <div style="font-size: 13px; font-weight: 500; color: #cbd5e1; display: flex; align-items: center; gap: 8px;">
      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #f59e0b;"></span>
      <span>Foglio A4 Portrait (2 dorsetti affiancati da ${larghezzaCm} cm) — Scala stampa 100% (dimensioni reali).</span>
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

  <div class="print-page-frame">
    ${contentHtml}
  </div>
</body>
</html>`);
      printWin.document.close();
    } catch (err) {
      console.warn('Errore apertura finestra stampa dorsetti:', err);
      setShowPrintFallback(true);
    }
  };

  // Testo attivo (live) per calcolo proporzionale immediato mentre l'utente digita
  const activeTitleText = titoloDorso.trim() || DEFAULT_DORSO_TITOLO;
  const activeSubtitleText = sottotitoloDorso.trim() || DEFAULT_DORSO_SOTTOTITOLO;

  // Calcoli proporzionali per adattare QR e font sia alla larghezza scelta (3–8 cm)
  // sia alla lunghezza del testo, con soglie minime di leggibilità (8pt titolo, 6pt sottotitolo).
  const qrSizeCm = Math.min(Math.max(larghezzaCm - 0.65, 2.2), 3.6);
  const baseTitleFontPt =
    larghezzaCm <= 3.5 ? 14 : larghezzaCm <= 4.5 ? 17 : larghezzaCm <= 6 ? 21 : 24;
  const baseSubtitleFontPt = larghezzaCm <= 3.5 ? 8.5 : larghezzaCm <= 5 ? 10 : 12;

  const TITLE_CHAR_THRESHOLD = 40;
  const SUBTITLE_CHAR_THRESHOLD = 30;

  const titleLengthScale =
    activeTitleText.length > TITLE_CHAR_THRESHOLD
      ? TITLE_CHAR_THRESHOLD / activeTitleText.length
      : 1;
  const subtitleLengthScale =
    activeSubtitleText.length > SUBTITLE_CHAR_THRESHOLD
      ? SUBTITLE_CHAR_THRESHOLD / activeSubtitleText.length
      : 1;

  const titleFontPt = Math.max(
    8,
    Math.round(baseTitleFontPt * titleLengthScale * 10) / 10
  );
  const subtitleFontPt = Math.max(
    6,
    Math.round(baseSubtitleFontPt * subtitleLengthScale * 10) / 10
  );

  return (
    <div
      className={`etichette-dorsetti-wrapper relative w-full max-w-[210mm] mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-hidden ${className}`}
    >
      {/* =========================================================================
          BARRA CONTROLLI SUPERIORE (SOLO SCHERMO)
         ========================================================================= */}
      <div className="p-3 sm:p-4 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <BookMarked className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 truncate">
              <span>Foglio 20 • Dorsetti per Raccoglitore</span>
              {justSaved && (
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-700/50 flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3 h-3" /> Salvato
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              2 strisce verticali affiancate su A4 con QR code e guida di taglio
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Ripristina</span>
          </button>

          <button
            type="button"
            onClick={handleApriSchedaPerStampa}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Apri scheda per la stampa</span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-6">
        {/* =======================================================================
            1. INTESTAZIONE SCHEDA CON CAMPO DATA EDITABILE IN ALTO A DESTRA
           ======================================================================= */}
        <header className="border-b-2 border-slate-900 pb-4 flex flex-col md:flex-row md:items-start md:justify-between gap-4 print:hidden">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider bg-slate-900 text-amber-400 px-2.5 py-1 rounded-md">
                Foglio 20
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
                Faldone Fisico • Dorso {larghezzaCm} cm
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
              Etichette e Dorsetti per il Faldone Fisico
            </h1>

            <p className="text-xs text-slate-600 mt-1">
              Stampa su foglio A4, ritaglia lungo la linea tratteggiata e inserisci la striscia nella tasca trasparente del raccoglitore ad anelli.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
            <label
              htmlFor="dorsetti-data-input"
              className="flex items-center gap-1.5 text-xs text-slate-500 font-medium"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Data Aggiornamento:</span>
            </label>
            <input
              id="dorsetti-data-input"
              type="text"
              value={dorsettiData}
              onChange={(e) => setDorsettiData(e.target.value)}
              onFocus={handleInputSelectAll}
              onClick={handleInputSelectAll}
              placeholder="GG/MM/AAAA"
              className="mt-0.5 w-32 px-2 py-1 text-sm sm:text-base font-serif font-bold text-slate-900 md:text-right bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-amber-500 focus:outline-hidden"
            />
            <span className="text-[10px] text-amber-800 italic mt-0.5">Formato GG/MM/AAAA</span>
          </div>
        </header>

        {/* =======================================================================
            2. CONFIGURAZIONE DEL DORSO (ESCLUSA DALLA STAMPA)
           ======================================================================= */}
        <section className="bg-slate-50 border border-slate-300 rounded-xl p-4 sm:p-5 space-y-4 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-serif font-bold text-slate-900 flex items-center gap-2">
              <Type className="w-4 h-4 text-amber-700" />
              <span>Configurazione del Dorso</span>
            </h2>
            <span className="text-[11px] text-slate-500">
              Anteprima aggiornata in tempo reale
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="dorso-titolo-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Titolo principale del dorso
              </label>
              <input
                id="dorso-titolo-input"
                type="text"
                value={titoloDorso}
                onChange={(e) => setTitoloDorso(e.target.value)}
                placeholder={DEFAULT_DORSO_TITOLO}
                className="w-full px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-amber-500"
              />
            </div>

            <div>
              <label
                htmlFor="dorso-sottotitolo-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Sottotitolo
              </label>
              <input
                id="dorso-sottotitolo-input"
                type="text"
                value={sottotitoloDorso}
                onChange={(e) => setSottotitoloDorso(e.target.value)}
                placeholder={DEFAULT_DORSO_SOTTOTITOLO}
                className="w-full px-3 py-2 text-xs sm:text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-amber-500"
              />
            </div>

            <div>
              <label
                htmlFor="dorso-larghezza-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1"
              >
                <Ruler className="w-3.5 h-3.5 text-amber-700" />
                <span>Larghezza del dorso (cm, min 3 – max 8)</span>
              </label>
              <input
                id="dorso-larghezza-input"
                type="number"
                min={3}
                max={8}
                step={0.5}
                value={larghezzaCm}
                onChange={(e) => handleLarghezzaChange(e.target.value)}
                className="w-full px-3 py-2 text-xs sm:text-sm font-mono font-bold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-amber-500"
              />
            </div>

            <div>
              <label
                htmlFor="dorso-url-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1"
              >
                <LinkIcon className="w-3.5 h-3.5 text-amber-700" />
                <span>URL a cui punta il QR Code</span>
              </label>
              <input
                id="dorso-url-input"
                type="url"
                value={qrUrl}
                onChange={(e) => setQrUrl(e.target.value)}
                placeholder="https://vademecum.example"
                className="w-full px-3 py-2 text-xs sm:text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-amber-500"
              />
            </div>
          </div>

          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 flex items-start gap-2 text-xs text-amber-950">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Consiglio di stampa:</strong> imposta il formato carta su <strong>A4 Verticale</strong> con scala <strong>100% (dimensioni reali)</strong> per ottenere esattamente {larghezzaCm} cm di larghezza per ciascun dorsetto.
            </span>
          </div>

          {qrError && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-lg">
              {qrError}
            </div>
          )}
        </section>

        {/* =======================================================================
            3. ANTEPRIMA FOGLIO A4 (CONTENUTO ESTRATTO PER LA STAMPA)
           ======================================================================= */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
            <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <Scissors className="w-4 h-4 text-amber-700" />
              <span>Anteprima A4 Portrait (2 Dorsetti da {larghezzaCm} cm × 29,7 cm)</span>
            </h2>
            <span className="text-[11px] text-slate-500">
              Stampa inclusa con linea tratteggiata di taglio (area utile A4 con margini 5 mm)
            </span>
          </div>

          <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 sm:p-5 overflow-x-auto print:bg-white print:border-none print:p-0">
            {/* Area estratta dal pulsante 'Apri scheda per la stampa' */}
            <div ref={printSheetRef}>
              <div
                className="dorsetti-a4-sheet mx-auto bg-white border border-slate-300 shadow-sm flex items-center justify-center box-border print:border-none print:shadow-none"
                style={{
                  width: '198mm',
                  height: '284mm',
                  padding: '2mm 4mm'
                }}
              >
                {/* Due strisce verticali affiancate (es. 4 cm × altezza A4 con margini) */}
                <div className="w-full h-full flex items-center justify-center gap-10">
                  {[1, 2].map((stripIndex) => (
                    <div
                      key={stripIndex}
                      style={{
                        width: `${larghezzaCm}cm`,
                        height: '27.8cm',
                        border: '1.5px dashed #475569'
                      }}
                      className="relative bg-white flex flex-col items-center justify-between py-4 px-1.5 box-border shrink-0"
                    >
                      {/* Etichetta superiore di taglio / identificazione copia */}
                      <div className="w-full text-center border-b border-slate-300 pb-2 shrink-0">
                        <div className="text-[7pt] font-mono uppercase tracking-widest text-slate-500 font-bold">
                          Dorsetto #{stripIndex}
                        </div>
                        <div className="text-[7.5pt] font-mono font-bold text-slate-800 mt-0.5">
                          {dorsettiData}
                        </div>
                      </div>

                      {/* Corpo centrale: Titolo principale grande e Sottotitolo ruotati di 90° (dal basso verso l'alto) */}
                      <div className="flex-1 w-full flex items-center justify-center py-2 px-0.5 overflow-hidden min-h-0">
                        <div
                          className="max-h-full max-w-full flex flex-col items-center justify-center"
                          style={{
                            writingMode: 'vertical-rl',
                            transform: 'rotate(180deg)'
                          }}
                        >
                          <div
                            className="font-serif font-bold text-slate-950 tracking-wide text-center uppercase"
                            style={{
                              fontSize: `${titleFontPt}pt`,
                              lineHeight: 1.25,
                              whiteSpace: 'normal',
                              overflowWrap: 'break-word',
                              wordBreak: 'break-word'
                            }}
                          >
                            {activeTitleText}
                          </div>

                          {activeSubtitleText && (
                            <div
                              className="font-sans font-semibold text-amber-800 tracking-[0.14em] uppercase text-center"
                              style={{
                                fontSize: `${subtitleFontPt}pt`,
                                lineHeight: 1.25,
                                marginBlockStart: '4pt',
                                whiteSpace: 'normal',
                                overflowWrap: 'break-word',
                                wordBreak: 'break-word'
                              }}
                            >
                              {activeSubtitleText}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Fondo striscia: QR Code ad alto contrasto + didascalia leggibile a faldone chiuso */}
                      <div className="w-full pt-2.5 border-t border-slate-300 flex flex-col items-center gap-1.5 shrink-0">
                        <div
                          className="bg-white border border-slate-300 rounded p-0.5 flex items-center justify-center"
                          style={{
                            width: `${qrSizeCm}cm`,
                            height: `${qrSizeCm}cm`
                          }}
                        >
                          {qrDataUrl ? (
                            <img
                              src={qrDataUrl}
                              alt={`QR Code Faldone (${qrUrl})`}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <QrCode className="w-6 h-6 text-slate-400" />
                          )}
                        </div>

                        <div className="text-center leading-tight">
                          <div className="text-[7pt] font-mono font-bold uppercase tracking-wider text-slate-900">
                            Indice Digitale
                          </div>
                          <div className="text-[6pt] text-slate-500 break-all max-w-full px-0.5">
                            {larghezzaCm} cm • Faldone
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* =========================================================================
          MODALE FALLBACK SE IL BROWSER BLOCCA IL POPUP DI STAMPA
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
                    Finestra di stampa bloccata dal browser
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
              Il browser ha bloccato l'apertura della nuova finestra di stampa. Consenti i popup per questo sito, oppure premi{' '}
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">
                Ctrl+P
              </kbd>{' '}
              (Windows) o{' '}
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">
                Cmd+P
              </kbd>{' '}
              (Mac).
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

export default EtichetteDorsetti;
