import { useState, useEffect, useCallback } from 'react';

export const F4_LAST_UPDATED_KEY = 'vademecum_f4_lastUpdated_dynamic';
export const F4_DEFAULT_LAST_UPDATED = '05/11/2026';
const F4_LAST_UPDATED_EVENT = 'vademecum-f4-last-updated';

export function formatTodayIt(): string {
  const today = new Date();
  const dd = String(today.getDate()).padStart(2, '0');
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const yyyy = today.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getF4LastUpdated(): string {
  try {
    const saved = localStorage.getItem(F4_LAST_UPDATED_KEY);
    if (saved && saved.trim()) {
      return saved;
    }
  } catch (err) {
    console.warn('Errore lettura vademecum_f4_lastUpdated_dynamic:', err);
  }
  return F4_DEFAULT_LAST_UPDATED;
}

function persistAndBroadcastF4LastUpdated(value: string): string {
  try {
    localStorage.setItem(F4_LAST_UPDATED_KEY, value);
  } catch (err) {
    console.warn('Errore salvataggio vademecum_f4_lastUpdated_dynamic:', err);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent<string>(F4_LAST_UPDATED_EVENT, { detail: value }));
  }
  return value;
}

export function useF4LastUpdated() {
  const [lastUpdated, setLastUpdatedState] = useState<string>(() => getF4LastUpdated());

  useEffect(() => {
    const handleCustomUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (typeof customEvent.detail === 'string') {
        setLastUpdatedState(customEvent.detail);
      } else {
        setLastUpdatedState(getF4LastUpdated());
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === F4_LAST_UPDATED_KEY) {
        setLastUpdatedState(e.newValue && e.newValue.trim() ? e.newValue : F4_DEFAULT_LAST_UPDATED);
      }
    };

    window.addEventListener(F4_LAST_UPDATED_EVENT, handleCustomUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(F4_LAST_UPDATED_EVENT, handleCustomUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const touchLastUpdated = useCallback((): string => {
    const today = formatTodayIt();
    setLastUpdatedState(today);
    return persistAndBroadcastF4LastUpdated(today);
  }, []);

  const setLastUpdated = useCallback((value: string): string => {
    setLastUpdatedState(value);
    return persistAndBroadcastF4LastUpdated(value);
  }, []);

  return {
    lastUpdated,
    touchLastUpdated,
    setLastUpdated,
  };
}
