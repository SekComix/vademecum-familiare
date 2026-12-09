import { useState, useEffect, useCallback } from 'react';

const SHEET_LAST_UPDATED_EVENT = 'vademecum-sheet-last-updated';

export function getSheetLastUpdatedKey(sheetId: string): string {
  return `vademecum_${sheetId}_lastUpdated_dynamic`;
}

export function formatTodayIt(): string {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getSheetLastUpdated(sheetId: string, defaultDate: string): string {
  try {
    const saved = localStorage.getItem(getSheetLastUpdatedKey(sheetId));
    if (saved && saved.trim()) {
      return saved;
    }
  } catch (err) {
    console.warn(`Errore lettura ${getSheetLastUpdatedKey(sheetId)}:`, err);
  }
  return defaultDate;
}

function persistAndBroadcastSheetLastUpdated(sheetId: string, value: string): string {
  try {
    localStorage.setItem(getSheetLastUpdatedKey(sheetId), value);
  } catch (err) {
    console.warn(`Errore salvataggio ${getSheetLastUpdatedKey(sheetId)}:`, err);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<string>(SHEET_LAST_UPDATED_EVENT, { detail: sheetId }));
  }
  return value;
}

export function useSheetLastUpdated(sheetId: string, defaultDate: string) {
  const [lastUpdated, setLastUpdatedState] = useState<string>(() =>
    getSheetLastUpdated(sheetId, defaultDate)
  );

  useEffect(() => {
    setLastUpdatedState(getSheetLastUpdated(sheetId, defaultDate));
  }, [sheetId, defaultDate]);

  useEffect(() => {
    const handleCustomUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail === sheetId) {
        setLastUpdatedState(getSheetLastUpdated(sheetId, defaultDate));
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === getSheetLastUpdatedKey(sheetId)) {
        setLastUpdatedState(
          e.newValue && e.newValue.trim() ? e.newValue : defaultDate
        );
      }
    };

    window.addEventListener(SHEET_LAST_UPDATED_EVENT, handleCustomUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SHEET_LAST_UPDATED_EVENT, handleCustomUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, [sheetId, defaultDate]);

  const touchLastUpdated = useCallback((): string => {
    const today = formatTodayIt();
    setLastUpdatedState(today);
    return persistAndBroadcastSheetLastUpdated(sheetId, today);
  }, [sheetId]);

  const setLastUpdated = useCallback(
    (value: string): string => {
      setLastUpdatedState(value);
      return persistAndBroadcastSheetLastUpdated(sheetId, value);
    },
    [sheetId]
  );

  return {
    lastUpdated,
    touchLastUpdated,
    setLastUpdated,
  };
}
