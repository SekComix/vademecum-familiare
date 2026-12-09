/**
 * Wrapper TypeScript per l'archiviazione locale persistente di documenti PDF su IndexedDB.
 *
 * Perché IndexedDB al posto di localStorage:
 * - localStorage ha un limite rigido di ~5 MB per origine, insufficiente per polizze e atti scansionati in Base64.
 * - IndexedDB consente di salvare centinaia di MB (secondo la quota disponibile sul disco dell'utente)
 *   in modo asincrono, senza bloccare il thread principale dell'interfaccia React.
 */

export type PersonaAssociazione =
  | 'Polizza [NOME MADRE]'
  | 'Polizza [NOME PADRE]'
  | 'Documenti Figli / Famiglia'
  | 'Altro';

export const PERSONE_ASSOCIAZIONE: PersonaAssociazione[] = [
  'Polizza [NOME MADRE]',
  'Polizza [NOME PADRE]',
  'Documenti Figli / Famiglia',
  'Altro'
];

export interface DocumentoArchivio {
  id: string;
  nome: string;
  dataCaricamento: string;
  dimensioneBytes: number;
  categoriaPersona: PersonaAssociazione;
  dataUrl: string; // Stringa Base64 Data URL salvata in IndexedDB
}

export const DB_NAME = 'VademecumDocumentiDB';
export const DB_VERSION = 2;
export const STORE_NAME = 'documenti';
export const HANDLES_STORE_NAME = 'handles';
export const BACKUP_HANDLE_KEY = 'backupFile';
export const LEGACY_LOCALSTORAGE_DOCS_KEY = 'vademecum_documenti';
export const LEGACY_LOCALSTORAGE_MEM_KEY = 'vademecum_documenti_memoria';

/**
 * Apre (e inizializza al primo accesso) il database IndexedDB `VademecumDocumentiDB`
 * creando l'object store `documenti` con keyPath `'id'`.
 */
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB non è supportato in questo browser.'));
      return;
    }

    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
        // Object store dedicato per salvare il FileSystemFileHandle (chiave 'backupFile')
        // utilizzato dalla Cassaforte di Backup Automatica (File System Access API).
        if (!db.objectStoreNames.contains(HANDLES_STORE_NAME)) {
          db.createObjectStore(HANDLES_STORE_NAME);
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        // Chiude la connessione in caso di upgrade da un'altra scheda del browser
        db.onversionchange = () => {
          db.close();
        };
        resolve(db);
      };

      request.onerror = () => {
        reject(request.error ?? new Error('Errore durante l’apertura di VademecumDocumentiDB.'));
      };

      request.onblocked = () => {
        reject(
          new Error(
            'Apertura del database locale bloccata da un’altra scheda aperta. Chiudi le altre schede e riprova.'
          )
        );
      };
    } catch (err) {
      reject(err);
    }
  });
}

/**
 * Salva o aggiorna un documento PDF nell'object store `documenti`.
 */
export async function salvaDocumento(doc: DocumentoArchivio): Promise<void> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(doc);

      request.onerror = () => {
        reject(request.error ?? new Error('Errore nella scrittura del documento in IndexedDB.'));
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Transazione di salvataggio fallita.'));
      tx.onabort = () => reject(tx.error ?? new Error('Transazione di salvataggio annullata.'));
    });
  } finally {
    if (db) db.close();
  }
}

/**
 * Recupera tutti i documenti custoditi in IndexedDB, ordinati dal più recente.
 */
export async function getDocumenti(): Promise<DocumentoArchivio[]> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDB();
    const docs = await new Promise<DocumentoArchivio[]>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const result = Array.isArray(request.result) ? (request.result as DocumentoArchivio[]) : [];
        // Ordina per ID decrescente (che contiene il timestamp `doc-${Date.now()}`)
        result.sort((a, b) => b.id.localeCompare(a.id));
        resolve(result);
      };

      request.onerror = () => {
        reject(request.error ?? new Error('Errore nella lettura dei documenti da IndexedDB.'));
      };

      tx.onerror = () => reject(tx.error ?? new Error('Transazione di lettura fallita.'));
    });
    return docs;
  } finally {
    if (db) db.close();
  }
}

/**
 * Recupera un singolo documento per ID da IndexedDB.
 */
export async function getDocumento(id: string): Promise<DocumentoArchivio | undefined> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDB();
    return await new Promise<DocumentoArchivio | undefined>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result as DocumentoArchivio | undefined);
      request.onerror = () =>
        reject(request.error ?? new Error('Errore nel recupero del documento richiesto.'));
      tx.onerror = () => reject(tx.error ?? new Error('Transazione getDocumento fallita.'));
    });
  } finally {
    if (db) db.close();
  }
}

/**
 * Elimina definitivamente un documento dall'object store `documenti` tramite il suo ID.
 */
export async function eliminaDocumento(id: string): Promise<void> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onerror = () => {
        reject(request.error ?? new Error('Errore durante l’eliminazione del documento.'));
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Transazione di eliminazione fallita.'));
      tx.onabort = () => reject(tx.error ?? new Error('Transazione di eliminazione annullata.'));
    });
  } finally {
    if (db) db.close();
  }
}

