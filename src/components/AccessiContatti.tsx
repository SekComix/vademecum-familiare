import React, { useState, useEffect } from 'react';
import {
  Printer,
  Calendar,
  KeyRound,
  Link2,
  Plus,
  Trash2,
  ShieldAlert,
  BookOpenCheck,
  ExternalLink,
  X
} from 'lucide-react';

export type AccessCategory = 'Banca' | 'Investimenti' | 'Assicurazione' | 'Altro';

export interface AccessLinkRow {
  id: string;
  nome: string;
  url: string;
  categoria: AccessCategory;
  note: string;
}

export interface PasswordSheetRow {
  id: string;
  sitoApp: string;
  note: string;
}

export interface AccessiContattiProps {
  className?: string;
  onDateChange?: (newDate: string) => void;
}

interface PendingDeleteTarget {
  table: 'link' | 'password';
  id: string;
  label: string;
}

export const STORAGE_KEY_ACCESSI_DATA = 'vademecum_accessi_data';
export const STORAGE_KEY_ACCESSI_TABELLA = 'vademecum_accessi_tabella';
export const STORAGE_KEY_PASSWORD_TABELLA = 'vademecum_password_tabella';

export const ACCESS_CATEGORIES: AccessCategory[] = [
  'Banca',
  'Investimenti',
  'Assicurazione',
  'Altro'
];

