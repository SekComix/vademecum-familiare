import React from 'react';
import { VademecumSheet } from '../types';
import { Printer, CheckCircle2, X, FileText, Shield } from 'lucide-react';

interface PostEditPrintPromptModalProps {
  sheet: VademecumSheet;
  onClose: () => void;
  onGoToCover: () => void;
  appUrl?: string;
}

export const PostEditPrintPromptModal: React.FC<PostEditPrintPromptModalProps> = ({
  sheet,
  onClose,
  onGoToCover,
  appUrl,
}) => {
  const currentUrl = appUrl || (typeof window !== 'undefined' ? window.location.origin : '');

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white max-w-xl w-full rounded-2xl p-6 sm:p-7 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold text-slate-900 leading-snug">
                Modifica Registrata con Successo!
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Regola aurea: allinea subito il faldone cartaceo con la data più recente.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed">
          <strong className="block font-bold text-amber-900 mb-0.5">
            Come prescritto dal Vademecum (Foglio 0 & Foglio 8):
          </strong>
          Hai aggiornato il <strong className="text-slate-900">{sheet.number}</strong> ({sheet.title}) con data <strong className="text-slate-900">{sheet.lastUpdated}</strong>.
          <br />
          Per mantenere il raccoglitore fisico impeccabile, ora dovresti stampare **sia il foglio modificato sia la copertina del faldone** aggiornata con la nuova data.
        </div>

        <div className="space-y-3">
          {/* Card 1: Stampa Foglio Singolo */}
          <div className="p-3 sm:p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-slate-700 shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">
                  1. Stampa il {sheet.number} Modificato
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Data in alto a destra: {sheet.lastUpdated}
                </div>
              </div>
            </div>

            <a
              href={`${currentUrl}/?sheetId=${sheet.id}&autoprint=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition w-full sm:w-auto"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>Stampa Foglio</span>
            </a>
          </div>

          {/* Card 2: Stampa Nuova Copertina A4 */}
          <div className="p-3 sm:p-4 bg-amber-50/70 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white border border-amber-300 flex items-center justify-center text-amber-700 shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">
                  2. Stampa la Nuova Copertina A4 Faldone
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  Data aggiornata automaticamente a {sheet.lastUpdated}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => {
                  onClose();
                  onGoToCover();
                }}
                className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-bold shadow-xs transition w-full sm:w-auto"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Apri Copertina A4</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition"
          >
            Continua a lavorare nel Libro
          </button>
        </div>
      </div>
    </div>
  );
};
