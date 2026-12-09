import React, { useRef, useState } from 'react';
import { 
  VademecumSheet, 
  SheetAttachment 
} from '../types';
import { 
  Printer, 
  Edit3, 
  Paperclip, 
  Upload, 
  FileText, 
  Trash2, 
  Eye, 
  Download, 
  AlertTriangle, 
  Calendar,
  CheckCircle2,
  Lock,
  ExternalLink,
  Loader2,
  Smile
} from 'lucide-react';
import jsPDF from 'jspdf';
import { toJpeg } from 'html-to-image';

interface SheetDetailProps {
  sheet: VademecumSheet;
  onEdit: (sheet: VademecumSheet) => void;
  onAddAttachment: (sheetId: string, attachment: SheetAttachment) => void;
  onRemoveAttachment: (sheetId: string, attachmentId: string) => void;
}

export const SheetDetail: React.FC<SheetDetailProps> = ({
  sheet,
  onEdit,
  onAddAttachment,
  onRemoveAttachment,
}) => {
  const sheetContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedPreviewPdf, setSelectedPreviewPdf] = useState<SheetAttachment | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handlePrintSingleSheet = () => {
    try {
      window.print();
    } catch (e) {
      window.open(`${currentUrl}/?sheetId=${sheet.id}&autoprint=1`, '_blank');
    }
  };

  const handleDownloadSheetPdf = async () => {
    if (!sheetContainerRef.current) return;
    try {
      setIsGeneratingPdf(true);
      const element = sheetContainerRef.current;
      const imgData = await toJpeg(element, {
        quality: 0.95,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
        fontEmbedCSS: '',
      });
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgProps = pdf.getImageProperties(imgData);
      const pdfImageHeight = (imgProps.height * pdfWidth) / imgProps.width;

      if (pdfImageHeight <= pdfHeight) {
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfImageHeight);
      } else {
        let heightLeft = pdfImageHeight;
        let position = 0;
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfImageHeight);
        heightLeft -= pdfHeight;
        while (heightLeft > 0) {
          position -= pdfHeight;
          pdf.addPage();
          pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfImageHeight);
          heightLeft -= pdfHeight;
        }
      }
      
      const fileName = `${sheet.number.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`;
      const blob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(blob);

      try {
        pdf.save(fileName);
      } catch (saveErr) {
        console.warn('Direct save blocked, opening blob in new tab:', saveErr);
        window.open(blobUrl, '_blank');
      }
    } catch (err) {
      console.error('Errore generazione PDF foglio:', err);
      // Fallback: open printable sheet in clean standalone tab
      window.open(`${currentUrl}/?sheetId=${sheet.id}&autoprint=1`, '_blank');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const newAttachment: SheetAttachment = {
        id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: file.name,
        size: file.size,
        type: file.type || 'application/pdf',
        dataUrl,
        uploadedAt: new Date().toLocaleDateString('it-IT')
      };
      onAddAttachment(sheet.id, newAttachment);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      ref={sheetContainerRef}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden print:border-none print:shadow-none print:p-0"
    >
      {/* Top Sheet Header */}
      <div className="p-4 sm:p-8 border-b border-slate-100 bg-slate-50/50 print:bg-white print:p-0 print:border-b-2 print:border-slate-900 print:mb-6">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-mono text-xs font-bold uppercase tracking-wider bg-slate-900 text-amber-400 px-2.5 py-1 rounded-md print:border print:border-slate-900 print:text-black print:bg-transparent">
                {sheet.number}
              </span>
              {sheet.badge && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-200 print:hidden">
                  {sheet.badge}
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-3xl font-serif font-bold text-slate-900 tracking-tight leading-tight">
              {sheet.title}
            </h1>
            {sheet.subtitle && (
              <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                {sheet.subtitle}
              </p>
            )}
          </div>

          {/* Golden Rule #2: In alto a destra di ogni foglio metti la data di aggiornamento */}
          <div className="flex flex-col items-start md:items-end shrink-0 w-full md:w-auto pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Ultimo Aggiornamento:</span>
            </div>
            <div className="text-sm sm:text-base font-serif font-bold text-slate-900">
              {sheet.lastUpdated}
            </div>
            <div className="text-[10px] text-amber-800 italic mt-0.5">
              Vale sempre l'ultima data
            </div>

            {/* Print & Edit Controls (hidden on print) */}
            <div className="flex flex-wrap items-center gap-2 mt-3 sm:mt-4 print:hidden w-full md:w-auto">
              <button
                onClick={() => onEdit(sheet)}
                id="editSheetContentBtn"
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg shadow-xs transition"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                <span>Modifica</span>
              </button>

              <button
                onClick={handleDownloadSheetPdf}
                disabled={isGeneratingPdf}
                id="downloadSingleSheetPdfBtn"
                title="Scarica direttamente il file PDF di questo foglio per stamparlo o archiviarlo"
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg shadow-xs transition disabled:opacity-50"
              >
                {isGeneratingPdf ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5 text-amber-800" />
                )}
                <span><span className="sm:hidden">PDF </span><span className="hidden sm:inline">Scarica PDF </span>Foglio</span>
              </button>

              <a
                href={`${currentUrl}/?sheetId=${sheet.id}&autoprint=1`}
                target="_blank"
                rel="noopener noreferrer"
                title="Apre questo foglio in una scheda separata con anteprima di stampa nativa del browser"
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs transition"
              >
                <Printer className="w-3.5 h-3.5 text-amber-400" />
                <span>Stampa<span className="hidden sm:inline"> in Nuova Scheda</span></span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        {/* Witty Quote for Sdrammatizzare / Sorriso della Famiglia */}
        {sheet.wittyQuote && (
          <div className="bg-gradient-to-r from-amber-50/90 via-orange-50/70 to-amber-50/90 border border-amber-300/80 rounded-xl p-3.5 flex items-start gap-3 shadow-xs">
            <div className="w-8 h-8 rounded-full bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0 text-amber-800 mt-0.5">
              <Smile className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="text-[10px] uppercase font-bold text-amber-900 tracking-wider flex items-center gap-1.5 mb-0.5">
                <span>Parola del Capofamiglia • Un sorriso per sdrammatizzare</span>
              </div>
              <p className="font-serif italic text-slate-900 text-xs sm:text-sm leading-snug">
                «{sheet.wittyQuote}»
              </p>
            </div>
          </div>
        )}

        {/* Warning Note Box if exists */}
        {sheet.warningNote && (
          <div className="bg-amber-50 border-l-4 border-amber-600 p-4 rounded-r-xl text-xs sm:text-sm text-amber-950 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold block mb-0.5 text-amber-900 uppercase tracking-wide text-xs">
                Avvertenza Tassativa:
              </strong>
              <span>{sheet.warningNote}</span>
            </div>
          </div>
        )}

        {/* Key Instructions Highlights if present */}
        {sheet.keyInstructions && sheet.keyInstructions.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Sintesi dei Punti Operativi Chiave:</span>
            </h3>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
              {sheet.keyInstructions.map((instruction, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-700 font-bold shrink-0">•</span>
                  <span>{instruction}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Sheet Content Body (Formatted Markdown / Text) */}
        <div className="prose max-w-none text-slate-800 text-sm sm:text-base leading-relaxed">
          {sheet.contentMarkdown.split('\n\n').map((paragraph, pIdx) => {
            // Heading level 3
            if (paragraph.startsWith('### ')) {
              return (
                <h3 key={pIdx} className="text-lg font-serif font-bold text-slate-950 mt-6 mb-2 border-b border-slate-200 pb-1">
                  {paragraph.replace('### ', '')}
                </h3>
              );
            }
            // Horizontal line
            if (paragraph === '---') {
              return <hr key={pIdx} className="my-5 border-slate-200" />;
            }
            // Quote block
            if (paragraph.startsWith('> ')) {
              return (
                <blockquote key={pIdx} className="border-l-4 border-slate-400 bg-slate-50 p-3 rounded-r-lg text-xs sm:text-sm text-slate-700 my-3 italic">
                  {paragraph.replace('> ', '')}
                </blockquote>
              );
            }
            // Code / text verbatim block
            if (paragraph.startsWith('```') || paragraph.includes('```')) {
              const cleaned = paragraph.replace(/```[a-z]*/g, '').replace(/```/g, '').trim();
              return (
                <pre key={pIdx} className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs sm:text-sm font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed border border-slate-800 shadow-inner">
                  {cleaned}
                </pre>
              );
            }
            // Markdown table rendering
            if (paragraph.includes('|') && paragraph.includes('\n|')) {
              const rows = paragraph.trim().split('\n').filter(r => r.trim().startsWith('|'));
              if (rows.length >= 2) {
                const headerCols = rows[0].split('|').map(c => c.trim()).filter(Boolean);
                const bodyRows = rows.slice(2); // Skip separator row
                return (
                  <div key={pIdx} className="overflow-x-auto my-4 rounded-lg border border-slate-200">
                    <table className="min-w-full text-xs sm:text-sm divide-y divide-slate-200">
                      <thead className="bg-slate-100 text-slate-900 font-bold">
                        <tr>
                          {headerCols.map((col, cIdx) => (
                            <th key={cIdx} className="px-3 py-2 text-left">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {bodyRows.map((row, rIdx) => {
                          const cols = row.split('|').map(c => c.trim()).filter(Boolean);
                          return (
                            <tr key={rIdx} className="hover:bg-slate-50">
                              {cols.map((col, colIdx) => (
                                <td key={colIdx} className="px-3 py-2 text-slate-700 font-mono text-xs">
                                  {col}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              }
            }
            // Regular bullet list
            if (paragraph.startsWith('* ') || paragraph.startsWith('• ') || paragraph.startsWith('1. ')) {
              const lines = paragraph.split('\n');
              return (
                <ul key={pIdx} className="space-y-1.5 my-3 pl-4 list-disc marker:text-amber-700 text-xs sm:text-sm">
                  {lines.map((line, lIdx) => {
                    const cleanLine = line.replace(/^[\*\•]\s+/, '').replace(/^\d+\.\s+/, '');
                    return (
                      <li key={lIdx} className="text-slate-700">
                        {cleanLine}
                      </li>
                    );
                  })}
                </ul>
              );
            }
            // Normal paragraph
            return (
              <p key={pIdx} className="text-slate-700 text-xs sm:text-sm leading-relaxed my-2">
                {paragraph}
              </p>
            );
          })}
        </div>

        {/* 4. PDF DIGITAL ATTACHMENTS SECTION (USER REQUIREMENT) */}
        <div className="mt-8 pt-6 border-t border-slate-200 print:hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Paperclip className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Documenti Fisici Digitalizzati (PDF / Scansioni)
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              {sheet.attachments.length} allegati
            </span>
          </div>

          <p className="text-xs text-slate-500 mb-4">
            Carica qui le scansioni PDF dei documenti cartacei custoditi nel faldone fisico corrispondente a questo foglio (es. contratti, polizze, visure, atti notarili).
          </p>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-5 text-center transition cursor-pointer ${
              dragOver ? 'border-amber-500 bg-amber-50/50' : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,image/*"
              className="hidden"
            />
            <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
            <div className="text-xs font-semibold text-slate-700">
              Trascina qui il file PDF oppure <span className="text-amber-700 underline">clicca per sfogliare</span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              Supporta file PDF, immagini scansioni atti (JPG, PNG)
            </div>
          </div>

          {/* List of Attachments */}
          {sheet.attachments.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {sheet.attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition"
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
                        Caricato: {att.uploadedAt} • {(att.size / 1024).toFixed(0)} KB
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setSelectedPreviewPdf(att)}
                      title="Visualizza anteprima"
                      className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={att.dataUrl}
                      download={att.name}
                      title="Scarica documento"
                      className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => onRemoveAttachment(sheet.id, att.id)}
                      title="Rimuovi allegato"
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Preview Modal for Attachments */}
      {selectedPreviewPdf && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl h-[85vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-rose-600" />
                <span className="font-semibold text-sm text-slate-900 truncate">
                  {selectedPreviewPdf.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={selectedPreviewPdf.dataUrl}
                  download={selectedPreviewPdf.name}
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Scarica</span>
                </a>
                <button
                  onClick={() => setSelectedPreviewPdf(null)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg"
                >
                  Chiudi
                </button>
              </div>
            </div>
            <div className="flex-1 p-2 bg-slate-100 overflow-hidden">
              {selectedPreviewPdf.type.startsWith('image/') ? (
                <div className="w-full h-full flex items-center justify-center overflow-auto p-4">
                  <img
                    src={selectedPreviewPdf.dataUrl}
                    alt={selectedPreviewPdf.name}
                    className="max-w-full max-h-full object-contain rounded shadow"
                  />
                </div>
              ) : (
                <iframe
                  src={selectedPreviewPdf.dataUrl}
                  title={selectedPreviewPdf.name}
                  className="w-full h-full border-none rounded bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