export const DEFAULT_ACCESS_LINKS: AccessLinkRow[] = [
  {
    id: 'acc-directa',
    nome: 'Directa',
    url: 'https://www.directa.it/',
    categoria: 'Investimenti',
    note: 'PAC e conto titoli'
  },
  {
    id: 'acc-analizzatore',
    nome: 'Analizzatore Portafoglio',
    url: 'https://sekcomix.github.io/analizzatore-portafoglio/',
    categoria: 'Investimenti',
    note: 'Gestione dinamica portafoglio (password: chiedi a [NOME PADRE])'
  },
  {
    id: 'acc-banca-1',
    nome: 'Banca 1',
    url: '[LINK_BANCA_1]',
    categoria: 'Banca',
    note: 'Conto corrente'
  },
  {
    id: 'acc-banca-2',
    nome: 'Banca 2',
    url: '[LINK_BANCA_2]',
    categoria: 'Banca',
    note: 'Conto corrente'
  },
  {
    id: 'acc-genertel',
    nome: 'Genertel',
    url: 'https://www.genertel.it/',
    categoria: 'Assicurazione',
    note: 'Polizze TCM'
  },
  {
    id: 'acc-inps',
    nome: 'INPS',
    url: 'https://www.inps.it/',
    categoria: 'Altro',
    note: 'Pensione'
  },
  {
    id: 'acc-agenzia-entrate',
    nome: 'Agenzia Entrate',
    url: 'https://www.agenziaentrate.gov.it/',
    categoria: 'Altro',
    note: 'Dichiarazione redditi'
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

function getCategoryBadgeClasses(categoria: AccessCategory): string {
  switch (categoria) {
    case 'Banca':
      return 'bg-sky-50 text-sky-900 border-sky-200';
    case 'Investimenti':
      return 'bg-emerald-50 text-emerald-900 border-emerald-200';
    case 'Assicurazione':
      return 'bg-amber-50 text-amber-900 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
}

function isNavigableUrl(url: string): boolean {
  return /^https?:\/\/.+/i.test(url.trim());
}

function createInitialPasswordRowsFromLinks(links: AccessLinkRow[]): PasswordSheetRow[] {
  return links.map((link) => ({
    id: link.id,
    sitoApp: link.nome,
    note: ''
  }));
}

export const AccessiContatti: React.FC<AccessiContattiProps> = ({
  className = '',
  onDateChange
}) => {
  // Data foglio editabile (GG/MM/AAAA) salvata in localStorage
  const [sheetDate, setSheetDate] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACCESSI_DATA);
      if (saved && saved.trim()) return saved;
    } catch (err) {
      console.warn('Errore lettura vademecum_accessi_data:', err);
    }
    return formatTodayIt();
  });

  // Sezione A: Tabella link ai conti e alle app
  const [linkRows, setLinkRows] = useState<AccessLinkRow[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACCESSI_TABELLA);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item: Partial<AccessLinkRow>, idx: number) => ({
            id: typeof item.id === 'string' && item.id ? item.id : `acc-row-${idx}`,
            nome: typeof item.nome === 'string' ? item.nome : '',
            url: typeof item.url === 'string' ? item.url : '',
            categoria: ACCESS_CATEGORIES.includes(item.categoria as AccessCategory)
              ? (item.categoria as AccessCategory)
              : 'Altro',
            note: typeof item.note === 'string' ? item.note : ''
          }));
        }
      }
    } catch (err) {
      console.warn('Errore lettura vademecum_accessi_tabella:', err);
    }
    return DEFAULT_ACCESS_LINKS;
  });

  // Sezione B: Tabella password (da annotare a mano — nessuna password salvata)
  const [passwordRows, setPasswordRows] = useState<PasswordSheetRow[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PASSWORD_TABELLA);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item: Partial<PasswordSheetRow>, idx: number) => ({
            id: typeof item.id === 'string' && item.id ? item.id : `pwd-row-${idx}`,
            sitoApp: typeof item.sitoApp === 'string' ? item.sitoApp : '',
            note: typeof item.note === 'string' ? item.note : ''
          }));
        }
      }
    } catch (err) {
      console.warn('Errore lettura vademecum_password_tabella:', err);
    }
    return createInitialPasswordRowsFromLinks(linkRows);
  });

  const [showPrintFallback, setShowPrintFallback] = useState<boolean>(false);
  const [pendingDelete, setPendingDelete] = useState<PendingDeleteTarget | null>(null);

  // Persistenza data
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACCESSI_DATA, sheetDate);
    } catch (err) {
      console.warn('Errore salvataggio vademecum_accessi_data:', err);
    }
    if (onDateChange) {
      onDateChange(sheetDate);
    }
  }, [sheetDate, onDateChange]);

  // Persistenza Sezione A (link)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACCESSI_TABELLA, JSON.stringify(linkRows));
    } catch (err) {
      console.warn('Errore salvataggio vademecum_accessi_tabella:', err);
    }
  }, [linkRows]);

  // Persistenza Sezione B (tabella password da annotare a mano)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PASSWORD_TABELLA, JSON.stringify(passwordRows));
    } catch (err) {
      console.warn('Errore salvataggio vademecum_password_tabella:', err);
    }
  }, [passwordRows]);

  // Chiusura modali con tasto Escape
  useEffect(() => {
    if (!showPrintFallback && !pendingDelete) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPrintFallback(false);
        setPendingDelete(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPrintFallback, pendingDelete]);

  const handleUpdateLinkRow = (
    id: string,
    field: keyof Omit<AccessLinkRow, 'id'>,
    value: string
  ) => {
    setLinkRows((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              [field]:
                field === 'categoria' && ACCESS_CATEGORIES.includes(value as AccessCategory)
                  ? (value as AccessCategory)
                  : value
            }
          : row
      )
    );
  };

  const handleAddLinkRow = () => {
    const newRow: AccessLinkRow = {
      id: `acc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      nome: '',
      url: '',
      categoria: 'Altro',
      note: ''
    };
    setLinkRows((prev) => [...prev, newRow]);
  };

  const handleRequestDeleteLinkRow = (row: AccessLinkRow) => {
    setPendingDelete({
      table: 'link',
      id: row.id,
      label: row.nome.trim()
    });
  };

  const handleUpdatePasswordRow = (
    id: string,
    field: keyof Omit<PasswordSheetRow, 'id'>,
    value: string
  ) => {
    setPasswordRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleAddPasswordRow = () => {
    const newRow: PasswordSheetRow = {
      id: `pwd-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      sitoApp: '',
      note: ''
    };
    setPasswordRows((prev) => [...prev, newRow]);
  };

  const handleRequestDeletePasswordRow = (row: PasswordSheetRow) => {
    setPendingDelete({
      table: 'password',
      id: row.id,
      label: row.sitoApp.trim()
    });
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.table === 'link') {
      setLinkRows((prev) => prev.filter((row) => row.id !== pendingDelete.id));
    } else {
      setPasswordRows((prev) => prev.filter((row) => row.id !== pendingDelete.id));
    }
    setPendingDelete(null);
  };

  // ---------------------------------------------------------------------------
  // STAMPA A4 IN FINESTRA STANDALONE PULITA (Entrambe le tabelle + box)
  // ---------------------------------------------------------------------------
  const handleStampaFoglioA4 = () => {
    try {
      const printWin = window.open('', '_blank', 'width=980,height=1200');
      if (!printWin) {
        setShowPrintFallback(true);
        return;
      }

      const linksTableRowsHtml = linkRows
        .map(
          (row) => `
          <tr>
            <td style="font-weight: 700; color: #0f172a;">${escapeHtml(row.nome || '—')}</td>
            <td style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 8.5pt; word-break: break-all; color: #334155;">${escapeHtml(row.url || '—')}</td>
            <td style="white-space: nowrap; font-weight: 600; color: #1e293b;">${escapeHtml(row.categoria)}</td>
            <td style="color: #334155;">${escapeHtml(row.note || '—')}</td>
          </tr>`
        )
        .join('');

      const passwordTableRowsHtml = passwordRows
        .map(
          (row) => `
          <tr>
            <td style="font-weight: 700; color: #0f172a;">${escapeHtml(row.sitoApp || '—')}</td>
            <td style="min-width: 190px; height: 28px; color: #94a3b8; text-align: center; border-left: 1.5px solid #334155; border-right: 1.5px solid #334155;">—</td>
            <td style="color: #334155;">${escapeHtml(row.note || '—')}</td>
          </tr>`
        )
        .join('');

      printWin.document.open();
      printWin.document.write(`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Foglio 21 — Accessi, Contatti e Password (Stampa A4)</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 10mm;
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
      padding: 18px 20px 24px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 10px;
      margin-bottom: 14px;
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
      margin: 0 0 5px;
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 16.5pt;
      line-height: 1.2;
      color: #0f172a;
    }
    h2 {
      margin: 14px 0 6px;
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 11.5pt;
      color: #0f172a;
    }
    .subtitle {
      margin: 0;
      font-size: 9pt;
      line-height: 1.4;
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
    .warning-box {
      border: 2px solid #991b1b;
      background-color: #fef2f2;
      border-radius: 8px;
      padding: 9px 12px;
      margin-bottom: 12px;
      page-break-inside: avoid;
    }
    .warning-title {
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 10pt;
      font-weight: 700;
      color: #7f1d1d;
      margin: 0 0 3px;
    }
    .warning-text {
      margin: 0;
      font-size: 8.8pt;
      line-height: 1.4;
      color: #1e293b;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14px;
      font-size: 8.8pt;
    }
    thead {
      background-color: #e2e8f0;
    }
    th, td {
      border: 1px solid #475569;
      padding: 6px 7px;
      text-align: left;
      vertical-align: middle;
    }
    th {
      font-weight: 700;
      color: #0f172a;
      font-size: 8.5pt;
    }
    tr {
      page-break-inside: avoid;
    }
    .section-block {
      page-break-inside: avoid;
    }
    .howto-box {
      border: 1.5px solid #0f172a;
      background-color: #f8fafc;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 12px;
      page-break-inside: avoid;
    }
    .howto-title {
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 10pt;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 4px;
    }
    .howto-text {
      margin: 0;
      font-size: 8.8pt;
      line-height: 1.45;
      color: #1e293b;
    }
    .footer {
      border-top: 1px solid #94a3b8;
      padding-top: 7px;
      display: flex;
      justify-content: space-between;
      font-size: 7.8pt;
      color: #475569;
    }
    @media print {
      .sticky-print-bar {
        display: none !important;
      }
      .page-sheet {
        padding: 0;
      }
      .warning-box, .howto-box {
        background-color: #ffffff !important;
      }
    }
  </style>
</head>
<body>
  <div class="sticky-print-bar">
    <div style="font-size: 13px; font-weight: 500; color: #cbd5e1; display: flex; align-items: center; gap: 8px;">
      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #f59e0b;"></span>
      <span>Anteprima A4 — Foglio 21 (Accessi, Contatti e Password). Stampa, annota le password a mano e custodisci in busta sigillata.</span>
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
        <div class="badge">Foglio 21</div>
        <h1>Foglio 21 — Accessi, Contatti e Password</h1>
        <p class="subtitle">
          Tutti i link ai tuoi conti e alle app importanti. Le password NON sono qui: annotale a mano sulla copia stampata, da custodire in busta sigillata.
        </p>
      </div>
      <div class="date-box">
        <div class="date-label">Data aggiornamento:</div>
        <div class="date-value">${escapeHtml(sheetDate || formatTodayIt())}</div>
        <div class="date-label" style="font-style: italic; margin-top: 2px;">Custodire in busta sigillata</div>
      </div>
    </div>

    <div class="warning-box">
      <div class="warning-title">Avvertenza</div>
      <p class="warning-text">
        NON scrivere le password nell'app. Le password vanno annotate SOLO sulla copia stampata, a mano, e custodite in busta sigillata. L'app è consultabile da chiunque abbia accesso al dispositivo.
      </p>
    </div>

    <div class="section-block">
      <h2>Sezione A — Link ai conti e alle app</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 22%;">Nome</th>
            <th style="width: 34%;">URL</th>
            <th style="width: 15%;">Categoria</th>
            <th style="width: 29%;">Note</th>
          </tr>
        </thead>
        <tbody>
          ${linksTableRowsHtml}
        </tbody>
      </table>
    </div>

    <div class="section-block">
      <h2>Sezione B — Tabella Password (da annotare a mano)</h2>
      <table>
        <thead>
          <tr>
            <th style="width: 26%;">Sito/App</th>
            <th style="width: 38%; text-align: center;">Password (da annotare a mano)</th>
            <th style="width: 36%;">Note</th>
          </tr>
        </thead>
        <tbody>
          ${passwordTableRowsHtml}
        </tbody>
      </table>
    </div>

    <div class="howto-box">
      <div class="howto-title">Come usare questo foglio</div>
      <p class="howto-text">
        1. Compila la tabella dei link con i tuoi siti e app. 2. Stampa il foglio. 3. Annota a mano le password sulla copia stampata. 4. Metti la copia in una busta sigillata, custodita in un luogo sicuro (es. cassaforte, cassetto con chiave). 5. In caso di necessità, la famiglia aprirà la busta.
      </p>
    </div>

    <div class="footer">
      <span>Vademecum Patrimoniale Familiare • Foglio 21 — Accessi, Contatti e Password • Vademecum v1.0</span>
      <span>Copia cartacea riservata • Custodire in busta sigillata</span>
    </div>
  </div>
</body>
</html>`);
      printWin.document.close();
    } catch (err) {
      console.warn('Errore apertura finestra di stampa Foglio 21:', err);
      setShowPrintFallback(true);
    }
  };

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
            <KeyRound className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider truncate">
              Scheda Stampabile Riservata • Foglio 21
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Link cliccabili + griglia password cartacea • Nessuna password salvata nell&apos;app
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAddLinkRow}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>+ Aggiungi riga</span>
          </button>

          <button
            type="button"
            onClick={handleStampaFoglioA4}
            id="stampaFoglio21Btn"
            title="Apre la scheda A4 pulita in una nuova finestra pronta per la stampa"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Stampa Foglio A4</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          CONTENUTO DEL FOGLIO 21 (Responsive + Stampabile A4)
         ========================================================================= */}
      <div className="p-4 sm:p-8 space-y-6 print:p-3 print:space-y-4">
        {/* -----------------------------------------------------------------------
            1. INTESTAZIONE
           ----------------------------------------------------------------------- */}
        <header className="border-b-2 border-slate-900 pb-4 print:pb-2.5 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider bg-slate-900 text-amber-400 px-2.5 py-1 rounded-md print:bg-transparent print:text-black print:border print:border-black">
                Foglio 21
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-rose-100 text-rose-900 border border-rose-300 print:hidden">
                Password solo su copia cartacea
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight leading-tight">
              Foglio 21 — Accessi, Contatti e Password
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">
              Tutti i link ai tuoi conti e alle app importanti. Le password NON sono qui: annotale a mano sulla copia stampata, da custodire in busta sigillata.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
            <label
              htmlFor="f21-accessi-data"
              className="flex items-center gap-1.5 text-xs text-slate-500 font-medium"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-600 print:text-black" />
              <span>Data (GG/MM/AAAA):</span>
            </label>
            <input
              id="f21-accessi-data"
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
              Salvata automaticamente in locale
            </div>
          </div>
        </header>

        {/* -----------------------------------------------------------------------
            BOX AVVERTENZA DI SICUREZZA
           ----------------------------------------------------------------------- */}
        <section className="bg-rose-50 border-2 border-rose-400 rounded-xl p-4 sm:p-4.5 space-y-1.5 print:bg-white print:border-slate-800 print:p-3 break-inside-avoid">
          <div className="flex items-center gap-2 text-rose-950 font-serif font-bold text-sm sm:text-base print:text-black">
            <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0 print:text-black" />
            <span>Avvertenza</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
            <strong>NON scrivere le password nell&apos;app.</strong> Le password vanno annotate SOLO sulla copia stampata, a mano, e custodite in busta sigillata. L&apos;app è consultabile da chiunque abbia accesso al dispositivo.
          </p>
        </section>

        {/* -----------------------------------------------------------------------
            SEZIONE A — LINK AI CONTI E ALLE APP (Tabella editabile)
           ----------------------------------------------------------------------- */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-serif font-bold text-slate-900 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-amber-700 print:text-black" />
              <span>Sezione A — Link ai conti e alle app</span>
            </h2>

            <button
              type="button"
              onClick={handleAddLinkRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 rounded-lg text-xs font-bold transition cursor-pointer print:hidden"
            >
              <Plus className="w-3.5 h-3.5 text-amber-700" />
              <span>+ Aggiungi riga</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white shadow-xs print:overflow-visible print:border-slate-800 print:shadow-none">
            <table className="min-w-full text-xs divide-y divide-slate-200 print:text-[8.5pt]">
              <thead className="bg-slate-100 text-slate-900 font-bold print:bg-slate-200">
                <tr>
                  <th className="px-2.5 py-2.5 text-left border-r border-slate-200 print:border-slate-700 min-w-[140px]">
                    Nome
                  </th>
                  <th className="px-2.5 py-2.5 text-left border-r border-slate-200 print:border-slate-700 min-w-[210px]">
                    URL
                  </th>
                  <th className="px-2.5 py-2.5 text-left border-r border-slate-200 print:border-slate-700 min-w-[125px]">
                    Categoria
                  </th>
                  <th className="px-2.5 py-2.5 text-left border-r border-slate-200 print:border-slate-700 min-w-[190px]">
                    Note
                  </th>
                  <th className="px-2 py-2.5 text-center print:hidden w-[78px]">
                    Azioni
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white print:divide-slate-400">
                {linkRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-slate-500 italic">
                      Nessun sito o app inserito. Clicca &laquo;+ Aggiungi riga&raquo; per iniziare.
                    </td>
                  </tr>
                ) : (
                  linkRows.map((row) => {
                    const clickable = isNavigableUrl(row.url);
                    return (
                      <tr
                        key={row.id}
                        className="hover:bg-amber-50/30 transition-colors align-middle"
                      >
                        {/* Nome */}
                        <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400">
                          <input
                            type="text"
                            value={row.nome}
                            onChange={(e) => handleUpdateLinkRow(row.id, 'nome', e.target.value)}
                            placeholder="Nome sito o app"
                            aria-label="Nome sito o app"
                            className="w-full px-2 py-1 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white print:hidden"
                          />
                          <span className="hidden print:inline font-semibold text-slate-900">
                            {row.nome || '—'}
                          </span>
                        </td>

                        {/* URL + Link cliccabile */}
                        <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400">
                          <div className="space-y-1 print:hidden">
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                value={row.url}
                                onChange={(e) => handleUpdateLinkRow(row.id, 'url', e.target.value)}
                                placeholder="https://..."
                                aria-label="URL"
                                className="w-full px-2 py-1 text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white"
                              />
                              {clickable && (
                                <a
                                  href={row.url.trim()}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={`Apri ${row.nome || row.url} in una nuova scheda`}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md transition shrink-0"
                                >
                                  <span>Apri</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                            {clickable && (
                              <a
                                href={row.url.trim()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block text-[10.5px] font-mono text-blue-700 hover:underline break-all"
                              >
                                {row.url.trim()}
                              </a>
                            )}
                          </div>
                          <span className="hidden print:inline font-mono text-[8pt] break-all text-slate-700">
                            {row.url || '—'}
                          </span>
                        </td>

                        {/* Categoria */}
                        <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400">
                          <select
                            value={row.categoria}
                            onChange={(e) => handleUpdateLinkRow(row.id, 'categoria', e.target.value)}
                            aria-label="Categoria"
                            className={`w-full px-2 py-1 text-xs font-semibold border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 print:hidden ${getCategoryBadgeClasses(row.categoria)}`}
                          >
                            {ACCESS_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                          <span className="hidden print:inline font-semibold text-slate-900">
                            {row.categoria}
                          </span>
                        </td>

                        {/* Note */}
                        <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400">
                          <input
                            type="text"
                            value={row.note}
                            onChange={(e) => handleUpdateLinkRow(row.id, 'note', e.target.value)}
                            placeholder="Note utili..."
                            aria-label="Note"
                            className="w-full px-2 py-1 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white print:hidden"
                          />
                          <span className="hidden print:inline text-slate-700">
                            {row.note || '—'}
                          </span>
                        </td>

                        {/* Elimina riga */}
                        <td className="px-2 py-2 text-center print:hidden">
                          <button
                            type="button"
                            onClick={() => handleRequestDeleteLinkRow(row)}
                            title="Elimina riga"
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-md transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Elimina</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
            SEZIONE B — TABELLA PASSWORD (DA ANNOTARE A MANO)
           ----------------------------------------------------------------------- */}
        <section className="space-y-3 break-inside-avoid">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-serif font-bold text-slate-900 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-700 print:text-black" />
                <span>Sezione B — Tabella Password (da annotare a mano)</span>
              </h2>
              <p className="text-[11px] font-medium text-slate-500 mt-0.5 print:text-[8pt]">
                Compila solo nome e note non sensibili • Le password vanno scritte a penna solo su carta
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddPasswordRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 rounded-lg text-xs font-bold transition cursor-pointer print:hidden"
            >
              <Plus className="w-3.5 h-3.5 text-amber-700" />
              <span>+ Aggiungi riga</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white shadow-xs print:overflow-visible print:border-slate-800 print:shadow-none">
            <table className="min-w-full text-xs divide-y divide-slate-200 print:text-[8.5pt]">
              <thead className="bg-slate-100 text-slate-900 font-bold print:bg-slate-200">
                <tr>
                  <th className="px-2.5 py-2.5 text-left border-r border-slate-200 print:border-slate-700 min-w-[160px] w-[28%]">
                    Sito/App
                  </th>
                  <th className="px-2.5 py-2.5 text-center border-r border-slate-200 print:border-slate-700 min-w-[155px] w-[32%]">
                    Password
                  </th>
                  <th className="px-2.5 py-2.5 text-left border-r border-slate-200 print:border-slate-700 min-w-[180px] w-[32%]">
                    Note
                  </th>
                  <th className="px-2 py-2.5 text-center print:hidden w-[78px]">
                    Azioni
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white print:divide-slate-400">
                {passwordRows.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-5 text-center text-slate-500 italic">
                      Nessuna riga presente. Clicca &laquo;+ Aggiungi riga&raquo; per aggiungere una voce alla tabella password.
                    </td>
                  </tr>
                ) : (
                  passwordRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70 transition-colors align-middle">
                      {/* Sito/App */}
                      <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400">
                        <input
                          type="text"
                          value={row.sitoApp}
                          onChange={(e) => handleUpdatePasswordRow(row.id, 'sitoApp', e.target.value)}
                          placeholder="Nome sito o app"
                          aria-label="Sito o App tabella password"
                          className="w-full px-2 py-1 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white print:hidden"
                        />
                        <span className="hidden print:inline font-semibold text-slate-900">
                          {row.sitoApp || '—'}
                        </span>
                      </td>

                      {/* Colonna Password: SEMPRE VUOTA (solo trattino —) */}
                      <td className="px-2.5 py-2.5 border-r border-slate-200 print:border-slate-400 text-center bg-slate-50/70 print:bg-white">
                        <span
                          className="inline-block font-mono text-slate-400 select-none"
                          title="Non scrivere la password nell'app: compilare a mano sulla copia stampata"
                        >
                          —
                        </span>
                      </td>

                      {/* Note per la busta cartacea (es. nome utente / 2FA) */}
                      <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400">
                        <input
                          type="text"
                          value={row.note}
                          onChange={(e) => handleUpdatePasswordRow(row.id, 'note', e.target.value)}
                          placeholder="Note non sensibili (es. app OTP, SPID...)"
                          aria-label={`Note tabella password per ${row.sitoApp || 'voce'}`}
                          className="w-full px-2 py-1 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white print:hidden"
                        />
                        <span className="hidden print:inline text-slate-700">
                          {row.note || '—'}
                        </span>
                      </td>

                      {/* Elimina riga */}
                      <td className="px-2 py-2 text-center print:hidden">
                        <button
                          type="button"
                          onClick={() => handleRequestDeletePasswordRow(row)}
                          title="Elimina riga"
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-md transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Elimina</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
            BOX "COME USARE QUESTO FOGLIO"
           ----------------------------------------------------------------------- */}
        <section className="bg-amber-50/70 border-2 border-amber-300 rounded-xl p-4 sm:p-5 space-y-2 print:bg-white print:border-slate-800 print:p-3 break-inside-avoid">
          <div className="flex items-center gap-2 text-amber-950 font-serif font-bold text-sm sm:text-base border-b border-amber-200 pb-1.5 print:border-slate-300 print:text-black">
            <BookOpenCheck className="w-4 h-4 text-amber-700 shrink-0 print:text-black" />
            <span>Come usare questo foglio</span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
            1. Compila la tabella dei link con i tuoi siti e app. 2. Stampa il foglio. 3. Annota a mano le password sulla copia stampata. 4. Metti la copia in una busta sigillata, custodita in un luogo sicuro (es. cassaforte, cassetto con chiave). 5. In caso di necessità, la famiglia aprirà la busta.
          </p>
        </section>

        {/* -----------------------------------------------------------------------
            PIÈ DI PAGINA FORMALE A4
           ----------------------------------------------------------------------- */}
        <footer className="pt-3 border-t border-slate-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 text-[9px] text-slate-500 print:text-slate-600">
          <span>Vademecum Patrimoniale Familiare • Foglio 21 — Accessi, Contatti e Password</span>
          <span>Le password vanno annotate SOLO a mano sulla copia stampata</span>
        </footer>
      </div>

      {/* =========================================================================
          MODALE FALLBACK FINESTRA STAMPA BLOCCATA
         ========================================================================= */}
      {showPrintFallback && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="f21-accessi-print-fallback-title"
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
                    id="f21-accessi-print-fallback-title"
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
      {/* =========================================================================
          MODALE CONFERMA ELIMINAZIONE RIGA (Sezione A e Sezione B)
         ========================================================================= */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="f21-delete-confirm-title"
          onClick={() => setPendingDelete(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="f21-delete-confirm-title"
                    className="text-base font-serif font-bold text-slate-900"
                  >
                    Eliminare questa riga?
                  </h3>
                  <p className="text-xs text-slate-500">
                    {pendingDelete.table === 'link'
                      ? 'Sezione A — Link ai conti e alle app'
                      : 'Sezione B — Tabella Password'}
                    {pendingDelete.label ? ` • ${pendingDelete.label}` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                aria-label="Chiudi finestra modale"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-rose-50/70 p-4 rounded-xl border border-rose-200">
              <p>
                La riga verrà rimossa definitivamente. L&apos;operazione non è reversibile.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Conferma eliminazione</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessiContatti;
