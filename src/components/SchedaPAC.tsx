import React, { useState, useEffect, useRef } from 'react';
import {
  Printer,
  Calendar,
  ShieldCheck,
  Clock,
  CheckCircle2,
  FileText,
  TrendingUp,
  Wallet,
  X,
  Paperclip,
  Upload,
  Download,
  ExternalLink,
  Trash2,
  Coins,
  Lightbulb,
  ArrowUpRight
} from 'lucide-react';
import { SheetAttachment } from '../types';
import { useF4LastUpdated } from '../hooks/useF4LastUpdated';

/**
 * Configurazione riassuntiva statica del Conto Unico Directa (PAC Famiglia).
 */
export interface ContoUnicoSummary {
  destinatario: string;
  conto: string;
  bonificoMensileTotale: number;
  quotaPacEtf: number;
  quotaAccumuloOro: number;
  orizzonteAnni: number;
  dataBonifico: string;
  dataEsecuzionePac: string;
}

/**
 * Riga di dettaglio statica per la tabella Multi-ETF / ETC.
 */
export interface MultiETFRow {
  id: string;
  nomeStrumento: string;
  ticker: string;
  isin: string;
  ter: string;
  targetPercent: number;
  importoMeseLabel: string;
  quotaIndicativa: string;
  note: string;
}

export interface SchedaPACProps {
  onBack?: () => void;
  className?: string;
  attachments?: SheetAttachment[];
  onAddAttachment?: (sheetId: string, attachment: SheetAttachment) => void;
  onRemoveAttachment?: (sheetId: string, attachmentId: string) => void;
}

export const ANALIZZATORE_PORTAFOGLIO_URL =
  'https://sekcomix.github.io/analizzatore-portafoglio/';

export const DEFAULT_CONTO_UNICO: ContoUnicoSummary = {
  destinatario: 'PAC Famiglia',
  conto: 'Directa — Conto Unico',
  bonificoMensileTotale: 600,
  quotaPacEtf: 590,
  quotaAccumuloOro: 10,
  orizzonteAnni: 20,
  dataBonifico: 'Giorno 16 del mese',
  dataEsecuzionePac: 'Giorno 23 del mese'
};

export const DEFAULT_MULTI_ETF_ROWS: MultiETFRow[] = [
  {
    id: 'etf-vwce',
    nomeStrumento: 'Vanguard FTSE All-World',
    ticker: 'VWCE',
    isin: 'IE00BK5BQT80',
    ter: '0,14%',
    targetPercent: 70,
    importoMeseLabel: '420 €',
    quotaIndicativa: '~125 €',
    note: 'Core globale'
  },
  {
    id: 'etf-remx',
    nomeStrumento: 'VanEck Rare Earth & Strat. Metals',
    ticker: 'REMX',
    isin: 'IE0002PG6CA6',
    ter: '0,59%',
    targetPercent: 10,
    importoMeseLabel: '60 €',
    quotaIndicativa: '~80 €',
    note: 'Satellite tematico'
  },
  {
    id: 'etf-xtrackers-bond',
    nomeStrumento: 'Xtrackers Global Government Bond',
    ticker: '[TICKER]',
    isin: 'LU0690964092',
    ter: '0,20% (indicativo)',
    targetPercent: 15,
    importoMeseLabel: '110 €',
    quotaIndicativa: '[QUOTA]',
    note: 'Obbligazionario governativo globale hedged EUR'
  },
  {
    id: 'etc-wgld',
    nomeStrumento: 'WGLD (oro)',
    ticker: 'WGLD',
    isin: 'JE00BN2CJ301',
    ter: '0,12%',
    targetPercent: 5,
    importoMeseLabel: '0 €',
    quotaIndicativa: '~360 €',
    note: 'Acquisto annuale a dicembre (~360 €). I 10 €/mese di liquidità residua si accumulano per questo acquisto.'
  }
];

/**
 * Converte una stringa base64 / dataUrl in un Blob con tipo MIME esplicito 'application/pdf'
 * per prevenire il blocco di sicurezza del renderer PDF nativo in Chrome.
 */
function dataUrlToPdfBlob(dataUrl: string): Blob {
  try {
    const parts = dataUrl.split(',');
    const base64Data = parts.length > 1 ? parts[1] : parts[0];
    const binaryStr = atob(base64Data);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return new Blob([bytes], { type: 'application/pdf' });
  } catch (e) {
    console.warn('Errore durante la conversione del file in Blob PDF:', e);
    return new Blob([], { type: 'application/pdf' });
  }
}

