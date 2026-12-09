import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  FileText,
  Upload,
  ExternalLink,
  Printer,
  Trash2,
  Calendar,
  ShieldAlert,
  Download,
  X,
  FolderLock,
  Users,
  CheckCircle2,
  AlertTriangle,
  HardDrive,
  Loader2,
  ArchiveRestore,
  Clock
} from 'lucide-react';
import {
  DocumentoArchivio,
  PersonaAssociazione,
  PERSONE_ASSOCIAZIONE,
  salvaDocumento,
  getDocumenti,
  getDocumento,
  eliminaDocumento,
  migraDocumentiDaLocalStorage
} from '../utils/documentStore';
import { usePersistentStorage } from '../hooks/usePersistentStorage';
import { BackupReminderBanner } from './BackupReminderBanner';

export type { DocumentoArchivio, PersonaAssociazione };
export { PERSONE_ASSOCIAZIONE };

export interface ArchivioDocumentiProps {
  className?: string;
  onDocumentChange?: () => void;
}

export const STORAGE_KEY_DOCUMENTI_DATA = 'vademecum_documenti_data';
export const STORAGE_KEY_ULTIMO_BACKUP = 'vademecum_ultimo_backup';
export const STORAGE_KEY_DOCS_DA_BACKUPPARE = 'vademecum_documenti_da_backuppare';

interface StorageEstimateInfo {
  supported: boolean;
  usageBytes: number;
  quotaBytes: number;
  availableBytes: number;
  percentUsed: number;
}

/**
 * Converte una stringa Base64 / Data URL in un Blob con tipo MIME rigoroso 'application/pdf'.
 * NOTA TECNICA CHROME:
 * Il renderer PDF nativo di Chrome blocca i Blob privi di MIME o con 'application/octet-stream'.
 * Impostando esplicitamente 'application/pdf', il browser apre il visualizzatore integrato in sicurezza.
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
  } catch (err) {
    console.warn('Errore durante la conversione del PDF in Blob:', err);
    return new Blob([], { type: 'application/pdf' });
  }
}

/**
 * Formatta una dimensione in byte in KB, MB o GB leggibili.
 */
