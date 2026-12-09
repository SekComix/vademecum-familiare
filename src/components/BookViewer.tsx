import React, { useState, useMemo, useEffect } from 'react';
import { 
  VademecumSheet, 
  ModificationLog, 
  SheetAttachment 
} from '../types';
import { OFFICIAL_SHEET_ORDER } from '../data/initialVademecum';
import { SheetDetail } from './SheetDetail';
import { SchedaPAC } from './SchedaPAC';
import { ManifestoInnoAllaVita } from './ManifestoInnoAllaVita';
import { GeneratoreQRAdesivi } from './GeneratoreQRAdesivi';
import { ScannerQR } from './ScannerQR';
import { ArchivioDocumenti } from './ArchivioDocumenti';
import { SOSEmergenza } from './SOSEmergenza';
import { EtichetteDorsetti } from './EtichetteDorsetti';
import { AccessiContatti } from './AccessiContatti';
import { IndiceVademecum } from './IndiceVademecum';
import { 
  BookOpen, 
  Search, 
  Printer, 
  FileCheck2, 
  Lock, 
  Plus, 
  ChevronRight, 
  FolderDown, 
  History, 
  Menu, 
  X,
  FileText,
  LifeBuoy,
  Home
} from 'lucide-react';

interface BookViewerProps {
  sheets: VademecumSheet[];
  activeSheetId: string;
  onSelectSheet: (id: string) => void;
  onOpenCoverA4: () => void;
  onLockApp: () => void;
  onEditSheet: (sheet: VademecumSheet) => void;
  onAddAttachment: (sheetId: string, attachment: SheetAttachment) => void;
  onRemoveAttachment: (sheetId: string, attachmentId: string) => void;
  modificationLogs: ModificationLog[];
  onAddModificationLog: (log: ModificationLog) => void;
  onExportBackup: () => void;
  onImportBackup: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onF0DateChange?: (newDate: string) => void;
  onF18DocumentChange?: () => void;
  onF21DateChange?: (newDate: string) => void;
}

