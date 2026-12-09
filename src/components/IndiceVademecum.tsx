import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Calendar,
  Printer,
  ChevronRight,
  Compass,
  Award,
  LifeBuoy,
  X
} from 'lucide-react';

export interface IndiceSheetItem {
  sheetId: string;
  number: string;
  title: string;
  description: string;
}

export interface IndiceSection {
  id: string;
  code: string;
  title: string;
  items: IndiceSheetItem[];
}

export interface IndiceVademecumProps {
  onSelectSheet: (sheetId: string) => void;
  onDateChange?: (newDate: string) => void;
  className?: string;
}

export const STORAGE_KEY_INDICE_DATA = 'vademecum_indice_data';

export const INDICE_SECTIONS: IndiceSection[] = [
  {
    id: 'sezione-1',
    code: 'SEZIONE 1',
    title: 'Introduzione, emergenza e regole',
    items: [
      {
        sheetId: 'foglio-0',
        number: 'Foglio 0',
        title: 'Indice del Vademecum (questo foglio)',
        description:
          'Mappa ufficiale di tutti i fogli per argomento, regole di consultazione e accesso rapido a ogni sezione.'
      },
      {
        sheetId: 'foglio-19',
        number: 'Foglio 19',
        title: 'SOS Famiglia',
        description:
          'Guida statica immediata per i primi 30 giorni in caso di emergenza (Decesso e Incapacità): cosa fare, cosa evitare e contatti.'
      },
      {
        sheetId: 'foglio-1',
        number: 'Foglio 1',
        title: 'Situazione di partenza e obiettivi',
        description:
          'Quadro patrimoniale iniziale, regime di separazione dei beni, riserve e composizione informativa del portafoglio.'
      }
    ]
  },
  {
    id: 'sezione-2',
    code: 'SEZIONE 2',
    title: 'Conti e liquidità',
    items: [
      {
        sheetId: 'foglio-2',
        number: 'Foglio 2',
        title: 'Conti deposito e cuscinetto mutui',
        description:
          'Ripartizione della liquidità tra riserva di emergenza e cuscinetto dedicato alla continuità delle rate dei mutui.'
      }
    ]
  },
  {
    id: 'sezione-3',
    code: 'SEZIONE 3',
    title: 'Investimenti',
    items: [
      {
        sheetId: 'foglio-4',
        number: 'Foglio 4',
        title: 'PAC (Piano di Accumulo Capitale)',
        description:
          'Configurazione statica del Conto Unico Directa (VWCE, REMX, Xtrackers, WGLD) e collegamento ad Analizzatore Portafoglio.'
      }
    ]
  },
  {
    id: 'sezione-4',
    code: 'SEZIONE 4',
    title: 'Protezione e mutui',
    items: [
      {
        sheetId: 'foglio-3',
        number: 'Foglio 3',
        title: 'Polizze TCM Genertel',
        description:
          'Riepilogo delle polizze Temporanee Caso Morte, beneficiari designati e procedura per la liquidazione del capitale.'
      },
      {
        sheetId: 'foglio-14',
        number: 'Foglio 14',
        title: 'Mutui (cointestazione e garanzia)',
        description:
          'Dettaglio dei mutui residui, rate mensili, garanzie e controlli operativi per evitare scoperti.'
      },
      {
        sheetId: 'foglio-5',
        number: 'Foglio 5',
        title: 'Protocollo Gestione Rischio',
        description:
          'Regole prudenziali e misure di salvaguardia per proteggere la stabilità economica della famiglia.'
      }
    ]
  },
  {
    id: 'sezione-5',
    code: 'SEZIONE 5',
    title: 'Istruzioni operative',
    items: [
      {
        sheetId: 'foglio-6',
        number: 'Foglio 6',
        title: 'Istruzioni per mia moglie',
        description:
          'Guida chiara passo-passo per i diversi scenari familiari su polizze, mutui, conti e successione.'
      },
      {
        sheetId: 'foglio-7',
        number: 'Foglio 7',
        title: 'Calendario operativo annuale',
        description:
          'Scadenzario annuale per controlli sui conti deposito, mutui, polizze e consultazione trimestrale del portafoglio.'
      }
    ]
  },
  {
    id: 'sezione-6',
    code: 'SEZIONE 6',
    title: 'Successione e atti legali',
    items: [
      {
        sheetId: 'foglio-9',
        number: 'Foglio 9',
        title: 'Procura notarile per incapacità',
        description:
          'Riferimenti giuridici e indicazioni pratiche per attivare la procura notarile in caso di impedimento.'
      },
      {
        sheetId: 'foglio-10',
        number: 'Foglio 10',
        title: 'Testamenti',
        description:
          'Quadro generale delle disposizioni testamentarie, custodia degli originali e persone di riferimento.'
      },
      {
        sheetId: 'foglio-11',
        number: 'Foglio 11',
        title: 'Istruzioni per il notaio',
        description:
          'Elenco documenti e punti essenziali da verificare durante l’appuntamento con lo studio notarile.'
      },
      {
        sheetId: 'foglio-12',
        number: 'Foglio 12',
        title: 'Testamento olografo',
        description:
          'Requisiti formali di validità (scrittura a mano, data e firma) e linee guida di redazione.'
      },
      {
        sheetId: 'foglio-13',
        number: 'Foglio 13',
        title: 'Delega operativa in banca',
        description:
          'Indicazioni per deleghe bancarie, poteri di firma e operatività ordinaria presso lo sportello.'
      }
    ]
  },
  {
    id: 'sezione-7',
    code: 'SEZIONE 7',
    title: 'Accessi, documenti e archivio',
    items: [
      {
        sheetId: 'foglio-21',
        number: 'Foglio 21',
        title: 'Accessi, Contatti e Password',
        description:
          'Elenco cliccabile dei siti e app importanti con griglia stampabile per annotare le password a mano in busta sigillata.'
      },
      {
        sheetId: 'foglio-18',
        number: 'Foglio 18',
        title: 'Archivio documenti e polizze',
        description:
          'Custodia digitale locale in PDF di polizze, atti e contratti organizzati per persona, con backup esportabile.'
      }
    ]
  },
  {
    id: 'sezione-8',
    code: 'SEZIONE 8',
    title: 'Comunicazione e QR',
    items: [
      {
        sheetId: 'foglio-15',
        number: 'Foglio 15',
        title: 'Manifesto "Inno alla Vita"',
        description:
          'Messaggio pubblico di saluto e valori familiari pronto per la consultazione e la stampa.'
      },
      {
        sheetId: 'foglio-16',
        number: 'Foglio 16',
        title: 'Generatore QR adesivi',
        description:
          'Creazione e stampa A4 di etichette QR adesive per messaggi riservati protetti da doppia chiave.'
      },
      {
        sheetId: 'foglio-17',
        number: 'Foglio 17',
        title: 'Scanner QR',
        description:
          'Verifica e apertura dei messaggi riservati tramite Token, Nome e PIN con fallback elegante al Manifesto.'
      }
    ]
  },
  {
    id: 'sezione-9',
    code: 'SEZIONE 9',
    title: 'Faldone fisico',
    items: [
      {
        sheetId: 'foglio-20',
        number: 'Foglio 20',
        title: 'Etichette e dorsetti per il faldone',
        description:
          'Strisce verticali A4 stampabili con QR code per identificare il raccoglitore cartaceo sullo scaffale.'
      }
    ]
  },
  {
    id: 'sezione-10',
    code: 'SEZIONE 10',
    title: 'Storico',
    items: [
      {
        sheetId: 'foglio-8',
        number: 'Foglio 8',
        title: 'Modulo di sostituzione foglio (Log modifiche)',
        description:
          'Registro cronologico delle modifiche e delle sostituzioni effettuate nei fogli del raccoglitore.'
      }
    ]
  }
];