let migrationPromise: Promise<number> | null = null;

/**
 * Migra automaticamente eventuali documenti presenti nella vecchia chiave `localStorage`
 * (`vademecum_documenti`) verso `VademecumDocumentiDB`, rimuovendo poi le chiavi legacy
 * da `localStorage` per liberare spazio.
 * Non lancia eccezioni verso l'esterno così da non bloccare mai l'avvio dell'app.
 */
export function migraDocumentiDaLocalStorage(): Promise<number> {
  if (migrationPromise) {
    return migrationPromise;
  }

  migrationPromise = (async () => {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return 0;

      const raw = window.localStorage.getItem(LEGACY_LOCALSTORAGE_DOCS_KEY);
      if (!raw) {
        // Rimuove eventuale chiave memoria obsoleta se presente
        window.localStorage.removeItem(LEGACY_LOCALSTORAGE_MEM_KEY);
        return 0;
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        window.localStorage.removeItem(LEGACY_LOCALSTORAGE_DOCS_KEY);
        window.localStorage.removeItem(LEGACY_LOCALSTORAGE_MEM_KEY);
        return 0;
      }

      let migratedCount = 0;
      for (const item of parsed) {
        if (item && typeof item.id === 'string' && typeof item.dataUrl === 'string') {
          const doc: DocumentoArchivio = {
            id: item.id,
            nome: String(item.nome || 'documento.pdf'),
            dataCaricamento: String(item.dataCaricamento || new Date().toLocaleDateString('it-IT')),
            dimensioneBytes: Number(item.dimensioneBytes) || 0,
            categoriaPersona: PERSONE_ASSOCIAZIONE.includes(item.categoriaPersona)
              ? item.categoriaPersona
              : 'Altro',
            dataUrl: item.dataUrl
          };
          await salvaDocumento(doc);
          migratedCount++;
        }
      }

      // Pulizia delle chiavi legacy in localStorage per liberare immediatamente la quota da 5 MB
      window.localStorage.removeItem(LEGACY_LOCALSTORAGE_DOCS_KEY);
      window.localStorage.removeItem(LEGACY_LOCALSTORAGE_MEM_KEY);
      return migratedCount;
    } catch (err) {
      console.warn('Migrazione automatica da localStorage a IndexedDB non completata:', err);
      return 0;
    } finally {
      migrationPromise = null;
    }
  })();

  return migrationPromise;
}

/**
 * Salva in IndexedDB (object store `handles`, chiave `'backupFile'`) il `FileSystemFileHandle`
 * scelto dall'utente tramite `window.showSaveFilePicker()`, così da poter sovrascrivere
 * automaticamente il file nei backup successivi senza riaprire il selettore di salvataggio.
 */
export async function salvaBackupFileHandle(handle: FileSystemFileHandle): Promise<void> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(HANDLES_STORE_NAME, 'readwrite');
      const store = tx.objectStore(HANDLES_STORE_NAME);
      const request = store.put(handle, BACKUP_HANDLE_KEY);

      request.onerror = () => {
        reject(request.error ?? new Error('Errore nel salvataggio del handle di backup.'));
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Transazione salvataggio handle fallita.'));
      tx.onabort = () => reject(tx.error ?? new Error('Transazione salvataggio handle annullata.'));
    });
  } finally {
    if (db) db.close();
  }
}

/**
 * Recupera da IndexedDB (object store `handles`, chiave `'backupFile'`) l'eventuale
 * `FileSystemFileHandle` configurato dall'utente.
 */
export async function getBackupFileHandle(): Promise<FileSystemFileHandle | undefined> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDB();
    return await new Promise<FileSystemFileHandle | undefined>((resolve, reject) => {
      const tx = db!.transaction(HANDLES_STORE_NAME, 'readonly');
      const store = tx.objectStore(HANDLES_STORE_NAME);
      const request = store.get(BACKUP_HANDLE_KEY);

      request.onsuccess = () => resolve(request.result as FileSystemFileHandle | undefined);
      request.onerror = () =>
        reject(request.error ?? new Error('Errore nella lettura del handle di backup.'));
      tx.onerror = () => reject(tx.error ?? new Error('Transazione lettura handle fallita.'));
    });
  } finally {
    if (db) db.close();
  }
}

/**
 * Rimuove da IndexedDB il `FileSystemFileHandle` associato al backup automatico.
 */
export async function rimuoviBackupFileHandle(): Promise<void> {
  let db: IDBDatabase | null = null;
  try {
    db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction(HANDLES_STORE_NAME, 'readwrite');
      const store = tx.objectStore(HANDLES_STORE_NAME);
      const request = store.delete(BACKUP_HANDLE_KEY);

      request.onerror = () => {
        reject(request.error ?? new Error('Errore nella rimozione del handle di backup.'));
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('Transazione rimozione handle fallita.'));
    });
  } finally {
    if (db) db.close();
  }
}
