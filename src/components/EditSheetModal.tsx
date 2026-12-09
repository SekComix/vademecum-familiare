import React, { useState } from 'react';
import { VademecumSheet, ModificationLog } from '../types';
import { Save, X, AlertCircle, Smile } from 'lucide-react';
import { FAMILY_WITTY_QUOTES } from '../data/quotes';

interface EditSheetModalProps {
  sheet: VademecumSheet;
  onClose: () => void;
  onSave: (updatedSheet: VademecumSheet, newLog?: ModificationLog) => void;
}

export const EditSheetModal: React.FC<EditSheetModalProps> = ({
  sheet,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState(sheet.title);
  const [subtitle, setSubtitle] = useState(sheet.subtitle || '');
  const [lastUpdated, setLastUpdated] = useState(sheet.lastUpdated);
  const [warningNote, setWarningNote] = useState(sheet.warningNote || '');
  const [wittyQuote, setWittyQuote] = useState(sheet.wittyQuote || '');
  const [contentMarkdown, setContentMarkdown] = useState(sheet.contentMarkdown);

  // Foglio 8 Log Tracker Fields
  const [registerInFoglio8, setRegisterInFoglio8] = useState(true);
  const [oldVersionSummary, setOldVersionSummary] = useState(sheet.summary || 'Versione precedente');
  const [newVersionSummary, setNewVersionSummary] = useState('');
  const [reason, setReason] = useState('');
  const [signature, setSignature] = useState('Aggiornato nel Vademecum');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedSheet: VademecumSheet = {
      ...sheet,
      title,
      subtitle,
      lastUpdated,
      warningNote,
      wittyQuote,
      contentMarkdown,
      summary: newVersionSummary || sheet.summary,
    };

    let newLog: ModificationLog | undefined = undefined;
    if (registerInFoglio8 && reason.trim()) {
      newLog = {
        id: `log-${Date.now()}`,
        date: new Date().toLocaleDateString('it-IT'),
        sheetNumber: sheet.number,
        oldVersion: oldVersionSummary.trim(),
        newVersion: newVersionSummary.trim() || 'Contenuto aggiornato',
        reason: reason.trim(),
        signature: signature.trim() || 'Firma titolare',
      };
    }

    onSave(updatedSheet, newLog);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl max-h-[90vh] rounded-2xl flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="font-mono text-xs font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
              {sheet.number}
            </span>
            <h2 className="text-lg font-serif font-bold text-slate-900 mt-1">
              Modifica Contenuto & Data Foglio
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Titolo del Foglio:
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Data Aggiornamento (In alto a destra):
              </label>
              <input
                type="text"
                value={lastUpdated}
                onChange={(e) => setLastUpdated(e.target.value)}
                placeholder="es. Settembre 2026 oppure 15/01/2027"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Sottotitolo / Scopo del foglio:
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Avvertenza Tassativa (Box evidenziato):
            </label>
            <input
              type="text"
              value={warningNote}
              onChange={(e) => setWarningNote(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <Smile className="w-3.5 h-3.5 text-amber-700" />
                <span>Frase Spiritosa / Rassicurante per Sdrammatizzare:</span>
              </label>
              <span className="text-[11px] text-slate-500 italic">
                (Un sorriso per la famiglia)
              </span>
            </div>
            <input
              type="text"
              value={wittyQuote}
              onChange={(e) => setWittyQuote(e.target.value)}
              placeholder="es. Spoiler finale: alla fine non ci sono più..."
              className="w-full bg-white border border-amber-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-amber-500"
            />
            {/* Quick Suggestions */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[10px] text-slate-500 font-semibold self-center">Suggerimenti:</span>
              {FAMILY_WITTY_QUOTES.slice(0, 6).map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setWittyQuote(q.text)}
                  className="text-[10px] px-2 py-0.5 bg-white hover:bg-amber-100 text-slate-700 hover:text-amber-900 border border-slate-200 rounded-md transition truncate max-w-[200px]"
                  title={q.text}
                >
                  {q.text}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Testo Completo del Foglio (Markdown / Istruzioni):
            </label>
            <textarea
              rows={10}
              value={contentMarkdown}
              onChange={(e) => setContentMarkdown(e.target.value)}
              className="w-full font-mono text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-lg p-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Foglio 8 Auto Registration Box */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs space-y-3">
            <div className="flex items-center gap-2">
              <input
                id="foglio8Check"
                type="checkbox"
                checked={registerInFoglio8}
                onChange={(e) => setRegisterInFoglio8(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded border-slate-300 focus:ring-amber-500"
              />
              <label htmlFor="foglio8Check" className="font-bold text-amber-950 cursor-pointer">
                Registra automaticamente questa modifica nel Foglio 8 (Tracciamento Modifiche)
              </label>
            </div>

            {registerInFoglio8 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <span className="text-slate-600 block mb-0.5">Versione precedente:</span>
                  <input
                    type="text"
                    value={oldVersionSummary}
                    onChange={(e) => setOldVersionSummary(e.target.value)}
                    placeholder="es. PAC Famiglia 600€"
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <span className="text-slate-600 block mb-0.5">Nuova versione:</span>
                  <input
                    type="text"
                    value={newVersionSummary}
                    onChange={(e) => setNewVersionSummary(e.target.value)}
                    placeholder="es. PAC Famiglia 612€"
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-600 block mb-0.5">Motivazione della modifica:</span>
                  <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="es. Aumento annuale programmato +2% / Variazione tassi conto deposito"
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              Annulla
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm transition"
            >
              <Save className="w-4 h-4" />
              <span>Salva Modifiche</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