function formatTodayIt(): string {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const IndiceVademecum: React.FC<IndiceVademecumProps> = ({
  onSelectSheet,
  onDateChange,
  className = ''
}) => {
  const [sheetDate, setSheetDate] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_INDICE_DATA);
      if (saved && saved.trim()) return saved;
    } catch (err) {
      console.warn('Errore lettura vademecum_indice_data:', err);
    }
    return formatTodayIt();
  });

  const [showPrintFallback, setShowPrintFallback] = useState<boolean>(false);

  // Persistenza data in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_INDICE_DATA, sheetDate);
    } catch (err) {
      console.warn('Errore salvataggio vademecum_indice_data:', err);
    }
    if (onDateChange) {
      onDateChange(sheetDate);
    }
  }, [sheetDate, onDateChange]);

  // Chiusura modale fallback stampa con Escape
  useEffect(() => {
    if (!showPrintFallback) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPrintFallback(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPrintFallback]);

  // ---------------------------------------------------------------------------
  // STAMPA A4 IN FINESTRA STANDALONE PULITA
  // ---------------------------------------------------------------------------
  const handleStampaFoglioA4 = () => {
    try {
      const printWin = window.open('', '_blank', 'width=980,height=1200');
      if (!printWin) {
        setShowPrintFallback(true);
        return;
      }

      const sectionsHtml = INDICE_SECTIONS.map(
        (section) => `
        <div class="section-card">
          <div class="section-header">
            <span class="section-code">${escapeHtml(section.code)}</span>
            <span class="section-title">${escapeHtml(section.title)}</span>
          </div>
          <ul class="sheet-list">
            ${section.items
              .map(
                (item) => `
              <li class="sheet-item">
                <div class="sheet-top">
                  <span class="sheet-num">${escapeHtml(item.number)}</span>
                  <span class="sheet-name">${escapeHtml(item.title)}</span>
                </div>
                <div class="sheet-desc">${escapeHtml(item.description)}</div>
              </li>`
              )
              .join('')}
          </ul>
        </div>`
      ).join('');

      printWin.document.open();
      printWin.document.write(`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Foglio 0 — Indice del Vademecum (Stampa A4)</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 9mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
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
    .page-sheet {
      max-width: 210mm;
      margin: 0 auto;
      padding: 16px 18px 22px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .badge {
      display: inline-block;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 2px 8px;
      border: 1.5px solid #0f172a;
      border-radius: 5px;
      margin-bottom: 5px;
    }
    h1 {
      margin: 0 0 4px;
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 16.5pt;
      line-height: 1.2;
      color: #0f172a;
    }
    .subtitle {
      margin: 0;
      font-size: 9pt;
      color: #334155;
    }
    .date-box {
      text-align: right;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .date-label {
      font-size: 8pt;
      color: #475569;
    }
    .date-value {
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 11.5pt;
      font-weight: 700;
      color: #0f172a;
      margin-top: 2px;
    }
    .sections-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      margin-bottom: 12px;
    }
    .section-card {
      border: 1px solid #64748b;
      border-radius: 7px;
      padding: 8px 10px;
      page-break-inside: avoid;
      background: #ffffff;
    }
    .section-header {
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-bottom: 6px;
      display: flex;
      align-items: baseline;
      gap: 6px;
    }
    .section-code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 7.5pt;
      font-weight: 700;
      color: #0f172a;
      background: #e2e8f0;
      padding: 1px 5px;
      border-radius: 4px;
      white-space: nowrap;
    }
    .section-title {
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 9.5pt;
      font-weight: 700;
      color: #0f172a;
    }
    .sheet-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .sheet-item {
      padding: 4px 0;
      border-bottom: 1px dashed #e2e8f0;
    }
    .sheet-item:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
    .sheet-top {
      display: flex;
      align-items: baseline;
      gap: 6px;
      font-size: 8.5pt;
    }
    .sheet-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-weight: 700;
      font-size: 7.8pt;
      color: #0f172a;
      white-space: nowrap;
    }
    .sheet-name {
      font-weight: 700;
      color: #0f172a;
    }
    .sheet-desc {
      font-size: 7.6pt;
      color: #475569;
      line-height: 1.35;
      margin-top: 2px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1.35fr 1fr;
      gap: 10px;
      margin-bottom: 10px;
      page-break-inside: avoid;
    }
    .box {
      border: 1.5px solid #0f172a;
      border-radius: 7px;
      padding: 8px 10px;
      background: #f8fafc;
    }
    .box-gold {
      border: 2px solid #b45309;
      background: #fffbeb;
    }
    .box-title {
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 9.5pt;
      font-weight: 700;
      margin: 0 0 4px;
      color: #0f172a;
    }
    .box-text {
      margin: 0;
      font-size: 8.2pt;
      line-height: 1.45;
      color: #1e293b;
    }
    .footer {
      border-top: 1px solid #94a3b8;
      padding-top: 6px;
      display: flex;
      justify-content: space-between;
      font-size: 7.6pt;
      color: #475569;
    }
    @media print {
      .sticky-print-bar {
        display: none !important;
      }
      .page-sheet {
        padding: 0;
      }
      .box, .box-gold {
        background: #ffffff !important;
      }
    }
  </style>
</head>
<body>
  <div class="sticky-print-bar">
    <div style="font-size: 13px; font-weight: 500; color: #cbd5e1; display: flex; align-items: center; gap: 8px;">
      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #f59e0b;"></span>
      <span>Anteprima A4 — Foglio 0 (Indice del Vademecum). Clicca <strong>Stampa Foglio A4</strong> per stampare l'indice ufficiale.</span>
    </div>
    <div style="display: flex; align-items: center; gap: 10px;">
      <button
        onclick="window.print()"
        style="background-color: #f59e0b; color: #020617; font-weight: 700; font-size: 13px; padding: 8px 18px; border-radius: 8px; border: none; cursor: pointer;"
      >
        Stampa Foglio A4
      </button>
      <button
        onclick="window.close()"
        style="background-color: #334155; color: #f8fafc; font-weight: 600; font-size: 13px; padding: 8px 14px; border-radius: 8px; border: none; cursor: pointer;"
      >
        Chiudi
      </button>
    </div>
  </div>

  <div class="page-sheet">
    <div class="header">
      <div>
        <div class="badge">Foglio 0</div>
        <h1>Foglio 0 — Indice del Vademecum</h1>
        <p class="subtitle">Tutto il Vademecum in un colpo d'occhio. Clicca su un foglio per aprirlo.</p>
      </div>
      <div class="date-box">
        <div class="date-label">Ultimo Aggiornamento:</div>
        <div class="date-value">${escapeHtml(sheetDate || formatTodayIt())}</div>
        <div class="date-label" style="font-style: italic; margin-top: 2px;">Vale sempre l'ultima data</div>
      </div>
    </div>

    <div style="border: 1.5px solid #be123c; background: #fff1f2; border-radius: 7px; padding: 7px 10px; margin-bottom: 10px; font-size: 8.6pt; color: #881337; font-weight: 700;">
      In caso di emergenza, apri il Foglio 19 (SOS Famiglia).
    </div>

    <div class="sections-grid">
      ${sectionsHtml}
    </div>

    <div class="info-grid">
      <div class="box">
        <div class="box-title">Come usare questo Vademecum</div>
        <p class="box-text">
          Questo Vademecum è organizzato in fogli indipendenti. Ogni foglio è autoportante: puoi leggerlo, stamparlo e aggiornarlo senza toccare gli altri. Se modifichi un foglio, stampa la nuova versione e sostituiscila nel raccoglitore fisico. Registra la modifica nel Foglio 8.
        </p>
      </div>
      <div class="box box-gold">
        <div class="box-title">Regola d'oro</div>
        <p class="box-text">
          Vale sempre la versione con la data più recente. Se un foglio ha una data più recente, è quello che prevale.
        </p>
      </div>
    </div>

    <div class="footer">
      <span>Vademecum Patrimoniale Familiare • Foglio 0 — Indice Ufficiale (Fogli 0–21) • Vademecum v1.0</span>
      <span>Regola d'oro: Vale sempre la versione con la data più recente</span>
    </div>
  </div>
</body>
</html>`);
      printWin.document.close();
    } catch (err) {
      console.warn('Errore apertura finestra di stampa Foglio 0:', err);
      setShowPrintFallback(true);
    }
  };

  const totalSheetsCount = INDICE_SECTIONS.reduce((acc, sec) => acc + sec.items.length, 0);

  return (
    <div
      className={`relative w-full max-w-[210mm] mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm print:shadow-none print:border-none print:m-0 print:p-0 overflow-x-hidden ${className}`}
    >
      {/* =========================================================================
          BARRA DI CONTROLLO SUPERIORE (Nascosta in stampa A4)
         ========================================================================= */}
      <div className="p-3 sm:p-4 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider truncate">
              Indice Ufficiale del Vademecum • Foglio 0
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {INDICE_SECTIONS.length} sezioni tematiche • {totalSheetsCount} fogli (0–21)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStampaFoglioA4}
            id="stampaFoglio0Btn"
            title="Apre l'indice A4 pulito in una nuova finestra pronta per la stampa"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Stampa Foglio A4</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          CONTENUTO DEL FOGLIO 0 (Responsive + Stampabile A4)
         ========================================================================= */}
      <div className="p-4 sm:p-8 space-y-6 print:p-3 print:space-y-4">
        {/* -----------------------------------------------------------------------
            1. INTESTAZIONE
           ----------------------------------------------------------------------- */}
        <header className="border-b-2 border-slate-900 pb-4 print:pb-2.5 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider bg-slate-900 text-amber-400 px-2.5 py-1 rounded-md print:bg-transparent print:text-black print:border print:border-black">
                Foglio 0
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 print:hidden">
                Indice Ufficiale (0–21)
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight leading-tight">
              Foglio 0 — Indice del Vademecum
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">
              Tutto il Vademecum in un colpo d&apos;occhio. Clicca su un foglio per aprirlo.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
            <label
              htmlFor="f0-indice-data"
              className="flex items-center gap-1.5 text-xs text-slate-500 font-medium"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-600 print:text-black" />
              <span>Data (GG/MM/AAAA):</span>
            </label>
            <input
              id="f0-indice-data"
              type="text"
              value={sheetDate}
              onChange={(e) => setSheetDate(e.target.value)}
              placeholder="GG/MM/AAAA"
              className="mt-1 w-32 px-2.5 py-1 text-sm font-serif font-bold text-slate-900 bg-slate-50 border border-slate-300 rounded-lg md:text-right focus:outline-none focus:ring-2 focus:ring-amber-500 print:hidden"
            />
            <div className="hidden print:block mt-0.5 text-sm font-serif font-bold text-slate-900 md:text-right">
              {sheetDate}
            </div>
            <div className="text-[10px] text-amber-800 italic mt-0.5 print:text-slate-600">
              Vale sempre l&apos;ultima data
            </div>
          </div>
        </header>

        {/* Nota emergenza in evidenza */}
        <div
          onClick={() => onSelectSheet('foglio-19')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectSheet('foglio-19');
            }
          }}
          className="bg-rose-50 hover:bg-rose-100/80 border-2 border-rose-300 rounded-xl p-3.5 sm:p-4 flex items-center justify-between gap-3 transition cursor-pointer print:bg-white print:border-slate-900"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0 print:bg-transparent print:text-black print:border print:border-black">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <p className="text-xs sm:text-sm font-bold text-rose-950 leading-snug print:text-black">
              In caso di emergenza, apri il Foglio 19 (SOS Famiglia).
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-rose-700 shrink-0 print:hidden" />
        </div>

        {/* -----------------------------------------------------------------------
            2. BOX "COME USARE QUESTO VADEMECUM" E "REGOLA D'ORO"
           ----------------------------------------------------------------------- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 print:grid-cols-3 print:gap-2.5 break-inside-avoid">
          <section className="md:col-span-2 bg-slate-50 border border-slate-300 rounded-xl p-4 space-y-1.5 print:bg-white print:border-slate-800 print:p-3">
            <div className="flex items-center gap-2 text-slate-900 font-serif font-bold text-sm sm:text-base">
              <Compass className="w-4 h-4 text-amber-700 shrink-0 print:text-black" />
              <span>Come usare questo Vademecum</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
              Questo Vademecum è organizzato in fogli indipendenti. Ogni foglio è autoportante: puoi leggerlo, stamparlo e aggiornarlo senza toccare gli altri. Se modifichi un foglio, stampa la nuova versione e sostituiscila nel raccoglitore fisico. Registra la modifica nel Foglio 8.
            </p>
          </section>

          <section className="bg-amber-50/90 border-2 border-amber-400 rounded-xl p-4 space-y-1.5 print:bg-white print:border-slate-800 print:p-3">
            <div className="flex items-center gap-2 text-amber-950 font-serif font-bold text-sm sm:text-base print:text-black">
              <Award className="w-4 h-4 text-amber-700 shrink-0 print:text-black" />
              <span>Regola d&apos;oro</span>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
              Vale sempre la versione con la data più recente. Se un foglio ha una data più recente, è quello che prevale.
            </p>
          </section>
        </div>

        {/* -----------------------------------------------------------------------
            3. INDICE PER ARGOMENTI (10 SEZIONI)
           ----------------------------------------------------------------------- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2 print:gap-3">
          {INDICE_SECTIONS.map((section) => (
            <section
              key={section.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 sm:p-4 space-y-2.5 print:bg-white print:border-slate-800 print:p-2.5 break-inside-avoid"
            >
              <div className="flex items-center gap-2 border-b border-slate-200 pb-2 print:border-slate-400">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider bg-slate-900 text-amber-400 px-2 py-0.5 rounded shrink-0 print:bg-slate-200 print:text-black">
                  {section.code}
                </span>
                <h2 className="text-sm font-serif font-bold text-slate-900 leading-snug">
                  {section.title}
                </h2>
              </div>

              <div className="space-y-1.5">
                {section.items.map((item) => {
                  const isCurrentSheet = item.sheetId === 'foglio-0';
                  return (
                    <button
                      key={item.sheetId}
                      type="button"
                      onClick={() => onSelectSheet(item.sheetId)}
                      className={`w-full text-left p-2.5 rounded-lg border transition flex items-start justify-between gap-2.5 group cursor-pointer ${
                        isCurrentSheet
                          ? 'bg-amber-50/80 border-amber-300 hover:bg-amber-100/70'
                          : 'bg-white border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 shadow-2xs'
                      } print:border-slate-300 print:bg-white print:p-1.5 print:shadow-none`}
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-amber-900 bg-amber-100/80 px-1.5 py-0.5 rounded shrink-0 print:bg-transparent print:text-black print:p-0">
                            {item.number}
                          </span>
                          <span className="text-xs sm:text-[13px] font-bold text-slate-900 group-hover:text-amber-950 leading-snug">
                            {item.title}
                          </span>
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">
                          {item.description}
                        </p>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-700 group-hover:translate-x-0.5 transition shrink-0 mt-1 print:hidden" />
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* -----------------------------------------------------------------------
            PIÈ DI PAGINA FORMALE A4
           ----------------------------------------------------------------------- */}
        <footer className="pt-3 border-t border-slate-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 text-[9px] text-slate-500 print:text-slate-600">
          <span>Vademecum Patrimoniale Familiare • Foglio 0 — Indice Ufficiale</span>
          <span>Regola d&apos;oro: Vale sempre la versione con la data più recente</span>
        </footer>
      </div>

      {/* =========================================================================
          MODALE FALLBACK FINESTRA STAMPA BLOCCATA
         ========================================================================= */}
      {showPrintFallback && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="f0-indice-print-fallback-title"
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
                  <h3
                    id="f0-indice-print-fallback-title"
                    className="text-base font-serif font-bold text-slate-900"
                  >
                    Stampa non disponibile in questa modalità
                  </h3>
                  <p className="text-xs text-slate-500">Istruzioni di stampa alternativa</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintFallback(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                aria-label="Chiudi finestra modale"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <p>
                Il browser ha bloccato l&apos;apertura della finestra. Consenti i popup per questo sito, oppure premi{' '}
                <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">
                  Ctrl+P
                </kbd>{' '}
                (Windows) o{' '}
                <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">
                  Cmd+P
                </kbd>{' '}
                (Mac) per stampare direttamente la pagina.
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

export default IndiceVademecum;
