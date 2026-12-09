import React from 'react';
import {
  ShieldCheck,
  FolderSync,
  KeyRound,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Info
} from 'lucide-react';

/**
 * Estensioni TypeScript per la File System Access API (`window.showSaveFilePicker` e permessi su Handle).
 */
export type HandlePermissionState = 'granted' | 'denied' | 'prompt';

export interface FileSystemHandlePermissionDescriptor {
  mode?: 'read' | 'readwrite';
}

export interface FileSystemFileHandleWithPermissions extends FileSystemFileHandle {
  queryPermission?: (descriptor?: FileSystemHandlePermissionDescriptor) => Promise<HandlePermissionState>;
  requestPermission?: (descriptor?: FileSystemHandlePermissionDescriptor) => Promise<HandlePermissionState>;
}

interface SaveFilePickerAcceptType {
  description?: string;
  accept: Record<string, string[]>;
}

interface ShowSaveFilePickerOptions {
  suggestedName?: string;
  types?: SaveFilePickerAcceptType[];
}

interface WindowWithFileSystemAccess extends Window {
  showSaveFilePicker?: (options?: ShowSaveFilePickerOptions) => Promise<FileSystemFileHandleWithPermissions>;
}

/**
 * Verifica se il browser corrente supporta la File System Access API in contesto sicuro (HTTPS / localhost).
 * Nota di fallback: Firefox, Safari e contesti HTTP non sicuri restituiscono `false` e attivano
 * automaticamente il flusso di esportazione manuale JSON senza errori bloccanti.
 */
export function isFileSystemAccessSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as WindowWithFileSystemAccess;
  return Boolean(window.isSecureContext && typeof win.showSaveFilePicker === 'function');
}

/**
 * Apre il selettore nativo del sistema operativo (`window.showSaveFilePicker`) per scegliere
 * la destinazione del file JSON di backup (es. cartella su disco o chiavetta USB).
 */
export async function pickBackupFileHandle(
  suggestedName = 'backup_documenti_vademecum.json'
): Promise<FileSystemFileHandleWithPermissions> {
  const win = window as WindowWithFileSystemAccess;
  if (!win.showSaveFilePicker) {
    throw new Error('File System Access API non supportata da questo browser.');
  }

  return await win.showSaveFilePicker({
    suggestedName,
    types: [
      {
        description: 'Backup JSON',
        accept: { 'application/json': ['.json'] }
      }
    ]
  });
}

/**
 * Controlla lo stato attuale dei permessi di scrittura sul FileSystemFileHandle salvato in IndexedDB.
 */
export async function queryHandleWritePermission(
  handle: FileSystemFileHandleWithPermissions
): Promise<HandlePermissionState> {
  if (typeof handle.queryPermission !== 'function') {
    return 'granted';
  }
  return await handle.queryPermission({ mode: 'readwrite' });
}

/**
 * Richiede all'utente il rinnovo del permesso di lettura/scrittura sull'handle (es. dopo riavvio browser).
 */
export async function requestHandleWritePermission(
  handle: FileSystemFileHandleWithPermissions
): Promise<HandlePermissionState> {
  if (typeof handle.requestPermission !== 'function') {
    return 'granted';
  }
  return await handle.requestPermission({ mode: 'readwrite' });
}

/**
 * Sovrascrive automaticamente il file collegato tramite FileSystemFileHandle:
 * 1. Apre uno stream scrivibile con `handle.createWritable()`.
 * 2. Scrive il contenuto JSON aggiornato con `writable.write(content)`.
 * 3. Chiude e consolida il file su disco con `writable.close()`.
 */
export async function writeBackupContentToHandle(
  handle: FileSystemFileHandleWithPermissions,
  jsonContent: string
): Promise<void> {
  const writable = await handle.createWritable();
  await writable.write(jsonContent);
  await writable.close();
}

export interface CassaforteBackupProps {
  /** Indica se il browser supporta window.showSaveFilePicker in contesto sicuro */
  isApiSupported: boolean;
  /** Indica se il contesto runtime (es. iframe cross-origin) ha bloccato il file picker */
  pickerRestrictedInContext?: boolean;
  /** Handle salvato in IndexedDB (object store 'handles', chiave 'backupFile') */
  backupHandle: FileSystemFileHandleWithPermissions | null;
  /** Stato permesso scrittura sull'handle corrente */
  permissionState: HandlePermissionState | 'unknown';
  /** Stato di caricamento / scrittura */
  isBusy: boolean;
  /** Numero totale di documenti archiviati */
  totalDocsCount: number;
  /** Eventuale messaggio di conferma operazione */
  statusMessage?: string | null;
  /** Eventuale errore leggibile */
  errorMessage?: string | null;
  /** Callback per configurare la destinazione con window.showSaveFilePicker() */
  onConfigureAutoBackup: () => void;
  /** Callback per richiedere il permesso readwrite dopo un riavvio del browser */
  onRenewPermission: () => void;
  /** Callback per rimuovere l'handle salvato in IndexedDB */
  onDisconnectAutoBackup: () => void;
}