function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2).replace('.', ',')} GB`;
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function getTodayFormatted(): string {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function getTodayIsoDate(): string {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function computeDaysSinceBackup(isoTimestamp: string | null): number | null {
  if (!isoTimestamp) return null;
  const parsedMs = Date.parse(isoTimestamp);
  if (Number.isNaN(parsedMs)) return null;
  const diffMs = Math.max(0, Date.now() - parsedMs);
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export const ArchivioDocumenti: React.FC<ArchivioDocumentiProps> = ({
  className = '',
  onDocumentChange
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parte A: Persistent Storage API (stato persistenza browser)
  const {
    supported: persistSupported,
    isPersistent,
    isChecking: isCheckingPersistence
  } = usePersistentStorage();

  // Data dell'intestazione (piccola stringa testuale GG/MM/AAAA)
  const [archivioData, setArchivioData] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DOCUMENTI_DATA);
      if (saved) return saved;
    } catch (err) {
      console.warn('Errore lettura vademecum_documenti_data:', err);
    }
    return getTodayFormatted();
  });

  // Parte B: Tracciamento ultimo backup & contatore nuovi documenti da backuppare
  const [ultimoBackupIso, setUltimoBackupIso] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_ULTIMO_BACKUP);
    } catch {
      return null;
    }
  });

  const [docsDaBackuppare, setDocsDaBackuppare] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_DOCS_DA_BACKUPPARE);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isNaN(parsed) ? 0 : Math.max(0, parsed);
    } catch {
      return 0;
    }
  });

  // Elenco documenti caricati da IndexedDB (VademecumDocumentiDB)
  const [documenti, setDocumenti] = useState<DocumentoArchivio[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [migratedNotice, setMigratedNotice] = useState<string | null>(null);

  // Stima quota di archiviazione tramite navigator.storage.estimate()
  const [storageEstimate, setStorageEstimate] = useState<StorageEstimateInfo>({
    supported: false,
    usageBytes: 0,
    quotaBytes: 0,
    availableBytes: 0,
    percentUsed: 0
  });

  // JSON pre-calcolato per avvio download sincrono nel primo millisecondo del clic
  const [backupJsonString, setBackupJsonString] = useState<string>('[]');
  const [downloadSuccessMsg, setDownloadSuccessMsg] = useState<string | null>(null);
  const downloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persona/categoria selezionata prima dell'upload + filtro elenco
  const [categoriaUpload, setCategoriaUpload] = useState<PersonaAssociazione>('Polizza [NOME MADRE]');
  const [filtroPersona, setFiltroPersona] = useState<string>('Tutte');

  // Messaggi operativi (salvataggio, errori upload o transazioni IndexedDB)
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState<boolean>(false);

  // Modale di conferma eliminazione (sostituisce window.confirm)
  const [docToDelete, setDocToDelete] = useState<DocumentoArchivio | null>(null);

  // Modale fallback se il browser blocca l'apertura del popup PDF
  const [showPdfBlockedModal, setShowPdfBlockedModal] = useState<boolean>(false);
  const [pdfFallbackData, setPdfFallbackData] = useState<{
    name: string;
    url: string;
    isPrintAttempt?: boolean;
  } | null>(null);

  // Salvataggio data scheda in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DOCUMENTI_DATA, archivioData);
    } catch (err) {
      console.warn('Errore salvataggio data archivio:', err);
    }
  }, [archivioData]);

  // Pre-calcola il JSON del backup ogni volta che documenti cambia
  useEffect(() => {
    try {
      const payload = documenti.map((d) => ({
        id: d.id,
        nome: d.nome,
        data: d.dataCaricamento,
        associazione: d.categoriaPersona,
        dimensioneBytes: d.dimensioneBytes,
        dataUrl: d.dataUrl
      }));
      setBackupJsonString(JSON.stringify(payload, null, 2));
    } catch (err) {
      console.warn('Errore serializzazione JSON backup:', err);
      setBackupJsonString('[]');
    }
  }, [documenti]);

  // Pulizia timer notifiche allo smontaggio
  useEffect(() => {
    return () => {
      if (downloadTimerRef.current) clearTimeout(downloadTimerRef.current);
    };
  }, []);

  /**
   * Interroga `navigator.storage.estimate()` per calcolare spazio utilizzato e disponibile.
   */
  const refreshStorageEstimate = useCallback(async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.estimate === 'function') {
        const estimate = await navigator.storage.estimate();
        const usage = estimate.usage ?? 0;
        const quota = estimate.quota ?? 0;
        const available = Math.max(0, quota - usage);
        const percentUsed = quota > 0 ? Math.min(100, Math.round((usage / quota) * 1000) / 10) : 0;

        setStorageEstimate({
          supported: true,
          usageBytes: usage,
          quotaBytes: quota,
          availableBytes: available,
          percentUsed
        });
      }
    } catch (err) {
      console.warn('navigator.storage.estimate() non disponibile:', err);
    }
  }, []);

  /**
   * Inizializzazione all'avvio:
   * 1. Esegue l'eventuale migrazione automatica da localStorage (`vademecum_documenti`) a IndexedDB.
   * 2. Legge tutti i documenti da `VademecumDocumentiDB`.
   * 3. Aggiorna l'indicatore della quota di archiviazione del browser.
   */
  useEffect(() => {
    let mounted = true;
    const initArchivio = async () => {
      setIsLoading(true);
      setUploadError(null);
      try {
        const migratedCount = await migraDocumentiDaLocalStorage();
        const docs = await getDocumenti();
        if (!mounted) return;
        setDocumenti(docs);
        if (migratedCount > 0) {
          setMigratedNotice(
            `Migrati automaticamente ${migratedCount} ${
              migratedCount === 1 ? 'documento' : 'documenti'
            } nella memoria estesa IndexedDB.`
          );
          // Aggiorna contatore documenti da backuppare dopo migrazione
          try {
            const currentPending = parseInt(localStorage.getItem(STORAGE_KEY_DOCS_DA_BACKUPPARE) || '0', 10) || 0;
            const nextPending = currentPending + migratedCount;
            localStorage.setItem(STORAGE_KEY_DOCS_DA_BACKUPPARE, String(nextPending));
            setDocsDaBackuppare(nextPending);
          } catch {
            // ignora
          }
        }

        await refreshStorageEstimate();
      } catch (err) {
        console.warn('Errore caricamento IndexedDB:', err);
        if (mounted) {
          setUploadError(
            'Impossibile accedere al database locale IndexedDB. Verifica che il browser non sia in modalità privata restrittiva.'
          );
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    initArchivio();
    return () => {
      mounted = false;
    };
  }, [refreshStorageEstimate]);

  // Chiusura modali con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDocToDelete(null);
        setShowPdfBlockedModal(false);
      }
    };
    if (docToDelete || showPdfBlockedModal) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [docToDelete, showPdfBlockedModal]);

  // Documenti filtrati per persona associata
  const documentiFiltrati = useMemo(() => {
    if (filtroPersona === 'Tutte') return documenti;
    return documenti.filter((d) => d.categoriaPersona === filtroPersona);
  }, [documenti, filtroPersona]);

  // Conteggio documenti per ciascuna persona
  const conteggioPerPersona = useMemo(() => {
    const counts: Record<string, number> = { Tutte: documenti.length };
    PERSONE_ASSOCIAZIONE.forEach((p) => {
      counts[p] = documenti.filter((d) => d.categoriaPersona === p).length;
    });
    return counts;
  }, [documenti]);

  // Calcolo giorni dall'ultimo backup + stato semantico (verde / giallo / rosso)
  const daysSinceLastBackup = useMemo(
    () => computeDaysSinceBackup(ultimoBackupIso),
    [ultimoBackupIso]
  );

  const backupStatusBadge = useMemo(() => {
    if (daysSinceLastBackup === null) {
      return {
        label: 'Ultimo backup: mai eseguito',
        classes:
          documenti.length > 0
            ? 'bg-rose-50 text-rose-900 border-rose-300'
            : 'bg-slate-100 text-slate-700 border-slate-300',
        tone: documenti.length > 0 ? ('red' as const) : ('neutral' as const)
      };
    }

    const daysLabel =
      daysSinceLastBackup === 0
        ? 'oggi (0 giorni fa)'
        : daysSinceLastBackup === 1
        ? '1 giorno fa'
        : `${daysSinceLastBackup} giorni fa`;

    if (daysSinceLastBackup <= 3) {
      return {
        label: `Ultimo backup: ${daysLabel}`,
        classes: 'bg-emerald-50 text-emerald-900 border-emerald-300',
        tone: 'green' as const
      };
    }

    if (daysSinceLastBackup <= 7) {
      return {
        label: `Ultimo backup: ${daysLabel}`,
        classes: 'bg-amber-50 text-amber-900 border-amber-300',
        tone: 'yellow' as const
      };
    }

    return {
      label: `Ultimo backup: ${daysLabel}`,
      classes: 'bg-rose-50 text-rose-900 border-rose-300',
      tone: 'red' as const
    };
  }, [daysSinceLastBackup, documenti.length]);

  const showSavedFeedback = () => {
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  /**
   * Aggiorna i metadati locali di avvenuto backup (`vademecum_ultimo_backup` e reset contatore `0`).
   */
  const markBackupCompleted = () => {
    const nowIso = new Date().toISOString();
    setUltimoBackupIso(nowIso);
    setDocsDaBackuppare(0);
    try {
      localStorage.setItem(STORAGE_KEY_ULTIMO_BACKUP, nowIso);
      localStorage.setItem(STORAGE_KEY_DOCS_DA_BACKUPPARE, '0');
    } catch (err) {
      console.warn('Errore aggiornamento stato backup in localStorage:', err);
    }
  };

  // ---------------------------------------------------------------------------
  // 2. FLUSSO DI CARICAMENTO DOCUMENTO PDF (FileReader -> Base64 -> IndexedDB)
  // ---------------------------------------------------------------------------
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      setUploadError('Seleziona un file in formato PDF (.pdf).');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsLoading(true);
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const dataUrl = event.target?.result as string;
        if (!dataUrl) {
          setUploadError('Errore durante la lettura del file PDF.');
          return;
        }

        const nuovoDoc: DocumentoArchivio = {
          id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          nome: file.name,
          dataCaricamento: new Date().toLocaleDateString('it-IT'),
          dimensioneBytes: file.size,
          categoriaPersona: categoriaUpload,
          dataUrl
        };

        await salvaDocumento(nuovoDoc);
        const updatedList = await getDocumenti();
        setDocumenti(updatedList);
        setArchivioData(getTodayFormatted());
        onDocumentChange?.();

        // Incrementa il contatore dei nuovi documenti non ancora inclusi nel backup
        setDocsDaBackuppare((prev) => {
          const next = prev + 1;
          try {
            localStorage.setItem(STORAGE_KEY_DOCS_DA_BACKUPPARE, String(next));
          } catch {
            // ignora
          }
          return next;
        });

        await refreshStorageEstimate();
        showSavedFeedback();
      } catch (err) {
        console.warn('Errore salvataggio documento in IndexedDB:', err);
        setUploadError(
          'Errore durante il salvataggio del documento nel database locale. Verifica lo spazio disponibile sul dispositivo.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    reader.onerror = () => {
      setIsLoading(false);
      setUploadError('Impossibile leggere il file selezionato dal dispositivo.');
    };

    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Aggiorna l'associazione a persona di un documento già presente in IndexedDB
  const handleChangePersona = async (doc: DocumentoArchivio, nuovaPersona: PersonaAssociazione) => {
    setUploadError(null);
    setIsLoading(true);
    try {
      const updatedDoc: DocumentoArchivio = { ...doc, categoriaPersona: nuovaPersona };
      await salvaDocumento(updatedDoc);
      const updatedList = await getDocumenti();
      setDocumenti(updatedList);
      setArchivioData(getTodayFormatted());
      onDocumentChange?.();
      showSavedFeedback();
    } catch (err) {
      console.warn('Errore aggiornamento categoria documento:', err);
      setUploadError('Impossibile aggiornare l’associazione del documento.');
    } finally {
      setIsLoading(false);
    }
  };

  // Conferma eliminazione documento da IndexedDB tramite modale interno
  const handleConfirmDelete = async () => {
    if (!docToDelete) return;
    const targetId = docToDelete.id;
    setDocToDelete(null);
    setIsLoading(true);
    setUploadError(null);
    try {
      await eliminaDocumento(targetId);
      const updatedList = await getDocumenti();
      setDocumenti(updatedList);
      setArchivioData(getTodayFormatted());
      onDocumentChange?.();
      await refreshStorageEstimate();
      showSavedFeedback();
    } catch (err) {
      console.warn('Errore eliminazione documento da IndexedDB:', err);
      setUploadError('Errore durante la rimozione del documento dal database locale.');
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // 3. ESPORTAZIONE DI BACKUP JSON SINCRONA (DOWNLOAD IMMEDIATO SU CLICK)
  // ---------------------------------------------------------------------------
  const triggerManualJsonDownload = (jsonStr: string) => {
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const filename = `backup_documenti_vademecum_${getTodayIsoDate()}.json`;

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      try {
        if (link.parentNode) {
          document.body.removeChild(link);
        }
      } catch {
        // ignora
      }
    }, 1000);

    setTimeout(() => {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignora
      }
    }, 60000);
  };

  const handleExportBackupDocumenti = () => {
    try {
      // Avvio sincrono immediato nel primo millisecondo del click usando backupJsonString pre-calcolato
      triggerManualJsonDownload(backupJsonString);
      setUploadError(null);
      markBackupCompleted();
      showSavedFeedback();

      setDownloadSuccessMsg(
        'Download avviato. Controlla la cartella Download del browser.'
      );
      if (downloadTimerRef.current) {
        clearTimeout(downloadTimerRef.current);
      }
      downloadTimerRef.current = setTimeout(() => {
        setDownloadSuccessMsg(null);
      }, 5000);
    } catch (err) {
      console.warn('Errore durante esportazione backup documenti:', err);
      setUploadError('Impossibile generare il file di backup dei documenti.');
    }
  };

  // ---------------------------------------------------------------------------
  // 5. VISUALIZZATORE & STAMPA PDF SICURA
  // ---------------------------------------------------------------------------
  const openOrPrintPdf = async (doc: DocumentoArchivio, triggerPrint: boolean) => {
    const newWin = window.open('', '_blank');
    try {
      const freshDoc = (await getDocumento(doc.id)) ?? doc;
      const blob = dataUrlToPdfBlob(freshDoc.dataUrl);
      const blobUrl = URL.createObjectURL(blob);

      if (!newWin) {
        setPdfFallbackData({ name: freshDoc.nome, url: blobUrl, isPrintAttempt: triggerPrint });
        setShowPdfBlockedModal(true);
        return;
      }

      newWin.location.href = blobUrl;

      if (triggerPrint) {
        try {
          newWin.addEventListener('load', () => {
            try {
              newWin.focus();
              newWin.print();
            } catch {
              // Se il viewer nativo gestisce la stampa solo dalla propria toolbar, resta aperto in primo piano
            }
          });
        } catch {
          // ignora restrizioni cross-document sul viewer nativo
        }
      }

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
      setPdfFallbackData({ name: doc.nome, url: doc.dataUrl, isPrintAttempt: triggerPrint });
      setShowPdfBlockedModal(true);
    }
  };

  const handleInputSelectAll = (e: React.FocusEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    setTimeout(() => {
      target.select();
    }, 25);
  };

  return (
    <div className={`archivio-documenti-wrapper relative w-full max-w-[210mm] mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-hidden ${className}`}>

      {/* =========================================================================
          BARRA DI CONTROLLO SUPERIORE + QUOTA + BADGE PERSISTENT STORAGE (PARTE A)
         ========================================================================= */}
      <div className="p-3 sm:p-4 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <FolderLock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 truncate">
              <span>Foglio 18 • Archivio Documenti e Polizze</span>
              {isLoading && (
                <span className="text-[10px] text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-700/50 flex items-center gap-1 shrink-0">
                  <Loader2 className="w-3 h-3 animate-spin" /> Elaborazione...
                </span>
              )}
              {!isLoading && justSaved && (
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-700/50 flex items-center gap-1 shrink-0">
                  <CheckCircle2 className="w-3 h-3" /> Salvato in IndexedDB
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              Database locale esteso <code className="text-[10px]">VademecumDocumentiDB</code>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Indicatore quota stimata tramite navigator.storage.estimate() */}
          <div className="flex items-center gap-2 text-[11px] text-slate-300 bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-700">
            <HardDrive className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            {storageEstimate.supported ? (
              <span>
                Spazio usato: <strong>{formatFileSize(storageEstimate.usageBytes)}</strong> • Disponibile:{' '}
                <strong className="text-emerald-300">{formatFileSize(storageEstimate.availableBytes)}</strong>
              </span>
            ) : (
              <span>Archivio esteso IndexedDB attivo</span>
            )}
          </div>

          {/* Parte A: Badge informativo sullo stato di Persistent Storage (non bloccante) */}
          {!isCheckingPersistence && (
            <div
              className={`text-[11px] px-2.5 py-1.5 rounded-lg border font-medium leading-snug ${
                isPersistent
                  ? 'bg-emerald-950/70 text-emerald-200 border-emerald-700/60'
                  : 'bg-amber-950/70 text-amber-200 border-amber-700/60'
              }`}
              title={
                persistSupported
                  ? 'Stato protezione persistenza locale del browser'
                  : 'Persistent Storage API non rilevata'
              }
            >
              {isPersistent
                ? '🔒 Storage persistente attivo'
                : '⚠️ Storage non persistente — il browser potrebbe cancellare i dati se lo spazio è insufficiente.'}
            </div>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-6 space-y-6">

        {/* =======================================================================
            1. INTESTAZIONE DELLA SCHEDA CON CAMPO DATA IN ALTO A DESTRA
           ======================================================================= */}
        <header className="border-b-2 border-slate-900 pb-4 flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-bold uppercase tracking-wider bg-slate-900 text-amber-400 px-2.5 py-1 rounded-md">
                Foglio 18
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
                Documenti & Polizze Vita
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
              Archivio Documenti e Polizze
            </h1>

            <p className="text-xs text-slate-600 mt-1">
              Raccogli qui polizze TCM, contratti bancari, deleghe e documenti essenziali anche di grandi dimensioni, associandoli a ciascun membro della famiglia.
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
            <label
              htmlFor="archivio-data-input"
              className="flex items-center gap-1.5 text-xs text-slate-500 font-medium"
            >
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>Ultimo Aggiornamento:</span>
            </label>
            <input
              id="archivio-data-input"
              type="text"
              value={archivioData}
              onChange={(e) => setArchivioData(e.target.value)}
              onFocus={handleInputSelectAll}
              onClick={handleInputSelectAll}
              placeholder="GG/MM/AAAA"
              className="mt-0.5 w-32 px-2 py-1 text-sm sm:text-base font-serif font-bold text-slate-900 md:text-right bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-amber-500 focus:outline-hidden"
            />
            <span className="text-[10px] text-amber-800 italic mt-0.5">Formato GG/MM/AAAA</span>
          </div>
        </header>

        {/* =======================================================================
            PARTE B: SMART REMINDER BANNER (NON INVASIVO & CHIUDIBILE)
           ======================================================================= */}
        <BackupReminderBanner
          daysSinceLastBackup={daysSinceLastBackup}
          pendingDocsCount={docsDaBackuppare}
          totalDocsCount={documenti.length}
          isLoading={isLoading}
          onExportNow={handleExportBackupDocumenti}
        />

        {/* =======================================================================
            2. AVVISO DI SICUREZZA + CARICAMENTO DOCUMENTI + BACKUP JSON + STATO
           ======================================================================= */}
        <section className="space-y-4">
          {/* Avviso di sicurezza chiaro */}
          <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3.5 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-[13px] text-emerald-950 leading-relaxed">
              <strong>Garanzia di Riservatezza Locale:</strong> I documenti vengono salvati esclusivamente nella memoria locale del tuo browser. Non vengono inviati a nessun server esterno.
            </div>
          </div>

          {/* Notifica di avvenuta migrazione automatica da localStorage */}
          {migratedNotice && (
            <div className="bg-sky-50 border border-sky-300 text-sky-900 rounded-xl p-3 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" />
                <span>{migratedNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setMigratedNotice(null)}
                className="text-sky-700 hover:text-sky-900 p-0.5 cursor-pointer"
                aria-label="Chiudi avviso migrazione"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Box di Upload, Esportazione Backup, Indicatore Stato Backup e Associazione Persona */}
          <div className="bg-slate-50 border border-slate-300 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col lg:items-start lg:flex-wrap justify-between gap-3">
              <div className="w-full space-y-1.5">
                <label
                  htmlFor="upload-persona-select"
                  className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-amber-700" />
                  <span>Associa il documento alla persona / sezione prima del caricamento:</span>
                </label>
                <select
                  id="upload-persona-select"
                  value={categoriaUpload}
                  onChange={(e) => setCategoriaUpload(e.target.value as PersonaAssociazione)}
                  className="w-full lg:max-w-md lg:min-w-[20rem] px-3 py-2 text-xs sm:text-sm font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:border-amber-500"
                >
                  {PERSONE_ASSOCIAZIONE.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,application/pdf"
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-bold rounded-xl shadow-xs transition cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" />
                  <span>Carica Documento PDF</span>
                </button>

                <button
                  type="button"
                  disabled={isLoading || documenti.length === 0}
                  onClick={handleExportBackupDocumenti}
                  title="Esporta tutti i documenti in un file JSON di sicurezza"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition cursor-pointer whitespace-nowrap"
                >
                  <ArchiveRestore className="w-4 h-4 text-amber-400" />
                  <span>Esporta Backup Documenti</span>
                </button>

                {/* Parte B: Indicatore di stato del backup (verde / giallo / rosso) accanto al pulsante di export */}
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border ${backupStatusBadge.classes}`}
                >
                  {backupStatusBadge.tone === 'green' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  ) : backupStatusBadge.tone === 'yellow' ? (
                    <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                  )}
                  <span>{backupStatusBadge.label}</span>
                </div>
              </div>
            </div>

            {downloadSuccessMsg && (
              <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl p-3 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="font-medium">{downloadSuccessMsg}</span>
              </div>
            )}

            {/* Box informativo giallo sotto il pulsante */}
            <div className="bg-amber-50/90 border border-amber-300 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Il backup viene salvato nella cartella Download del browser. Spostalo manualmente nella cartella 'Backup-Faldone-Memoria' (o su una chiavetta USB). Nella versione online (HTTPS) potrai scegliere direttamente la cartella.
              </span>
            </div>

            {uploadError && (
              <div className="bg-rose-50 border border-rose-300 text-rose-900 rounded-xl p-3 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        </section>

        {/* =======================================================================
            3. FILTRO PER PERSONA & ELENCO DOCUMENTI
           ======================================================================= */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-serif font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-700" />
              <span>Documenti Custoditi ({documentiFiltrati.length})</span>
            </h2>

            {/* Sezione di filtro rapido per associare/consultare per persona */}
            <div className="flex flex-wrap gap-1.5">
              {['Tutte', ...PERSONE_ASSOCIAZIONE].map((persona) => (
                <button
                  key={persona}
                  type="button"
                  onClick={() => setFiltroPersona(persona)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition cursor-pointer ${
                    filtroPersona === persona
                      ? 'bg-slate-900 text-amber-400 border-slate-900'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-amber-400'
                  }`}
                >
                  {persona} ({conteggioPerPersona[persona] ?? 0})
                </button>
              ))}
            </div>
          </div>

          {isLoading && documenti.length === 0 ? (
            <div className="text-center py-10 px-4 border border-slate-200 rounded-2xl bg-slate-50/50 space-y-2">
              <Loader2 className="w-7 h-7 text-amber-600 animate-spin mx-auto" />
              <div className="text-xs sm:text-sm font-semibold text-slate-600">
                Caricamento dell'archivio documenti da IndexedDB in corso...
              </div>
            </div>
          ) : documentiFiltrati.length === 0 ? (
            <div className="text-center py-10 px-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 space-y-2">
              <FileText className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="text-xs sm:text-sm font-semibold text-slate-600">
                Nessun documento PDF presente in questa sezione.
              </div>
              <p className="text-[11px] text-slate-400 max-w-md mx-auto">
                Clicca su <strong>Carica Documento PDF</strong> qui sopra per salvare polizze, quietanze o atti nella memoria estesa locale del tuo dispositivo.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white shadow-2xs">
              <table className="min-w-full text-xs divide-y divide-slate-200">
                <thead className="bg-slate-100 text-slate-900 font-bold">
                  <tr>
                    <th className="px-3 py-2.5 text-left border-r border-slate-200">Nome del file</th>
                    <th className="px-3 py-2.5 text-left border-r border-slate-200">Associato a</th>
                    <th className="px-3 py-2.5 text-center border-r border-slate-200">Data caricamento</th>
                    <th className="px-3 py-2.5 text-right border-r border-slate-200">Dimensione</th>
                    <th className="px-3 py-2.5 text-center">Azioni</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {documentiFiltrati.map((doc) => (
                    <tr key={doc.id} className="hover:bg-amber-50/30 transition-colors">
                      {/* Nome file */}
                      <td className="px-3 py-2.5 border-r border-slate-200">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                            <FileText className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-semibold text-slate-900 truncate max-w-[180px] sm:max-w-[240px]" title={doc.nome}>
                            {doc.nome}
                          </span>
                        </div>
                      </td>

                      {/* Associazione a persona modificabile */}
                      <td className="px-3 py-2.5 border-r border-slate-200">
                        <select
                          value={doc.categoriaPersona}
                          disabled={isLoading}
                          onChange={(e) =>
                            handleChangePersona(doc, e.target.value as PersonaAssociazione)
                          }
                          aria-label={`Associazione persona per ${doc.nome}`}
                          className="px-2 py-1 text-[11px] font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md focus:outline-hidden focus:border-amber-500 disabled:opacity-60"
                        >
                          {PERSONE_ASSOCIAZIONE.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Data caricamento */}
                      <td className="px-3 py-2.5 border-r border-slate-200 text-center font-mono text-slate-600 whitespace-nowrap">
                        {doc.dataCaricamento}
                      </td>

                      {/* Dimensione */}
                      <td className="px-3 py-2.5 border-r border-slate-200 text-right font-mono text-slate-700 whitespace-nowrap">
                        {formatFileSize(doc.dimensioneBytes)}
                      </td>

                      {/* Tre pulsanti azione: Apri, Stampa, Elimina */}
                      <td className="px-3 py-2.5 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openOrPrintPdf(doc, false)}
                            title="Apri e visualizza PDF in una nuova scheda sicura"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-slate-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition cursor-pointer"
                          >
                            <ExternalLink className="w-3 h-3 text-amber-800" />
                            <span>Apri</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openOrPrintPdf(doc, true)}
                            title="Apri finestra di stampa per questo PDF"
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition cursor-pointer"
                          >
                            <Printer className="w-3 h-3" />
                            <span>Stampa</span>
                          </button>

                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => setDocToDelete(doc)}
                            title="Elimina documento dall'archivio"
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg transition cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="sr-only sm:not-sr-only">Elimina</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

      </div>

      {/* =========================================================================
          MODALE CONFERMA ELIMINAZIONE DOCUMENTO (SOSTITUISCE window.confirm)
         ========================================================================= */}
      {docToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-doc-title"
          onClick={() => setDocToDelete(null)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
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
                  <h3 id="delete-doc-title" className="text-base font-serif font-bold text-slate-900">
                    Eliminare questo documento?
                  </h3>
                  <p className="text-xs text-slate-500 truncate max-w-[230px]">{docToDelete.nome}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDocToDelete(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
                aria-label="Chiudi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-rose-50/70 p-3 rounded-xl border border-rose-200">
              Il file verrà rimosso definitivamente dal database locale IndexedDB di questo browser. L'operazione non è reversibile.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDocToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition cursor-pointer"
              >
                Conferma eliminazione
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODALE FALLBACK POPUP PDF BLOCCATO DAL BROWSER
         ========================================================================= */}
      {showPdfBlockedModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="archivio-pdf-fallback-title"
          onClick={() => setShowPdfBlockedModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="archivio-pdf-fallback-title" className="text-base font-serif font-bold text-slate-900">
                    {pdfFallbackData?.isPrintAttempt
                      ? 'Finestra di stampa PDF bloccata dal browser'
                      : 'Apertura PDF bloccata dal browser'}
                  </h3>
                  <p className="text-xs text-slate-500">{pdfFallbackData?.name || 'Documento PDF'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPdfBlockedModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition"
                aria-label="Chiudi"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
              Il browser ha impedito l'apertura automatica della nuova scheda. Consenti i popup per questo sito oppure scarica direttamente il documento sul tuo dispositivo per visualizzarlo e stamparlo.
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowPdfBlockedModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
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

export default ArchivioDocumenti;