export const BookViewer: React.FC<BookViewerProps> = ({
  sheets,
  activeSheetId,
  onSelectSheet,
  onOpenCoverA4,
  onLockApp,
  onEditSheet,
  onAddAttachment,
  onRemoveAttachment,
  modificationLogs,
  onAddModificationLog,
  onExportBackup,
  onImportBackup,
  onF0DateChange,
  onF18DocumentChange,
  onF21DateChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scannerTestToken, setScannerTestToken] = useState<string>('');

  // New log form state for Foglio 8
  const [showAddLogModal, setShowAddLogModal] = useState(false);
  const [newLogSheet, setNewLogSheet] = useState('Foglio 4');
  const [newLogOld, setNewLogOld] = useState('');
  const [newLogNew, setNewLogNew] = useState('');
  const [newLogReason, setNewLogReason] = useState('');
  const [newLogSignature, setNewLogSignature] = useState('Firma Titolare');

  // Ordina sempre i fogli secondo la sequenza ufficiale per argomenti
  const orderedSheets = useMemo(() => {
    const orderIndex = new Map(OFFICIAL_SHEET_ORDER.map((id, idx) => [id, idx]));
    return [...sheets].sort((a, b) => {
      const idxA = orderIndex.has(a.id) ? (orderIndex.get(a.id) as number) : 999;
      const idxB = orderIndex.has(b.id) ? (orderIndex.get(b.id) as number) : 999;
      return idxA - idxB;
    });
  }, [sheets]);

  const activeSheet = orderedSheets.find(s => s.id === activeSheetId) || orderedSheets[0];
  const activeIndex = orderedSheets.findIndex(s => s.id === activeSheet.id);

  // Riporta sempre lo scroll in cima ad ogni cambio foglio
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const rafId = window.requestAnimationFrame(() => {
      window.scrollTo(0, 0);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeSheetId]);

  const handleSelectSheetWithScroll = (id: string) => {
    onSelectSheet(id);
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  const handleGoToIndex = () => {
    handleSelectSheetWithScroll('foglio-0');
  };

  // Filter sheets in real time by sheet number or title (and by category when search is empty)
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSheets = orderedSheets.filter(sheet => {
    if (!normalizedQuery) {
      return selectedCategory === 'all' || sheet.category === selectedCategory;
    }

    const sheetNumDigits = sheet.number.replace(/\D+/g, '');
    const shortCode = `f${sheetNumDigits}`;
    const fullNumber = sheet.number.toLowerCase();
    const title = sheet.title.toLowerCase();

    return (
      fullNumber.includes(normalizedQuery) ||
      shortCode.includes(normalizedQuery) ||
      sheetNumDigits.includes(normalizedQuery) ||
      title.includes(normalizedQuery)
    );
  });

  const handleManualAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogReason.trim()) return;
    const newLog: ModificationLog = {
      id: `log-${Date.now()}`,
      date: new Date().toLocaleDateString('it-IT'),
      sheetNumber: newLogSheet,
      oldVersion: newLogOld || '-',
      newVersion: newLogNew || '-',
      reason: newLogReason.trim(),
      signature: newLogSignature.trim()
    };
    onAddModificationLog(newLog);
    setShowAddLogModal(false);
    setNewLogOld('');
    setNewLogNew('');
    setNewLogReason('');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col print:bg-white text-slate-800">
      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow-md print:hidden">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 sm:p-2 text-slate-300 hover:text-white rounded-lg bg-slate-800/80 shrink-0"
              title="Apri Indice dei Fogli"
              aria-label="Apri Indice"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-600 flex items-center justify-center text-slate-950 font-bold shadow-xs shrink-0">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xs sm:text-base font-serif font-bold text-white leading-tight truncate">
                Faldone della Memoria
              </h1>
              <p className="text-[10.5px] sm:text-[11px] text-amber-400 font-medium truncate">
                <span className="sm:hidden">Vademecum & Atti</span>
                <span className="hidden sm:inline">Vademecum Patrimoniale e Personale • Disposizioni Post-Mortem</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Always-visible Home / Dashboard button back to Foglio 0 (Indice) */}
            <button
              type="button"
              onClick={handleGoToIndex}
              id="headerHomeIndexBtn"
              aria-label="Torna all'Indice"
              title="Torna all'Indice del Vademecum (Foglio 0)"
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold rounded-lg border transition whitespace-nowrap cursor-pointer ${
                activeSheet.id === 'foglio-0'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/50 hover:bg-amber-500/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-100 border-slate-700 hover:border-amber-400/50'
              }`}
            >
              <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
              <span className="hidden sm:inline">Torna all&apos;Indice</span>
              <span className="sm:hidden">Indice</span>
            </button>

            {/* Fixed Quick-Access SOS Emergenza Button visible from every screen */}
            <button
              onClick={() => handleSelectSheetWithScroll('foglio-19')}
              id="headerSosBtn"
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white text-[11px] sm:text-xs font-bold rounded-lg shadow-sm border border-rose-400/40 transition whitespace-nowrap cursor-pointer"
              title="Apri subito il Foglio 19 (SOS Famiglia)"
            >
              <LifeBuoy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">SOS Famiglia</span>
              <span className="sm:hidden">SOS</span>
            </button>

            {/* Direct Link to A4 Cover for Physical Binder */}
            <button
              onClick={onOpenCoverA4}
              id="headerCoverA4Btn"
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-slate-950 text-[11px] sm:text-xs font-bold rounded-lg shadow-sm transition whitespace-nowrap"
              title="Stampa la copertina in formato A4 per il faldone cartaceo con QR code e istruzioni"
            >
              <Printer className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden md:inline">Copertina A4 per Faldone</span>
              <span className="md:hidden">Copertina A4</span>
            </button>

            {/* Backup actions - available in dropdown/compact mode or desktop */}
            <button
              onClick={onExportBackup}
              title="Salva una copia di backup offline di tutti i fogli e degli allegati"
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
            >
              <FolderDown className="w-3.5 h-3.5" />
              <span>Backup</span>
            </button>

            <label
              title="Ripristina da un file di backup precedente"
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition cursor-pointer"
            >
              <span>Ripristina</span>
              <input type="file" accept=".json" onChange={onImportBackup} className="hidden" />
            </label>

            {/* Lock App */}
            <button
              onClick={onLockApp}
              title="Blocca l'accesso al faldone con password segreta"
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-300 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition border border-slate-700 whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Blocca</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="max-w-7xl w-full mx-auto px-2.5 sm:px-6 py-4 sm:py-6 flex-1 flex gap-6 overflow-x-clip">
        {/* Left Sidebar: Interactive Index / Table of Contents */}
        <aside
          className={`
            fixed inset-y-0 left-0 z-40 w-80 bg-white border-r border-slate-200 p-4 transform transition-transform duration-200 ease-in-out lg:sticky lg:top-20 lg:self-start lg:translate-x-0 lg:z-0 lg:w-80 lg:shrink-0 lg:rounded-2xl lg:border lg:shadow-xs lg:h-[calc(100vh-6rem)] lg:flex lg:flex-col
            ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
            print:hidden
          `}
        >
          {/* Mobile close header */}
          <div className="flex items-center justify-between mb-4 lg:hidden">
            <h2 className="text-sm font-serif font-bold text-slate-900">Indice del Vademecum</h2>
            <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-slate-500">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search box */}
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cerca foglio per numero o titolo..."
              aria-label="Cerca foglio per numero o titolo"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Cancella ricerca"
                title="Cancella ricerca"
                className="absolute right-2 top-2 p-0.5 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex gap-1 overflow-x-auto pb-2 mb-2 scrollbar-none text-[11px]">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition ${
                selectedCategory === 'all' ? 'bg-slate-900 text-amber-400' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tutti ({orderedSheets.length})
            </button>
            <button
              onClick={() => setSelectedCategory('finanza')}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition ${
                selectedCategory === 'finanza' ? 'bg-slate-900 text-amber-400' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Finanza & Mutui
            </button>
            <button
              onClick={() => setSelectedCategory('legale')}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition ${
                selectedCategory === 'legale' ? 'bg-slate-900 text-amber-400' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Atti & Notaio
            </button>
            <button
              onClick={() => setSelectedCategory('famiglia')}
              className={`px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition ${
                selectedCategory === 'famiglia' ? 'bg-slate-900 text-amber-400' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Famiglia
            </button>
          </div>

          {/* List of Sheets (Interactive Table of Contents) */}
          <div className="flex-1 overflow-y-auto [scrollbar-width:thin] space-y-1.5 pr-1">
            {filteredSheets.length === 0 ? (
              <div className="py-8 px-3 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 space-y-2">
                <p className="text-xs font-semibold text-slate-600">
                  Nessun foglio trovato
                </p>
                <p className="text-[11px] text-slate-400">
                  Prova con un altro numero o una parola del titolo.
                </p>
                {(searchQuery || selectedCategory !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="inline-flex items-center px-2.5 py-1 text-[11px] font-medium text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg transition cursor-pointer"
                  >
                    Mostra tutti i fogli
                  </button>
                )}
              </div>
            ) : (
              filteredSheets.map((sheet) => {
                const isSelected = sheet.id === activeSheet.id;
                return (
                  <button
                    key={sheet.id}
                    type="button"
                    onClick={() => handleSelectSheetWithScroll(sheet.id)}
                    className={`w-full text-left p-2.5 rounded-xl transition flex items-start gap-2.5 cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {sheet.number.replace('Foglio ', 'F')}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold truncate leading-snug">
                        {sheet.title}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] mt-0.5 opacity-80">
                        <span>{sheet.lastUpdated}</span>
                        {sheet.attachments.length > 0 && (
                          <span className="text-amber-400 flex items-center gap-0.5">
                            • {sheet.attachments.length} doc
                          </span>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <ChevronRight className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Sidebar Footer Notice */}
          <div className="pt-3 border-t border-slate-100 mt-2 text-[10px] text-slate-400">
            Regola: se cambi una cosa, ristampi solo quel foglio. Vale l'ultima data.
          </div>
        </aside>

        {/* Mobile backdrop */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          />
        )}

        {/* Right Area: Selected Sheet Content */}
        <main className="flex-1 min-w-0 flex flex-col gap-6">
          {/* Foglio 0: Indice ufficiale del Vademecum (0-21) */}
          {activeSheet.id === 'foglio-0' ? (
            <div className="space-y-6">
              <IndiceVademecum
                onSelectSheet={handleSelectSheetWithScroll}
                onDateChange={onF0DateChange}
              />

              {/* Sezione secondaria opzionale per allegati o note di Foglio 0 */}
              <div className="print:hidden">
                <details className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs transition">
                  <summary className="font-serif font-bold text-slate-800 text-xs sm:text-sm cursor-pointer flex items-center justify-between hover:text-amber-800">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Allegati e note di Foglio 0</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Clicca per espandere
                    </span>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <SheetDetail
                      sheet={activeSheet}
                      onEdit={onEditSheet}
                      onAddAttachment={onAddAttachment}
                      onRemoveAttachment={onRemoveAttachment}
                    />
                  </div>
                </details>
              </div>
            </div>
          ) : activeSheet.id === 'foglio-4' ? (
            <div className="space-y-6">
              <SchedaPAC 
                attachments={activeSheet.attachments}
                onAddAttachment={onAddAttachment}
                onRemoveAttachment={onRemoveAttachment}
              />

              {/* Sezione secondaria per consultare allegati o note descrittive addizionali */}
              <div className="print:hidden">
                <details className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs transition">
                  <summary className="font-serif font-bold text-slate-800 text-xs sm:text-sm cursor-pointer flex items-center justify-between hover:text-amber-800">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Note aggiuntive, allegati PDF e dettagli di Foglio 4</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Clicca per espandere
                    </span>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <SheetDetail
                      sheet={activeSheet}
                      onEdit={onEditSheet}
                      onAddAttachment={onAddAttachment}
                      onRemoveAttachment={onRemoveAttachment}
                    />
                  </div>
                </details>
              </div>
            </div>
          ) : activeSheet.id === 'foglio-15' ? (
            <div className="space-y-6">
              <ManifestoInnoAllaVita />

              {/* Sezione secondaria opzionale per allegare foto sorridente o bozze grafiche */}
              <div className="print:hidden">
                <details className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs transition">
                  <summary className="font-serif font-bold text-slate-800 text-xs sm:text-sm cursor-pointer flex items-center justify-between hover:text-amber-800">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Allegati (es. foto sorridente scelta) e note di Foglio 15</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Clicca per espandere
                    </span>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <SheetDetail
                      sheet={activeSheet}
                      onEdit={onEditSheet}
                      onAddAttachment={onAddAttachment}
                      onRemoveAttachment={onRemoveAttachment}
                    />
                  </div>
                </details>
              </div>
            </div>
          ) : activeSheet.id === 'foglio-16' ? (
            <div className="space-y-6">
              <GeneratoreQRAdesivi
                onTestInScanner={(token) => {
                  setScannerTestToken(token);
                  handleSelectSheetWithScroll('foglio-17');
                }}
              />

              {/* Sezione secondaria per note, rimandi e allegati di Foglio 16 */}
              <div className="print:hidden">
                <details className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs transition">
                  <summary className="font-serif font-bold text-slate-800 text-xs sm:text-sm cursor-pointer flex items-center justify-between hover:text-amber-800">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Allegati e note di Foglio 16</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Clicca per espandere
                    </span>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <SheetDetail
                      sheet={activeSheet}
                      onEdit={onEditSheet}
                      onAddAttachment={onAddAttachment}
                      onRemoveAttachment={onRemoveAttachment}
                    />
                  </div>
                </details>
              </div>
            </div>
          ) : activeSheet.id === 'foglio-17' ? (
            <div className="space-y-6">
              <ScannerQR initialToken={scannerTestToken} />

              {/* Sezione secondaria per note, rimandi e allegati di Foglio 17 */}
              <div className="print:hidden">
                <details className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs transition">
                  <summary className="font-serif font-bold text-slate-800 text-xs sm:text-sm cursor-pointer flex items-center justify-between hover:text-amber-800">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Allegati e note di Foglio 17</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Clicca per espandere
                    </span>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <SheetDetail
                      sheet={activeSheet}
                      onEdit={onEditSheet}
                      onAddAttachment={onAddAttachment}
                      onRemoveAttachment={onRemoveAttachment}
                    />
                  </div>
                </details>
              </div>
            </div>
          ) : activeSheet.id === 'foglio-18' ? (
            <div className="space-y-6">
              <ArchivioDocumenti onDocumentChange={onF18DocumentChange} />

              {/* Sezione secondaria per note, rimandi e allegati di Foglio 18 */}
              <div className="print:hidden">
                <details className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs transition">
                  <summary className="font-serif font-bold text-slate-800 text-xs sm:text-sm cursor-pointer flex items-center justify-between hover:text-amber-800">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Allegati e note di Foglio 18</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Clicca per espandere
                    </span>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <SheetDetail
                      sheet={activeSheet}
                      onEdit={onEditSheet}
                      onAddAttachment={onAddAttachment}
                      onRemoveAttachment={onRemoveAttachment}
                    />
                  </div>
                </details>
              </div>
            </div>
          ) : activeSheet.id === 'foglio-19' ? (
            <div className="space-y-6">
              <SOSEmergenza />

              {/* Sezione secondaria per note, rimandi e allegati di Foglio 19 */}
              <div className="print:hidden">
                <details className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs transition">
                  <summary className="font-serif font-bold text-slate-800 text-xs sm:text-sm cursor-pointer flex items-center justify-between hover:text-amber-800">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Allegati e note di Foglio 19</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Clicca per espandere
                    </span>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <SheetDetail
                      sheet={activeSheet}
                      onEdit={onEditSheet}
                      onAddAttachment={onAddAttachment}
                      onRemoveAttachment={onRemoveAttachment}
                    />
                  </div>
                </details>
              </div>
            </div>
          ) : activeSheet.id === 'foglio-20' ? (
            <EtichetteDorsetti />
          ) : activeSheet.id === 'foglio-21' ? (
            <div className="space-y-6">
              <AccessiContatti onDateChange={onF21DateChange} />

              {/* Sezione secondaria per note e allegati opzionali di Foglio 21 */}
              <div className="print:hidden">
                <details className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs transition">
                  <summary className="font-serif font-bold text-slate-800 text-xs sm:text-sm cursor-pointer flex items-center justify-between hover:text-amber-800">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-600" />
                      <span>Allegati e note di Foglio 21</span>
                    </span>
                    <span className="text-[11px] font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                      Clicca per espandere
                    </span>
                  </summary>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <SheetDetail
                      sheet={activeSheet}
                      onEdit={onEditSheet}
                      onAddAttachment={onAddAttachment}
                      onRemoveAttachment={onRemoveAttachment}
                    />
                  </div>
                </details>
              </div>
            </div>
          ) : (
            <SheetDetail
              sheet={activeSheet}
              onEdit={onEditSheet}
              onAddAttachment={onAddAttachment}
              onRemoveAttachment={onRemoveAttachment}
            />
          )}

          {/* Interactive Foglio 8 Dynamic Table if Foglio 8 is Active */}
          {activeSheet.id === 'foglio-8' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm print:border-none print:shadow-none">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-base font-serif font-bold text-slate-900">
                    Registro Dinamico delle Modifiche al Vademecum
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tutte le variazioni registrate vengono memorizzate qui per mantenere la validità legale e familiare.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddLogModal(true)}
                  id="addModificationRowBtn"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Aggiungi Riga Modifica</span>
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="min-w-full text-xs divide-y divide-slate-200">
                  <thead className="bg-slate-50 font-bold text-slate-800">
                    <tr>
                      <th className="px-3 py-2 text-left">Data</th>
                      <th className="px-3 py-2 text-left">Foglio Sostituito</th>
                      <th className="px-3 py-2 text-left">Versione Vecchia</th>
                      <th className="px-3 py-2 text-left">Versione Nuova</th>
                      <th className="px-3 py-2 text-left">Motivo della Modifica</th>
                      <th className="px-3 py-2 text-left">Firma / Convalida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {modificationLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-amber-50/30">
                        <td className="px-3 py-2 font-mono font-semibold text-slate-900 whitespace-nowrap">
                          {log.date}
                        </td>
                        <td className="px-3 py-2 font-bold text-amber-900 whitespace-nowrap">
                          {log.sheetNumber}
                        </td>
                        <td className="px-3 py-2 text-slate-500 line-through">
                          {log.oldVersion}
                        </td>
                        <td className="px-3 py-2 font-semibold text-emerald-800">
                          {log.newVersion}
                        </td>
                        <td className="px-3 py-2 text-slate-700">
                          {log.reason}
                        </td>
                        <td className="px-3 py-2 text-slate-600 italic">
                          {log.signature}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Navigation Controls: Previous / Next Sheet */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 bg-white rounded-xl border border-slate-200 text-xs font-medium text-slate-700 print:hidden shadow-xs">
            <button
              disabled={activeIndex === 0}
              onClick={() => handleSelectSheetWithScroll(orderedSheets[activeIndex - 1].id)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition text-slate-800 cursor-pointer"
            >
              <span>← <span className="hidden sm:inline">Foglio </span>Prec.</span>
            </button>

            <span className="text-slate-500 font-mono text-[10.5px] sm:text-[11px]">
              {activeIndex + 1} / {orderedSheets.length}
            </span>

            <button
              disabled={activeIndex === orderedSheets.length - 1}
              onClick={() => handleSelectSheetWithScroll(orderedSheets[activeIndex + 1].id)}
              className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition text-slate-900 font-bold cursor-pointer"
            >
              <span><span className="hidden sm:inline">Foglio </span>Succ. →</span>
            </button>
          </div>
        </main>
      </div>

      {/* Modal to manually add a row in Foglio 8 */}
      {showAddLogModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-sm font-serif font-bold text-slate-900">
                Registra Nuova Modifica su Foglio 8
              </h3>
              <button onClick={() => setShowAddLogModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualAddLog} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Foglio modificato:</label>
                <select
                  value={newLogSheet}
                  onChange={(e) => setNewLogSheet(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                >
                  {orderedSheets.map(s => (
                    <option key={s.id} value={s.number}>
                      {s.number} - {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Versione precedente:</label>
                <input
                  type="text"
                  value={newLogOld}
                  onChange={(e) => setNewLogOld(e.target.value)}
                  placeholder="es. PAC Famiglia 600€"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Nuova versione:</label>
                <input
                  type="text"
                  value={newLogNew}
                  onChange={(e) => setNewLogNew(e.target.value)}
                  placeholder="es. PAC Famiglia 612€"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Motivazione:</label>
                <input
                  type="text"
                  required
                  value={newLogReason}
                  onChange={(e) => setNewLogReason(e.target.value)}
                  placeholder="es. Aumento annuale programmato / rinegoziazione mutuo"
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Firma / Convalida:</label>
                <input
                  type="text"
                  value={newLogSignature}
                  onChange={(e) => setNewLogSignature(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddLogModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg"
                >
                  Registra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
