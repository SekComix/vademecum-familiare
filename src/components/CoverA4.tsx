import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import jsPDF from 'jspdf';
import { toJpeg } from 'html-to-image';
import { 
  Shield, 
  KeyRound, 
  Globe, 
  ArrowLeft, 
  CheckCircle2, 
  Download, 
  ExternalLink,
  Loader2,
  MousePointerClick,
  Smile,
  Sparkles,
  AlertCircle,
  FileText
} from 'lucide-react';
import { VademecumSheet } from '../types';
import { DEFAULT_COVER_QUOTE, DEFAULT_SPIRITUAL_NOTE, FAMILY_WITTY_QUOTES } from '../data/quotes';

interface CoverA4Props {
  sheets: VademecumSheet[];
  onBackToBook: () => void;
  onSelectSheetFromIndex: (sheetId: string) => void;
  appUrl?: string;
}

export const CoverA4: React.FC<CoverA4Props> = ({
  sheets,
  onBackToBook,
  onSelectSheetFromIndex,
  appUrl
}) => {
  const coverRef = useRef<HTMLDivElement>(null);
  const currentUrl = appUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isEditingHeader, setIsEditingHeader] = useState(false);

  // Compute the most recent date from sheets
  const computedLatestDate = sheets.reduce((latest, s) => {
    return s.lastUpdated || latest;
  }, 'Settembre 2026');

  // Initialize with URL params -> localStorage -> default values
  const [titolareNome, setTitolareNome] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlVal = urlParams.get('titolare');
      if (urlVal) return urlVal;
      const cached = localStorage.getItem('vademecum_titolare_nome');
      if (cached) return cached;
    }
    return 'Famiglia [Cognome]';
  });

  const [coniugeNome, setConiugeNome] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlVal = urlParams.get('coniuge');
      if (urlVal) return urlVal;
      const cached = localStorage.getItem('vademecum_coniuge_nome');
      if (cached) return cached;
    }
    return '[Nome Moglie]';
  });

  const [dataAggiornamento, setDataAggiornamento] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlVal = urlParams.get('data');
      if (urlVal) return urlVal;
      const cached = localStorage.getItem('vademecum_data_aggiornamento');
      if (cached) return cached;
    }
    return computedLatestDate;
  });

  // Witty family quote for Cover (Frase 3 as requested, customizable)
  const [mottoCopertina, setMottoCopertina] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlVal = urlParams.get('motto');
      if (urlVal) return urlVal;
      const cached = localStorage.getItem('vademecum_motto_copertina');
      if (cached) return cached;
    }
    return DEFAULT_COVER_QUOTE;
  });

  // Spiritual and reassuring family reflection
  const [pensieroSereno, setPensieroSereno] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlVal = urlParams.get('pensiero');
      if (urlVal) return urlVal;
      const cached = localStorage.getItem('vademecum_pensiero_sereno');
      if (cached) return cached;
    }
    return DEFAULT_SPIRITUAL_NOTE;
  });

  const [showSpiritualNote, setShowSpiritualNote] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlVal = urlParams.get('showSpiritual');
      if (urlVal !== null) return urlVal === '1';
    }
    return true;
  });

  const [generatedBlobUrl, setGeneratedBlobUrl] = useState<string | null>(null);
  const [showPdfReadyModal, setShowPdfReadyModal] = useState(false);
  const [pdfErrorNotice, setPdfErrorNotice] = useState<string | null>(null);

  // Keep date aligned with latest sheet updates if not explicitly overridden
  useEffect(() => {
    if (computedLatestDate && !localStorage.getItem('vademecum_data_aggiornamento')) {
      setDataAggiornamento(computedLatestDate);
    }
  }, [computedLatestDate]);

  // Sync to local storage whenever values are changed
  const handleUpdateTitolare = (val: string) => {
    setTitolareNome(val);
    try {
      localStorage.setItem('vademecum_titolare_nome', val);
    } catch (e) {
      console.warn('Errore salvataggio titolare:', e);
    }
  };

  const handleUpdateConiuge = (val: string) => {
    setConiugeNome(val);
    try {
      localStorage.setItem('vademecum_coniuge_nome', val);
    } catch (e) {
      console.warn('Errore salvataggio coniuge:', e);
    }
  };

  const handleUpdateData = (val: string) => {
    setDataAggiornamento(val);
    try {
      localStorage.setItem('vademecum_data_aggiornamento', val);
    } catch (e) {
      console.warn('Errore salvataggio data:', e);
    }
  };

  const handleUpdateMotto = (val: string) => {
    setMottoCopertina(val);
    try {
      localStorage.setItem('vademecum_motto_copertina', val);
    } catch (e) {
      console.warn('Errore salvataggio motto:', e);
    }
  };

  const handleUpdatePensiero = (val: string) => {
    setPensieroSereno(val);
    try {
      localStorage.setItem('vademecum_pensiero_sereno', val);
    } catch (e) {
      console.warn('Errore salvataggio pensiero:', e);
    }
  };

  // Helper for input text auto-selection on mouse click (same smooth behavior as TAB)
  const handleInputSelectAll = (e: React.MouseEvent<HTMLInputElement> | React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.select();
  };

  // Generate QR Code pointing to this app's URL
  useEffect(() => {
    if (currentUrl) {
      QRCode.toDataURL(currentUrl, {
        width: 220,
        margin: 1,
        color: {
          dark: '#0f172a',
          light: '#ffffff'
        }
      })
        .then((url: string) => setQrCodeDataUrl(url))
        .catch((err: unknown) => console.error('Errore generazione QR Code:', err));
    }
  }, [currentUrl]);

  // URL for opening in a clean standalone tab for native print preview
  // Note: We encode the customized names, dates, and motto directly in the URL query string
  // so the new tab is 100% in sync with whatever the user just typed!
  const printTabUrl = `${currentUrl}/?view=coverA4&autoprint=1&titolare=${encodeURIComponent(titolareNome)}&coniuge=${encodeURIComponent(coniugeNome)}&data=${encodeURIComponent(dataAggiornamento)}&motto=${encodeURIComponent(mottoCopertina)}&pensiero=${encodeURIComponent(pensieroSereno)}&showSpiritual=${showSpiritualNote ? '1' : '0'}`;

  // Direct high-resolution PDF download with multiple fallbacks for sandbox environments
  const handleDownloadPdf = async () => {
    if (!coverRef.current) return;
    try {
      setIsGeneratingPdf(true);
      setPdfErrorNotice(null);
      const element = coverRef.current;

      const imgData = await toJpeg(element, {
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
        fontEmbedCSS: '',
      });

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);

      const fileName = `Copertina_Faldone_A4_${new Date().toISOString().slice(0, 10)}.pdf`;
      const blob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(blob);
      setGeneratedBlobUrl(blobUrl);

      // Attempt programmatic download
      try {
        pdf.save(fileName);
      } catch (saveErr) {
        console.warn('pdf.save direct trigger issue:', saveErr);
      }

      // Show immediate modal with direct download link and full-screen view button
      setShowPdfReadyModal(true);
    } catch (error) {
      console.error('Errore generazione PDF:', error);
      setPdfErrorNotice('Il download automatico è stato limitato dalle restrizioni del browser nell\'anteprima. Usa il pulsante "Apri Nuova Scheda per Stampa" per salvare direttamente in PDF dal browser.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 py-4 sm:py-6 px-2 sm:px-6 print:p-0 print:bg-white text-slate-800 overflow-x-hidden">
      {/* Top Action Control Bar (Hidden on print) */}
      <div className="w-full max-w-[210mm] mx-auto mb-4 sm:mb-6 bg-white p-3 sm:p-4 rounded-2xl border border-slate-300 shadow-sm print:hidden flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={onBackToBook}
              id="backToBookBtn"
              className="flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 rounded-xl transition shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Torna al Libro</span>
            </button>
            <div className="text-[11px] sm:text-xs text-slate-500 truncate">
              <span className="font-semibold text-slate-800">Copertina A4</span>
              <span className="hidden sm:inline"> per Faldone Fisico • QR Code</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsEditingHeader(!isEditingHeader)}
              className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-medium text-slate-700 hover:text-slate-900 border border-slate-300 rounded-xl hover:bg-slate-50 transition flex items-center gap-1.5"
            >
              <span>{isEditingHeader ? 'Chiudi' : 'Personalizza Nomi'}</span>
            </button>
          </div>
        </div>

        {/* PRINT / DOWNLOAD ACTIONS (Anteprima Nuova Scheda e Download PDF) */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-amber-50/70 p-3 sm:p-3.5 rounded-xl border border-amber-200">
          <div className="text-xs text-amber-950">
            <strong className="block font-bold text-xs sm:text-sm">Stampa Copertina o Salva PDF:</strong>
            <span className="text-slate-600 text-[11px] sm:text-xs">Usa la nuova scheda con anteprima di stampa oppure scarica il file PDF A4.</span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            {/* Open in Standalone Tab with Real Browser Print Preview */}
            <a
              href={printTabUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="openCoverNewTabBtn"
              className="flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow transition text-center"
              title="Apre la copertina in una pagina pulita dove si apre automaticamente l'anteprima di stampa"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              <span>Apri per Stampa</span>
            </a>

            {/* Direct PDF Download */}
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              id="downloadCoverPdfBtn"
              className="flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs rounded-xl shadow transition disabled:opacity-50 text-center"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Creazione PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Scarica Copertina PDF (A4)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* PDF Fallback / Status Alert */}
        {pdfErrorNotice && (
          <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 flex items-start gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold">{pdfErrorNotice}</span>
            </div>
            <a
              href={printTabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 px-2.5 py-1 bg-amber-800 text-white rounded-lg font-bold text-[11px] hover:bg-amber-900 transition"
            >
              Apri Scheda di Stampa
            </a>
          </div>
        )}

        {/* Customization Drawer */}
        {isEditingHeader && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">Personalizza i dati stampati sulla copertina:</span>
              <span className="text-[11px] text-slate-500 italic">
                (Clicca sul campo per evidenziare e digitare direttamente)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Intestazione / Famiglia:</label>
                <input
                  type="text"
                  value={titolareNome}
                  onChange={(e) => handleUpdateTitolare(e.target.value)}
                  onFocus={handleInputSelectAll}
                  onClick={handleInputSelectAll}
                  onMouseUp={handleInputSelectAll}
                  placeholder="Es. Famiglia Rossi"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500 selection:bg-blue-600 selection:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nome Coniuge / Moglie:</label>
                <input
                  type="text"
                  value={coniugeNome}
                  onChange={(e) => handleUpdateConiuge(e.target.value)}
                  onFocus={handleInputSelectAll}
                  onClick={handleInputSelectAll}
                  onMouseUp={handleInputSelectAll}
                  placeholder="Es. Maria"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500 selection:bg-blue-600 selection:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Data Aggiornamento:</label>
                <input
                  type="text"
                  value={dataAggiornamento}
                  onChange={(e) => handleUpdateData(e.target.value)}
                  onFocus={handleInputSelectAll}
                  onClick={handleInputSelectAll}
                  onMouseUp={handleInputSelectAll}
                  placeholder="Es. Settembre 2026"
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-amber-500 selection:bg-blue-600 selection:text-white"
                />
              </div>
            </div>

            {/* Witty Quote & Reassurance Customizer */}
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-amber-950 flex items-center gap-1.5">
                  <Smile className="w-3.5 h-3.5 text-amber-700" />
                  <span>Motto di Famiglia & Frase per Stemperare il Momento:</span>
                </label>
                <span className="text-[11px] text-amber-800 font-medium">
                  Stampata in evidenza sulla copertina A4
                </span>
              </div>
              <input
                type="text"
                value={mottoCopertina}
                onChange={(e) => handleUpdateMotto(e.target.value)}
                onFocus={handleInputSelectAll}
                onClick={handleInputSelectAll}
                onMouseUp={handleInputSelectAll}
                placeholder="es. Non è un addio, è un... 'ho già pensato io a tutto'."
                className="w-full bg-white border border-amber-300 rounded-lg px-3 py-2 text-xs font-medium text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 selection:bg-blue-600 selection:text-white"
              />

              {/* Suggestions chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                <span className="text-[10.5px] text-slate-500 font-semibold self-center">Scegli tra le frasi:</span>
                {FAMILY_WITTY_QUOTES.slice(0, 7).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleUpdateMotto(item.text)}
                    className={`text-[10px] px-2 py-0.5 rounded-md border transition truncate max-w-[220px] ${
                      mottoCopertina === item.text
                        ? 'bg-amber-100 text-amber-950 border-amber-300 font-bold'
                        : 'bg-white text-slate-700 hover:bg-amber-50 border-slate-200'
                    }`}
                    title={item.text}
                  >
                    #{item.id}: {item.text}
                  </button>
                ))}
              </div>

              {/* Spiritual Reassurance Note */}
              <div className="pt-2 border-t border-slate-100 flex items-start gap-2">
                <input
                  id="showSpiritualCheck"
                  type="checkbox"
                  checked={showSpiritualNote}
                  onChange={(e) => setShowSpiritualNote(e.target.checked)}
                  className="w-3.5 h-3.5 text-amber-600 rounded border-slate-300 focus:ring-amber-500 mt-1"
                />
                <div className="flex-1">
                  <label htmlFor="showSpiritualCheck" className="font-semibold text-slate-800 cursor-pointer block">
                    Includi pensiero sereno sull'Aldilà (fede & speranza):
                  </label>
                  <input
                    type="text"
                    value={pensieroSereno}
                    onChange={(e) => handleUpdatePensiero(e.target.value)}
                    onFocus={handleInputSelectAll}
                    onClick={handleInputSelectAll}
                    onMouseUp={handleInputSelectAll}
                    disabled={!showSpiritualNote}
                    className="w-full mt-1 bg-white border border-slate-200 disabled:opacity-50 rounded px-2 py-1 text-[11px] text-slate-700 focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>I dati vengono salvati automaticamente e trasferiti istantaneamente anche all'anteprima di stampa in nuova scheda.</span>
            </div>
          </div>
        )}
      </div>

      {/* A4 PRINTABLE SHEET CONTAINER (210mm x 297mm exact standard) */}
      <div
        ref={coverRef}
        id="a4CoverSheet"
        className="w-full max-w-[210mm] min-h-[297mm] print:min-h-0 print:h-[285mm] print:max-h-[285mm] mx-auto bg-white border border-slate-300 print:border-none shadow-2xl print:shadow-none p-5 sm:p-6 print:p-4 flex flex-col justify-between relative box-border overflow-hidden"
        style={{
          aspectRatio: '210 / 297',
        }}
      >
        {/* Top Border Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-amber-700 print:bg-amber-800" />

        {/* 1. Header & Fondamenti (Top Block) */}
        <div className="space-y-2">
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-2">
            <div>
              <div className="flex items-center gap-1.5 text-amber-800 font-bold text-[10.5px] uppercase tracking-widest mb-0.5">
                <Shield className="w-3.5 h-3.5" />
                <span>Archivio Riservato Familiare • Disposizioni & Patrimonio</span>
              </div>
              <h1 className="text-xl sm:text-2xl print:text-xl font-serif font-black text-slate-950 tracking-tight leading-tight uppercase">
                Faldone della Memoria & Disposizioni
              </h1>
              <div className="text-xs sm:text-sm print:text-xs font-serif font-bold text-amber-900 mt-0.5 uppercase tracking-wide">
                {titolareNome}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-700 font-medium mt-0.5">
                Vademecum Operativo e Disposizioni per <strong className="text-slate-950 font-semibold">{coniugeNome}</strong> e i Figli
              </p>
            </div>
            <div className="text-right shrink-0 bg-slate-50 border border-slate-200 rounded-lg p-2">
              <div className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Edizione</div>
              <div className="text-xs font-serif font-bold text-slate-900">{dataAggiornamento}</div>
              <div className="text-[8.5px] text-amber-800 font-semibold mt-0.5">Vale sempre l'ultima data</div>
            </div>
          </div>

          {/* Golden Rules Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 text-[10.5px] leading-snug">
            <div className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-0.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
              <span>Regola Aurea del Vademecum & Faldone Fisico</span>
            </div>
            <p className="text-slate-700 leading-snug">
              <strong className="text-slate-950">1. Soldi suoi, conti suoi, firme sue:</strong> tutto il patrimonio mobiliare è intestato a tua moglie e ai suoi figli.
              <span className="mx-2 text-slate-300">|</span>
              <strong className="text-slate-950">2. Fogli indipendenti:</strong> se viene aggiornata una cifra o un conto, si ristampa solo quel foglio e si annota la modifica sul Foglio 8.
            </p>
          </div>

          {/* Family Witty Motto & Serene Reflection Banner */}
          <div className="bg-amber-50/80 border border-amber-300/80 rounded-lg px-3 py-2 text-slate-800 text-[11px] flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0 text-amber-800 mt-0.5">
                <Smile className="w-3 h-3" />
              </div>
              <div>
                <span className="font-serif italic font-bold text-slate-950 text-xs sm:text-[12.5px] block leading-snug">
                  «{mottoCopertina}»
                </span>
                {showSpiritualNote && pensieroSereno && (
                  <span className="text-[10px] text-amber-900 font-medium block mt-0.5">
                    ✨ {pensieroSereno}
                  </span>
                )}
              </div>
            </div>
            <div className="text-[9px] uppercase font-bold text-amber-800 shrink-0 tracking-wider bg-amber-100/80 px-2 py-0.5 rounded border border-amber-200">
              Un Sorriso per Noi
            </div>
          </div>
        </div>

        {/* 2. INTERACTIVE INDEX OF PHYSICAL SHEETS (Middle Block 1) */}
        <div className="border border-slate-200/90 rounded-xl p-3 bg-slate-50/50">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-amber-700" />
              <span>Sommario Interattivo dei Fogli Custoditi nel Faldone</span>
              <span className="text-[9px] font-normal text-amber-700 print:hidden flex items-center gap-0.5">
                <MousePointerClick className="w-2.5 h-2.5" />
                (clicca per aprire)
              </span>
            </span>
            <span className="text-[9.5px] font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
              15 Fogli Indipendenti
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-5 gap-y-1.5 text-[10.5px]">
            {sheets.map((sheet) => (
              <button
                key={sheet.id}
                onClick={() => onSelectSheetFromIndex(sheet.id)}
                title={`Clicca per aprire ${sheet.number}: ${sheet.title}`}
                className="flex items-baseline gap-1.5 py-0.5 text-left group border-b border-slate-200/60 hover:bg-amber-50/80 rounded px-1 -mx-1 transition"
              >
                <span className="font-bold text-slate-900 shrink-0 font-mono text-[10px] group-hover:text-amber-800">
                  {sheet.number}:
                </span>
                <span className="text-slate-700 truncate font-medium text-[10.5px] group-hover:text-slate-950 group-hover:underline">
                  {sheet.title}
                </span>
                <span className="text-[9px] text-slate-400 font-mono ml-auto shrink-0 group-hover:text-amber-700">
                  {sheet.lastUpdated}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 3. DIGITAL ACCESS BOX WITH QR CODE & SECRET PASSWORD NOTE (Middle Block 2) */}
        <div className="border-2 border-slate-900 rounded-xl p-3 bg-amber-50/40 print:bg-slate-50 relative">
          <div className="flex items-center gap-3.5">
            {/* QR Code Container */}
            <div className="bg-white p-1.5 rounded-lg border border-slate-300 shrink-0 flex flex-col items-center justify-center shadow-xs">
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="QR Code Accesso App Vademecum"
                  className="w-18 h-18 sm:w-20 sm:h-20 object-contain"
                />
              ) : (
                <div className="w-18 h-18 bg-slate-100 flex items-center justify-center text-[10px] text-slate-400">
                  QR Code
                </div>
              )}
              <span className="text-[8px] font-bold text-slate-600 mt-1 uppercase tracking-wider">
                Inquadra col Telefono
              </span>
            </div>

            {/* Access Details */}
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-950 uppercase tracking-wide">
                <Globe className="w-3.5 h-3.5 text-amber-700" />
                <span>Accesso all'Applicazione Digitale & Documenti PDF</span>
              </div>

              <div className="text-[10px] text-slate-700 leading-snug">
                Per sfogliare il libro interattivo, visualizzare le copie dei PDF scansionati e consultare gli aggiornamenti:
              </div>

              <div className="bg-white border border-slate-300 rounded px-2 py-0.5 text-[9px] font-mono text-slate-900 break-all select-all font-semibold">
                {currentUrl}
              </div>

              {/* Secret Family Password Requirement Box */}
              <div className="bg-amber-100/80 border border-amber-300 rounded-md p-1.5 mt-0.5 flex items-start gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-900 shrink-0 mt-0.5" />
                <div className="text-[9px] sm:text-[9.5px] leading-tight text-amber-950">
                  <strong className="font-bold text-slate-950">PASSWORD SEGRETA DI FAMIGLIA:</strong> All'ingresso l'applicazione richiede la chiave d'accesso che <strong className="underline">già conosciamo tutti noi di famiglia</strong> e che per ragioni di riservatezza <strong className="underline">non è scritta da nessuna parte</strong>.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Emergency Contacts Footer (Bottom Block) */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-0.5 mb-1.5">
            Riferimenti di Emergenza & Professionisti
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[9px] text-slate-700">
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
              <div className="font-bold text-slate-900 uppercase text-[8.5px]">Genertel Sinistri</div>
              <div className="text-[8px] text-slate-600">Polizze TCM Mutui</div>
              <div className="font-mono mt-0.5 text-[8.5px] font-bold text-amber-900">800 20 20 20</div>
            </div>
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
              <div className="font-bold text-slate-900 uppercase text-[8.5px]">Directa SIM</div>
              <div className="text-[8px] text-slate-600">PAC Moglie e Figli</div>
              <div className="font-mono mt-0.5 text-[8.5px] font-bold text-amber-900">011 0885111</div>
            </div>
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
              <div className="font-bold text-slate-900 uppercase text-[8.5px]">Studio Notarile</div>
              <div className="text-[8px] text-slate-600">Procura & Testamento</div>
              <div className="text-slate-500 italic mt-0.5 text-[8px]">Vedi Foglio 11</div>
            </div>
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
              <div className="font-bold text-slate-900 uppercase text-[8.5px]">Commercialista</div>
              <div className="text-[8px] text-slate-600">Fiscale & Successorio</div>
              <div className="text-slate-500 italic mt-0.5 text-[8px]">Vedi Foglio 6</div>
            </div>
          </div>

          {/* Bottom sign-off */}
          <div className="mt-2 pt-1 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 text-[8px] text-slate-500">
            <span>Faldone fisico originale ad anelli • Custodire in luogo sicuro e riservato</span>
            <span>Documento ad uso strettamente personale e familiare</span>
          </div>
        </div>
      </div>

      {/* PDF Ready Modal with direct download & open full-screen options */}
      {showPdfReadyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700 shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-slate-900 text-lg">
                  Copertina PDF (A4) Pronta!
                </h3>
                <p className="text-xs text-slate-500">
                  Il file PDF ad alta definizione è stato generato.
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mb-5 text-xs text-slate-700 space-y-2">
              <p>
                Se il download automatico è partito sul tuo dispositivo, troverai il file nella cartella <strong>Download</strong> del tuo computer o smartphone.
              </p>
              <p className="text-slate-500">
                Se invece il browser ha bloccato il salvataggio automatico (protezione iframe dell'anteprima), usa i pulsanti sottostanti:
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              {generatedBlobUrl && (
                <a
                  href={generatedBlobUrl}
                  download={`Copertina_Faldone_A4_${new Date().toISOString().slice(0, 10)}.pdf`}
                  id="directModalDownloadLink"
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs rounded-xl shadow transition text-center"
                >
                  <Download className="w-4 h-4" />
                  <span>Clicca qui per Salvare il File PDF</span>
                </a>
              )}

              {generatedBlobUrl && (
                <button
                  type="button"
                  onClick={() => window.open(generatedBlobUrl, '_blank')}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow transition"
                >
                  <ExternalLink className="w-4 h-4 text-amber-400" />
                  <span>Apri PDF a Schermo Intero per Stampa</span>
                </button>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPdfReadyModal(false)}
                className="px-4 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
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
