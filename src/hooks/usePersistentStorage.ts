import { useState, useEffect, useCallback } from 'react';

export const STORAGE_KEY_PERSIST_REQUESTED = 'vademecum_persist_requested';

export interface PersistentStorageStatus {
  supported: boolean;
  isPersistent: boolean;
  isChecking: boolean;
  requestPersistence: () => Promise<boolean>;
}

/**
 * Hook dedicato alla protezione di base tramite Persistent Storage API (`navigator.storage.persist()`).
 *
 * Funzionamento:
 * - Richiede `navigator.storage.persist()` UNA sola volta (tracciato su localStorage tramite
 *   `vademecum_persist_requested`), evitando chiamate ripetitive a ogni riapertura dell'app.
 * - Verifica comunque ad ogni mount lo stato reale tramite `navigator.storage.persisted()`,
 *   in modo che il badge informativo nel Foglio 18 rifletta sempre la condizione effettiva del browser.
 */
export function usePersistentStorage(): PersistentStorageStatus {
  const [supported, setSupported] = useState<boolean>(false);
  const [isPersistent, setIsPersistent] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;

    const initPersistentStorage = async () => {
      try {
        if (
          typeof navigator === 'undefined' ||
          !navigator.storage ||
          typeof navigator.storage.persisted !== 'function'
        ) {
          if (mounted) {
            setSupported(false);
            setIsPersistent(false);
            setIsChecking(false);
          }
          return;
        }

        if (mounted) setSupported(true);

        // 1. Legge lo stato attuale di persistenza garantita dal browser
        let currentPersisted = await navigator.storage.persisted();

        // 2. Se non è ancora persistente e non abbiamo mai eseguito la richiesta iniziale,
        //    invoca navigator.storage.persist() una sola volta.
        let alreadyRequested = false;
        try {
          alreadyRequested = localStorage.getItem(STORAGE_KEY_PERSIST_REQUESTED) === '1';
        } catch {
          alreadyRequested = false;
        }

        if (!currentPersisted && !alreadyRequested && typeof navigator.storage.persist === 'function') {
          try {
            currentPersisted = await navigator.storage.persist();
          } catch (err) {
            console.warn('Errore durante navigator.storage.persist():', err);
          } finally {
            try {
              localStorage.setItem(STORAGE_KEY_PERSIST_REQUESTED, '1');
            } catch {
              // ignora eventuale errore di localStorage
            }
          }
        }

        if (mounted) {
          setIsPersistent(Boolean(currentPersisted));
        }
      } catch (err) {
        console.warn('Errore verifica Persistent Storage:', err);
      } finally {
        if (mounted) setIsChecking(false);
      }
    };

    initPersistentStorage();
    return () => {
      mounted = false;
    };
  }, []);

  const requestPersistence = useCallback(async (): Promise<boolean> => {
    try {
      if (
        typeof navigator === 'undefined' ||
        !navigator.storage ||
        typeof navigator.storage.persist !== 'function'
      ) {
        return false;
      }
      const granted = await navigator.storage.persist();
      setIsPersistent(Boolean(granted));
      try {
        localStorage.setItem(STORAGE_KEY_PERSIST_REQUESTED, '1');
      } catch {
        // ignora
      }
      return Boolean(granted);
    } catch (err) {
      console.warn('Errore richiesta manuale persistenza storage:', err);
      return false;
    }
  }, []);

  return {
    supported,
    isPersistent,
    isChecking,
    requestPersistence
  };
}