/**
 * Cassaforte di Backup Automatica (Parte C):
 *
 * Scelta architetturale: integrata direttamente nel Foglio 18 (ArchivioDocumenti.tsx)
 * come sezione dedicata anziché su un Foglio 21 separato, così che l'utente trovi nello stesso
 * posto documenti, stato del Persistent Storage, promemoria Smart Reminder e destinazione automatica
 * su file/USB, riducendo i passaggi operativi e l'attrito durante i backup ricorrenti.
 *
 * Come funziona:
 * - Dove viene salvato l'handle: nell'object store `handles` di IndexedDB (`VademecumDocumentiDB`),
 *   sotto la chiave fissa `'backupFile'`.
 * - Come funziona la sovrascrittura automatica: ad ogni export (manuale o da Smart Reminder),
 *   se l'handle ha permesso `'granted'`, il file viene sovrascritto via `createWritable()` + `write()`
 *   senza chiedere nuovamente il percorso all'utente.
 * - Fallback per browser non supportati: su Firefox, Safari, contesti HTTP o iframe restrittivi
 *   mostra un avviso informativo e mantiene pienamente attivo il download JSON manuale.
 */
export const CassaforteBackup: React.FC<CassaforteBackupProps> = ({
  isApiSupported,
  pickerRestrictedInContext = false,
  backupHandle,
  permissionState,
  isBusy,
  totalDocsCount,
  statusMessage,
  errorMessage,
  onConfigureAutoBackup,
  onRenewPermission,
  onDisconnectAutoBackup
}) => {
  const isSecureContext = typeof window === 'undefined' ? true : Boolean(window.isSecureContext);
  const showUnsupportedNotice = !isApiSupported || pickerRestrictedInContext;
  const needsPermissionRenewal =
    Boolean(backupHandle) && (permissionState === 'prompt' || permissionState === 'denied');

  const unsupportedMessage = !isSecureContext
    ? "Per usare il backup automatico, l'app deve essere aperta in un contesto sicuro (HTTPS o localhost). Puoi comunque esportare manualmente il backup JSON."
    : pickerRestrictedInContext
    ? "Il contesto corrente limita l'accesso diretto ai file locali. Questa funzione è disponibile aprendo direttamente l'app su Chrome, Edge e Opera. Puoi comunque esportare manualmente il backup JSON."
    : 'Il tuo browser non supporta il backup automatico su file. Questa funzione è disponibile solo su Chrome, Edge e Opera. Puoi comunque esportare manualmente il backup JSON.';

  return (
    <section className="bg-slate-50 border border-slate-300 rounded-xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h3 className="text-sm font-serif font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Cassaforte di Backup Automatica su File / Chiavetta USB</span>
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Collega una volta un file <code className="text-[11px] bg-white px-1 py-0.5 rounded border border-slate-200">.json</code> su disco o chiavetta USB: ai backup successivi verrà aggiornato automaticamente nello stesso percorso.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!showUnsupportedNotice && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onConfigureAutoBackup}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 text-xs font-bold border border-slate-300 rounded-xl shadow-2xs transition cursor-pointer whitespace-nowrap"
            >
              <FolderSync className="w-3.5 h-3.5 text-amber-700" />
              <span>
                {backupHandle ? 'Cambia File Automatico' : 'Configura Backup Automatico'}
              </span>
            </button>
          )}

          {needsPermissionRenewal && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onRenewPermission}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-xs font-bold rounded-xl shadow-2xs transition cursor-pointer whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Rinnova permesso</span>
            </button>
          )}
        </div>
      </div>

      {/* Fallback informativo per Firefox, Safari, HTTP o iframe restrittivi */}
      {showUnsupportedNotice && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-950">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{unsupportedMessage}</span>
        </div>
      )}

      {/* Stato dell'handle salvato in IndexedDB ('handles' -> 'backupFile') */}
      {backupHandle && (
        <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {needsPermissionRenewal ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="font-semibold text-slate-900 truncate">
                File collegato: <span className="font-mono">{backupHandle.name}</span>
              </div>
              <div className="text-[11px] text-slate-500">
                {needsPermissionRenewal
                  ? 'Permesso di scrittura sospeso (es. dopo riavvio browser): clicca "Rinnova permesso".'
                  : totalDocsCount === 0
                  ? 'Destinazione pronta: appena carichi i PDF potrai aggiornare il file con un clic.'
                  : 'Sovrascrittura automatica attiva al click su Esporta Backup.'}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={onDisconnectAutoBackup}
            title="Scollega il file automatico salvato in IndexedDB"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Scollega</span>
          </button>
        </div>
      )}

      {statusMessage && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl p-2.5 text-xs flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-rose-50 border border-rose-300 text-rose-900 rounded-xl p-2.5 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}
    </section>
  );
};

export default CassaforteBackup;