export const SchedaPAC: React.FC<SchedaPACProps> = ({
  className = '',
  attachments: externalAttachments,
  onAddAttachment,
  onRemoveAttachment
}) => {
  const printContentRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Data scheda in alto a destra condivisa (GG/MM/AAAA, default '05/11/2026')
  const { lastUpdated: pacData } = useF4LastUpdated();

  // Data acquisto iniziale straordinario Oro (WGLD) in sola lettura
  const [dataAcquistoOro] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('vademecum_pac_data_oro');
      if (saved) return saved;
    } catch (err) {
      console.warn('Errore lettura vademecum_pac_data_oro:', err);
    }
    return '[GG/MM/AAAA]';
  });

  // Allegati PDF del Foglio 4
  const [localAttachments, setLocalAttachments] = useState<SheetAttachment[]>(() => {
    if (externalAttachments) return externalAttachments;
    try {
      const saved = localStorage.getItem('vademecum_pac_attachments');
      if (saved) return JSON.parse(saved);
    } catch (err) {
      console.warn('Errore lettura allegati PAC:', err);
    }
    return [];
  });

  useEffect(() => {
    if (externalAttachments) setLocalAttachments(externalAttachments);
  }, [externalAttachments]);

  useEffect(() => {
    if (!externalAttachments) {
      try {
        localStorage.setItem('vademecum_pac_attachments', JSON.stringify(localAttachments));
      } catch (err) {
        console.warn('Errore salvataggio allegati PAC:', err);
      }
    }
  }, [localAttachments, externalAttachments]);

  const [showPrintFallback, setShowPrintFallback] = useState<boolean>(false);
  const [showPdfBlockedModal, setShowPdfBlockedModal] = useState<boolean>(false);
  const [pdfFallbackData, setPdfFallbackData] = useState<{ name: string; url: string } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowPrintFallback(false);
        setShowPdfBlockedModal(false);
      }
    };
    if (showPrintFallback || showPdfBlockedModal) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [showPrintFallback, showPdfBlockedModal]);

  // ---------------------------------------------------------------------------
  // GESTIONE STAMPA PULITA IN FINESTRA STANDALONE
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
  <title>Foglio 4 — Scheda PAC Conto Unico (Stampa)</title>
  ${stylesHtml}
  <style>
    @page {
      size: A4 portrait;
      margin: 8mm;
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
      <span>Anteprima della scheda A4 — Clicca <strong>Stampa</strong> per aprire le opzioni della stampante.</span>
    </div>
    <div style="display: flex; align-items: center; gap: 10px;">
      <button
        onclick="window.print()"
        style="background-color: #f59e0b; color: #020617; font-weight: 700; font-size: 13px; padding: 8px 18px; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; gap: 6px;"
      >
        <span>Stampa questa scheda</span>
      </button>
      <button
        onclick="window.close()"
        style="background-color: #334155; color: #f8fafc; font-weight: 600; font-size: 13px; padding: 8px 14px; border-radius: 8px; border: none; cursor: pointer;"
      >
        <span>Chiudi</span>
      </button>
    </div>
  </div>

  <div class="scheda-pac-container max-w-[210mm] mx-auto p-4 sm:p-6">
    ${contentHtml}
  </div>
</body>
</html>`);
      printWin.document.close();
    } catch (err) {
      console.warn('Errore apertura finestra di stampa:', err);
      setShowPrintFallback(true);
    }
  };

  // ---------------------------------------------------------------------------
  // GESTIONE ALLEGATI PDF (PROTEZIONE BLOCCHI CHROME)
  // ---------------------------------------------------------------------------
  const handleOpenPdfAttachment = (att: SheetAttachment) => {
    const newWin = window.open('', '_blank');
    try {
      const blob = dataUrlToPdfBlob(att.dataUrl);
      const blobUrl = URL.createObjectURL(blob);
      if (!newWin) {
        setPdfFallbackData({ name: att.name, url: blobUrl });
        setShowPdfBlockedModal(true);
        return;
      }
      newWin.location.href = blobUrl;
      setTimeout(() => {
        try {
          URL.revokeObjectURL(blobUrl);
        } catch {
          // ignora
        }
      }, 60000);
    } catch (err) {
      console.warn('Errore apertura PDF:', err);
      if (newWin) newWin.close();
      setPdfFallbackData({ name: att.name, url: att.dataUrl });
      setShowPdfBlockedModal(true);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const newAtt: SheetAttachment = {
        id: `pac-att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: file.name,
        size: file.size,
        type: file.type || 'application/pdf',
        dataUrl,
        uploadedAt: new Date().toLocaleDateString('it-IT')
      };
      if (onAddAttachment) {
        onAddAttachment('foglio-4', newAtt);
      } else {
        setLocalAttachments((prev) => [newAtt, ...prev]);
      }
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveLocalAttachment = (attachmentId: string) => {
    if (onRemoveAttachment) {
      onRemoveAttachment('foglio-4', attachmentId);
    } else {
      setLocalAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
    }
  };

  return (
    <div className={`scheda-pac-container relative w-full max-w-[210mm] mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm print:shadow-none print:border-none print:m-0 print:p-0 overflow-x-hidden ${className}`}>

      {/* =========================================================================
          BARRA DI CONTROLLO (Nascosta in stampa A4)
         ========================================================================= */}
      <div className="p-3 sm:p-4 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider truncate">
              Scheda Consultativa Vademecum • Foglio 4
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Strategia Conto Unico Directa • Guida statica per la famiglia
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleApriSchedaPerStampa}
            id="apriSchedaPerStampaPacBtn"
            title="Apre la scheda PAC pulita in una nuova finestra con barra di stampa manuale"
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-950" />
            <span>Apri scheda per la stampa</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          CONTENUTO A4 UFFICIALE (Stampabile per il faldone fisico)
         ========================================================================= */}
      <div
        ref={printContentRef}
        className="p-4 sm:p-8 space-y-6 print:p-3 print:space-y-4"
      >
        {/* -----------------------------------------------------------------------
            1. INTESTAZIONE DELLA SCHEDA
           ----------------------------------------------------------------------- */}
        <header className="border-b-2 border-slate-900 pb-4 print:pb-2.5 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider bg-slate-900 text-amber-400 px-2.5 py-1 rounded-md print:bg-transparent print:text-black print:border print:border-black">
                Foglio 4
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 print:hidden">
                Strategia Conto Unico Directa
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight leading-tight">
              Foglio 4 — PAC (Piano di Accumulo Capitale)
            </h1>

            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-amber-500 print:hidden" />
              <span>
                Conti intestati a: <strong>[NOME MADRE]</strong> — Gestione condivisa con <strong>[NOME PADRE]</strong>
              </span>
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Calendar className="w-3.5 h-3.5 text-amber-600 print:text-black" />
              <span>Ultimo Aggiornamento:</span>
            </div>
            <div className="mt-0.5 text-sm sm:text-base font-serif font-bold text-slate-900 md:text-right">
              {pacData}
            </div>
            <div className="text-[10px] text-amber-800 italic mt-0.5 print:text-slate-600">
              Vale sempre l&apos;ultima data
            </div>
          </div>
        </header>

        {/* -----------------------------------------------------------------------
            2. RIGA RIASSUNTIVA STATICA DEL CONTO UNICO
           ----------------------------------------------------------------------- */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm sm:text-base font-serif font-bold text-slate-900 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-amber-700 print:text-black" />
              <span>Assetto Sintetico — Conto Unico Directa</span>
            </h2>
          </div>

          <div className="rounded-xl border border-slate-300 bg-slate-50/70 p-3.5 sm:p-4 print:bg-white print:border-slate-800 print:p-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 print:grid-cols-4 print:gap-2 text-xs">
              {/* Destinatario */}
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 print:border-slate-300 print:p-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Destinatario</div>
                <div className="mt-0.5 font-serif font-bold text-sm text-slate-900 print:text-[9.5pt]">
                  {DEFAULT_CONTO_UNICO.destinatario}
                </div>
              </div>

              {/* Conto */}
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 print:border-slate-300 print:p-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Conto Operativo</div>
                <div className="mt-0.5 font-bold text-sm text-slate-900 print:text-[9.5pt]">
                  {DEFAULT_CONTO_UNICO.conto}
                </div>
              </div>

              {/* Bonifico mensile totale */}
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 print:border-slate-300 print:p-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Bonifico Mensile Totale</div>
                <div className="mt-0.5 font-mono font-bold text-sm text-emerald-800 print:text-black print:text-[9.5pt]">
                  {DEFAULT_CONTO_UNICO.bonificoMensileTotale} €
                </div>
                <div className="text-[10.5px] text-slate-600 leading-tight mt-0.5 print:text-[7.5pt]">
                  di cui <strong>{DEFAULT_CONTO_UNICO.quotaPacEtf} €</strong> per i 3 ETF + <strong>{DEFAULT_CONTO_UNICO.quotaAccumuloOro} €</strong> di liquidità residua che si accumula per l&apos;acquisto annuale dell&apos;oro
                </div>
              </div>

              {/* Orizzonte */}
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 print:border-slate-300 print:p-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Orizzonte Strategico</div>
                <div className="mt-0.5 font-bold text-sm text-slate-900 print:text-[9.5pt]">
                  {DEFAULT_CONTO_UNICO.orizzonteAnni} anni
                </div>
                <div className="text-[10.5px] text-slate-500 mt-0.5 print:text-[7.5pt]">
                  Bonifico {DEFAULT_CONTO_UNICO.dataBonifico} • PAC {DEFAULT_CONTO_UNICO.dataEsecuzionePac}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
            3. BOX EVIDENZIATO ‘Dove gestire il portafoglio’
           ----------------------------------------------------------------------- */}
        <section className="bg-blue-50/80 border-2 border-blue-400 rounded-xl p-4 sm:p-5 space-y-3 print:bg-white print:border-slate-800 print:p-3 break-inside-avoid">
          <div className="flex items-center justify-between gap-2 border-b border-blue-200 pb-1.5 print:border-slate-300">
            <div className="flex items-center gap-2 text-blue-950 font-serif font-bold text-sm sm:text-base print:text-black">
              <ExternalLink className="w-4 h-4 text-blue-700 print:text-black" />
              <span>Dove gestire il portafoglio</span>
            </div>
            <span className="text-[10px] font-mono uppercase bg-blue-200 text-blue-950 font-bold px-2 py-0.5 rounded print:hidden">
              App Dedicata
            </span>
          </div>

          <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
            Per la gestione dinamica del portafoglio (acquisti, vendite, monitoraggio in tempo reale, ribilanciamento), usa l&apos;app dedicata:{' '}
            <strong>Analizzatore Portafoglio</strong>. Il Vademecum serve solo come guida consultabile per il post-mortem; non serve operare da qui.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <a
              href={ANALIZZATORE_PORTAFOGLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition print:hidden"
            >
              <span>Apri Analizzatore Portafoglio →</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <span className="hidden print:inline text-xs font-mono text-slate-900">
              Indirizzo app: <strong>{ANALIZZATORE_PORTAFOGLIO_URL}</strong>
            </span>
          </div>

          <p className="text-[11.5px] text-blue-950/90 bg-white/80 border border-blue-200 rounded-lg px-3 py-2 print:border-slate-300 print:text-slate-700">
            <strong>Nota:</strong> L&apos;app è protetta da password. Chiedi la password a <strong>[NOME PADRE]</strong> o al consulente.
          </p>
        </section>

        {/* -----------------------------------------------------------------------
            4. TABELLA STATICA MULTI-ETF (VWCE, REMX, Xtrackers, WGLD)
           ----------------------------------------------------------------------- */}
        <section className="space-y-2 break-inside-avoid">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-serif font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-700 print:text-black" />
              <span>Configurazione Statica PAC — Multi-ETF / ETC (70 / 10 / 15 / 5)</span>
            </h2>
            <span className="text-[11px] font-mono font-semibold text-slate-600 print:text-[8pt]">
              Totale PAC ETF: 590 €/mese (+ 10 €/mese liquidità)
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white shadow-xs print:overflow-visible print:border-slate-800 print:shadow-none">
            <table className="min-w-full text-xs divide-y divide-slate-200 print:text-[7.5pt] print:leading-tight">
              <thead className="bg-slate-100 text-slate-900 font-bold print:bg-slate-200">
                <tr>
                  <th className="px-2.5 py-2 text-left border-r border-slate-200 print:border-slate-700 print:px-1.5">ETF/ETC</th>
                  <th className="px-2.5 py-2 text-left border-r border-slate-200 print:border-slate-700 print:px-1.5">Ticker</th>
                  <th className="px-2.5 py-2 text-left border-r border-slate-200 print:border-slate-700 print:px-1.5">ISIN</th>
                  <th className="px-2.5 py-2 text-right border-r border-slate-200 print:border-slate-700 print:px-1.5">TER</th>
                  <th className="px-2.5 py-2 text-right border-r border-slate-200 print:border-slate-700 print:px-1.5">% Target</th>
                  <th className="px-2.5 py-2 text-right border-r border-slate-200 print:border-slate-700 print:px-1.5">€/Mese (PAC)</th>
                  <th className="px-2.5 py-2 text-right border-r border-slate-200 print:border-slate-700 print:px-1.5">Quota indicativa (€)</th>
                  <th className="px-2.5 py-2 text-left print:px-1.5">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white print:divide-slate-400">
                {DEFAULT_MULTI_ETF_ROWS.map((row) => (
                  <tr key={row.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="px-2.5 py-2 border-r border-slate-200 print:border-slate-400 print:px-1.5 font-semibold text-slate-900">
                      {row.nomeStrumento}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400 print:px-1.5 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {row.ticker}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400 print:px-1.5 font-mono text-slate-700 whitespace-nowrap">
                      {row.isin}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400 print:px-1.5 text-right font-mono text-slate-700 whitespace-nowrap">
                      {row.ter}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400 print:px-1.5 text-right font-mono font-bold text-amber-900 print:text-black whitespace-nowrap">
                      {row.targetPercent}%
                    </td>
                    <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400 print:px-1.5 text-right font-mono font-bold text-emerald-800 print:text-black whitespace-nowrap">
                      {row.importoMeseLabel}
                    </td>
                    <td className="px-2 py-2 border-r border-slate-200 print:border-slate-400 print:px-1.5 text-right font-mono text-slate-700">
                      {row.quotaIndicativa}
                    </td>
                    <td className="px-2.5 py-2 text-slate-700 print:px-1.5 min-w-[160px] print:min-w-0">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
            5. RIQUADRO EVIDENZIATO ‘Acquisto Iniziale Oro’
           ----------------------------------------------------------------------- */}
        <section className="bg-amber-50 border-2 border-amber-400 rounded-xl p-4 sm:p-4.5 space-y-2 print:bg-white print:border-slate-800 print:p-3 break-inside-avoid">
          <div className="flex items-center justify-between gap-2 border-b border-amber-200 pb-1.5 print:border-slate-300">
            <div className="flex items-center gap-2 text-amber-950 font-serif font-bold text-sm sm:text-base print:text-black">
              <Coins className="w-4 h-4 text-amber-700 print:text-black" />
              <span>Acquisto Iniziale Oro (WGLD)</span>
            </div>
            <span className="text-[10px] font-mono uppercase bg-amber-200 text-amber-950 font-bold px-2 py-0.5 rounded print:hidden">
              Operazione Straordinaria
            </span>
          </div>

          <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
            In data <strong className="font-mono text-amber-950 print:text-black">{dataAcquistoOro}</strong> è stato effettuato l&apos;acquisto straordinario di{' '}
            <strong>1 quota di WGLD</strong> (WisdomTree Core Physical Gold) al prezzo di{' '}
            <strong>349,18 €</strong>. La liquidità residua del PAC (<strong>10 €/mese</strong>) si accumula sul conto Directa e contribuisce all&apos;acquisto annuale dell&apos;oro a dicembre (con bonifico extra di <strong>~360 €</strong>).
          </p>
        </section>

        {/* -----------------------------------------------------------------------
            6. RIQUADRO STATICO ‘Tutela del Patrimonio e Scelta del Broker’
           ----------------------------------------------------------------------- */}
        <section className="bg-amber-50/70 border-2 border-amber-300 rounded-xl p-4 sm:p-5 space-y-2.5 print:bg-white print:border-slate-800 print:p-3 break-inside-avoid">
          <div className="flex items-center gap-2 text-amber-950 font-serif font-bold text-sm sm:text-base border-b border-amber-200 pb-1.5 print:border-slate-300 print:text-black">
            <ShieldCheck className="w-4 h-4 text-amber-700 print:text-black" />
            <span>Tutela del Patrimonio e Scelta del Broker</span>
          </div>

          <div className="text-xs sm:text-[13px] text-slate-800 space-y-2 leading-relaxed">
            <p>
              <strong>Separazione patrimoniale (art. 22 TUF):</strong> Gli strumenti finanziari e la liquidità depositati sul Conto Unico Directa costituiscono patrimonio autonomo e separato da quello dell’intermediario (Directa SIM) e degli altri clienti. Non possono essere aggrediti dai creditori della SIM in caso di insolvenza.
            </p>
            <p>
              <strong>Depositario estero &amp; Oro fisico segregato:</strong> Gli ETF UCITS domiciliati in Irlanda o Lussemburgo (VWCE, REMX, Xtrackers Global Government Bond LU0690964092) beneficiano della segregazione dei titoli e della tutela europea degli investitori (copertura fino a 20.000 € tramite <em>Investor Compensation Scheme</em> per gli ETF irlandesi). L’ETC WGLD è garantito da oro fisico allocato presso depositario terzo segregato.
            </p>
            <p>
              <strong>Cosa NON copre:</strong> La separazione patrimoniale tutela dal rischio di controparte del broker, ma <strong>non elimina il fisiologico rischio di mercato</strong> (oscillazioni quotidiane del valore degli ETF e dell’oro).
            </p>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
            7. RIQUADRO ‘Istruzioni operative per il flusso automatico’
           ----------------------------------------------------------------------- */}
        <section className="bg-slate-50 border border-slate-300 rounded-xl p-4 sm:p-5 space-y-2.5 print:bg-white print:border-slate-800 print:p-3 break-inside-avoid">
          <div className="flex items-center gap-2 text-slate-900 font-serif font-bold text-sm sm:text-base border-b border-slate-200 pb-1.5 print:border-slate-300">
            <Clock className="w-4 h-4 text-slate-700 print:text-black" />
            <span>Istruzioni Operative per il Flusso Automatico (Conto Unico)</span>
          </div>

          <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-[12.5px] text-slate-700 leading-relaxed marker:text-amber-600">
            <li>
              <strong>Unico bonifico mensile ricorrente:</strong> Bonifico automatico mensile di <strong>600 €</strong> verso il Conto Unico Directa (giorno 16 del mese; se festivo, primo giorno bancabile successivo) con causale <em>«PAC Famiglia»</em>.
            </li>
            <li>
              <strong>Esecuzione automatica PAC (590 €):</strong> Alla data programmata (giorno 23), Directa acquista in automatico le quote di <strong>VWCE (420 €)</strong>, <strong>REMX (60 €)</strong> e <strong>Xtrackers Global Government Bond LU0690964092 (110 €)</strong> senza costi di esecuzione PAC ETF convenzionati. Se il giorno 23 cade di festivo, l&apos;operazione slitta al primo giorno bancabile successivo.
            </li>
            <li>
              <strong>Liquidità residua e acquisto annuale oro:</strong> I restanti <strong>10 €/mese</strong> restano liquidi sul conto Directa e si accumulano per contribuire all&apos;acquisto annuale di WGLD a dicembre con un bonifico extra di <strong>~360 €</strong>.
            </li>
            <li>
              <strong>Gestione e decisioni operative:</strong> Il PAC Famiglia è monitorato tramite l&apos;<strong>Analizzatore Portafoglio</strong>. In caso di necessità, contattare <strong>[NOME CONSULENTE]</strong> prima di prendere decisioni.
            </li>
          </ul>
        </section>

        {/* -----------------------------------------------------------------------
            8. RIQUADRO ‘Nota successoria’
           ----------------------------------------------------------------------- */}
        <section className="bg-sky-50/70 border border-sky-300 rounded-xl p-4 sm:p-5 space-y-2.5 print:bg-white print:border-slate-800 print:p-3 break-inside-avoid">
          <div className="flex items-center gap-2 text-sky-950 font-serif font-bold text-sm sm:text-base border-b border-sky-200 pb-1.5 print:border-slate-300 print:text-black">
            <FileText className="w-4 h-4 text-sky-700 print:text-black" />
            <span>Nota Successoria e Continuità Generazionale</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-800">
            <div className="bg-white p-3 rounded-lg border border-sky-200/90 print:border-slate-300">
              <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 print:text-black" />
                <span>Conto Unico &amp; Contatto Directa</span>
              </div>
              <p className="text-[11.5px] text-slate-600">
                Il Conto Unico è intestato a <strong>[NOME MADRE]</strong> ed entra nell&apos;asse ereditario. Canale ufficiale per avviare lo sblocco: <strong className="font-mono text-slate-900">successioni@directa.it</strong> (allegando certificato di morte, atto notorio, testamento se presente e documenti degli eredi).
              </p>
            </div>

            <div className="bg-white p-3 rounded-lg border border-sky-200/90 print:border-slate-300">
              <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-600 print:text-black" />
                <span>Tempistica &amp; Ricarico Fiscale</span>
              </div>
              <p className="text-[11.5px] text-slate-600">
                Dichiarazione di successione all&apos;Agenzia delle Entrate entro <strong>12 mesi</strong>. Gli eredi ereditano ETF ed ETC al <strong>valore di mercato alla data del decesso</strong> (plusvalenze pregresse esenti da imposta del 26%).
              </p>
            </div>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
            ALLEGATI DIGITALI PDF DEL PAC (print:hidden)
           ----------------------------------------------------------------------- */}
        <section className="bg-slate-50 border border-slate-300 rounded-xl p-4 sm:p-5 space-y-3 print:hidden">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <div className="flex items-center gap-2 text-slate-900 font-serif font-bold text-sm sm:text-base">
              <Paperclip className="w-4 h-4 text-amber-700" />
              <span>Documenti e Allegati PDF del PAC</span>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              {localAttachments.length} {localAttachments.length === 1 ? 'documento' : 'documenti'}
            </span>
          </div>

          <p className="text-xs text-slate-600">
            Custodisci qui le scansioni PDF o i documenti contrattuali (es. contratto Conto Unico Directa, KID VWCE/REMX/LU0690964092/WGLD, distinta acquisto oro).
          </p>

          <div className="flex items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,application/pdf"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 shadow-2xs transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-amber-600" />
              <span>Carica PDF</span>
            </button>
            <span className="text-[11px] text-slate-400">Formato supportato: PDF (MIME: application/pdf)</span>
          </div>

          {localAttachments.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {localAttachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 shadow-2xs hover:border-slate-300 transition"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate" title={att.name}>
                        {att.name}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {att.uploadedAt} • {(att.size / 1024).toFixed(0)} KB
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button
                      type="button"
                      onClick={() => handleOpenPdfAttachment(att)}
                      title="Apri PDF in una nuova scheda"
                      className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-amber-700" />
                    </button>

                    <a
                      href={att.dataUrl}
                      download={att.name}
                      title="Scarica PDF direttamente"
                      className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleRemoveLocalAttachment(att.id)}
                      title="Rimuovi allegato"
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 border border-dashed border-slate-200 rounded-xl bg-white/50 text-[11px] text-slate-400">
              Nessun documento PDF allegato al momento.
            </div>
          )}
        </section>

        {/* -----------------------------------------------------------------------
            9. RIQUADRO STAMPABILE ‘Consigli Utili da Sek’ (Chiusura)
           ----------------------------------------------------------------------- */}
        <section className="bg-amber-50/80 border-2 border-amber-400 rounded-xl p-4 sm:p-5 space-y-3 print:bg-white print:border-slate-800 print:p-3 break-inside-avoid">
          <div className="flex items-center justify-between gap-2 border-b border-amber-200 pb-1.5 print:border-slate-300">
            <div className="flex items-center gap-2 text-amber-950 font-serif font-bold text-sm sm:text-base print:text-black">
              <Lightbulb className="w-4 h-4 text-amber-700 print:text-black" />
              <span>Consigli Utili da Sek</span>
            </div>
            <span className="text-[10px] font-mono uppercase bg-amber-200 text-amber-950 font-bold px-2 py-0.5 rounded print:hidden">
              Promemoria Familiare
            </span>
          </div>

          <div className="space-y-3 text-xs sm:text-[12.5px] text-slate-800 leading-relaxed">
            <div className="bg-white/90 p-3 rounded-lg border border-amber-200/90 print:bg-white print:border-slate-300 print:p-2">
              <h3 className="font-serif font-bold text-slate-900 mb-1">
                1. Che cos&apos;è questo PAC e perché l&apos;ho fatto
              </h3>
              <p className="text-slate-700">
                Questo Piano di Accumulo Capitale (PAC) sul Conto Unico Directa intestato a <strong>[NOME MADRE]</strong> (gestito insieme a <strong>[NOME PADRE]</strong>) è un salvadanaio familiare di lungo periodo: ogni mese accantona automaticamente 600 € (590 € investiti in 3 ETF diversificati a basso costo + 10 € di liquidità residua, affiancati dall&apos;acquisto annuale di oro fisico a dicembre per ~360 €). L&apos;obiettivo non è speculare, ma proteggere il potere d&apos;acquisto della famiglia dall&apos;inflazione e far crescere con gradualità il patrimonio su un orizzonte di 20 anni.
              </p>
            </div>

            <div className="bg-white/90 p-3 rounded-lg border border-amber-200/90 print:bg-white print:border-slate-300 print:p-2">
              <h3 className="font-serif font-bold text-slate-900 mb-1">
                2. Perché NON fare trading (mai)
              </h3>
              <p className="text-slate-700">
                I mercati finanziari salgono e scendono continuamente: vendere nei momenti di ribasso trasforma un calo temporaneo in una perdita definitiva e interrompe l&apos;interesse composto. Acquistare e vendere spesso genera inoltre commissioni inutili e imposte del 26% sulle plusvalenze realizzate. La forza di questo PAC sta nell&apos;automatismo: non inseguire notizie o previsioni di breve periodo e ribilancia il portafoglio esclusivamente tramite i versamenti mensili futuri, senza mai vendere quote per emotività.
              </p>
            </div>

            <div className="bg-white/90 p-3 rounded-lg border border-amber-200/90 print:bg-white print:border-slate-300 print:p-2">
              <h3 className="font-serif font-bold text-slate-900 mb-1">
                3. Cosa fare se [NOME PADRE] non c&apos;è più o non è lucido
              </h3>
              <p className="text-slate-700">
                Mantenere la calma e non prendere decisioni affrettate di vendita. Il PAC Famiglia è gestito tramite l&apos;<strong>Analizzatore Portafoglio</strong>: prima di qualsiasi prelievo, variazione o modifica strutturale, contattare <strong>[NOME CONSULENTE/NOTAIO]</strong> insieme a un familiare di fiducia e fare riferimento alla <em>Nota Successoria</em> (canale ufficiale <strong className="font-mono">successioni@directa.it</strong>).
              </p>
            </div>
          </div>
        </section>

        {/* -----------------------------------------------------------------------
            PIÈ DI PAGINA FORMALE A4
           ----------------------------------------------------------------------- */}
        <footer className="pt-3 border-t border-slate-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 text-[9px] text-slate-500 print:text-slate-600">
          <span>Vademecum Patrimoniale Familiare • Conto Unico Directa • Foglio 4</span>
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
          aria-labelledby="print-fallback-title"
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
                  <h3 id="print-fallback-title" className="text-base font-serif font-bold text-slate-900">
                    Stampa non disponibile in questa modalità
                  </h3>
                  <p className="text-xs text-slate-500">Istruzioni di stampa alternativa</p>
                </div>
              </div>
              <button
                onClick={() => setShowPrintFallback(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
                aria-label="Chiudi finestra modale"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <p>
                Il browser ha bloccato l&apos;apertura della finestra. Consenti i popup per questo sito, oppure premi{' '}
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

      {/* =========================================================================
          MODALE FALLBACK APERTURA PDF BLOCCATA DA CHROME
         ========================================================================= */}
      {showPdfBlockedModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-fallback-title"
          onClick={() => setShowPdfBlockedModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="pdf-fallback-title" className="text-base font-serif font-bold text-slate-900">
                    Apertura PDF non consentita dal browser
                  </h3>
                  <p className="text-xs text-slate-500">{pdfFallbackData?.name || 'Documento PDF'}</p>
                </div>
              </div>
              <button
                onClick={() => setShowPdfBlockedModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
                aria-label="Chiudi finestra modale"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
              <p>
                Il browser ha bloccato l&apos;apertura del PDF. Consenti i popup per questo sito, oppure scarica il file e aprilo manualmente.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowPdfBlockedModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                Chiudi
              </button>

              {pdfFallbackData && (
                <a
                  href={pdfFallbackData.url}
                  download={pdfFallbackData.name}
                  onClick={() => setShowPdfBlockedModal(false)}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs transition"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span>Scarica PDF</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchedaPAC;
