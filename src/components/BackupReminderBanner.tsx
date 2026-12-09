import React, { useState, useEffect } from 'react';
import { BellRing, ArchiveRestore, X } from 'lucide-react';

export interface BackupReminderBannerProps {
  /** Giorni trascorsi dall'ultimo backup (null se non è mai stato eseguito) */
  daysSinceLastBackup: number | null;
  /** Numero di nuovi documenti caricati dopo l'ultimo backup */
  pendingDocsCount: number;
  /** Numero totale di documenti presenti nell'archivio IndexedDB */
  totalDocsCount: number;
  /** Stato di caricamento per disabilitare il pulsante durante operazioni in corso */
  isLoading?: boolean;
  /** Callback per avviare immediatamente l'esportazione (automatica o manuale) */
  onExportNow: () => void;
}

/**
 * Banner non invasivo (chiudibile) mostrato in cima al Foglio 18 quando:
 * 1) Sono trascorsi più di 7 giorni dall'ultimo backup, oppure
 * 2) Sono stati caricati almeno 3 nuovi documenti dall'ultimo backup.
 */
export const BackupReminderBanner: React.FC<BackupReminderBannerProps> = ({
  daysSinceLastBackup,
  pendingDocsCount,
  totalDocsCount,
  isLoading = false,
  onExportNow
}) => {
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  // Se l'utente carica ulteriori documenti dopo aver chiuso il banner, riapre il promemoria alla soglia >= 3
  useEffect(() => {
    if (pendingDocsCount >= 3) {
      setIsDismissed(false);
    }
  }, [pendingDocsCount]);

  const isOverdueByDays = daysSinceLastBackup !== null && daysSinceLastBackup > 7;
  const isOverdueByCount = pendingDocsCount >= 3;
  const shouldShow = totalDocsCount > 0 && !isDismissed && (isOverdueByDays || isOverdueByCount);

  if (!shouldShow) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Promemoria Backup Documenti"
      className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
          <BellRing className="w-4 h-4" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <p className="text-xs sm:text-[13px] font-semibold text-amber-950 leading-relaxed">
            È passato del tempo dall’ultimo backup. Per proteggere i tuoi documenti, esporta ora un file di backup.
          </p>
          <p className="text-[11px] text-amber-800">
            {isOverdueByDays && `Ultimo backup eseguito ${daysSinceLastBackup} giorni fa. `}
            {isOverdueByCount && `${pendingDocsCount} nuovi documenti non ancora inclusi in un backup.`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        <button
          type="button"
          disabled={isLoading}
          onClick={onExportNow}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold rounded-lg transition cursor-pointer whitespace-nowrap"
        >
          <ArchiveRestore className="w-3.5 h-3.5 text-amber-400" />
          <span>Esporta Backup Ora</span>
        </button>

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          aria-label="Chiudi promemoria backup"
          title="Chiudi promemoria"
          className="p-1.5 text-amber-800 hover:text-amber-950 hover:bg-amber-200/60 rounded-lg transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default BackupReminderBanner;
