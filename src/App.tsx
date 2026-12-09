import React, { useState, useEffect, useMemo } from 'react';
import { VademecumSheet, ModificationLog, SheetAttachment } from './types';
import { INITIAL_SHEETS, INITIAL_MODIFICATIONS, OFFICIAL_SHEET_ORDER } from './data/initialVademecum';
import { PasswordLock } from './components/PasswordLock';
import { CoverA4 } from './components/CoverA4';
import { BookViewer } from './components/BookViewer';
import { EditSheetModal } from './components/EditSheetModal';
import { PostEditPrintPromptModal } from './components/PostEditPrintPromptModal';
import { migraDocumentiDaLocalStorage } from './utils/documentStore';
import { usePersistentStorage } from './hooks/usePersistentStorage';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { useF4LastUpdated } from './hooks/useF4LastUpdated';
import { useSheetLastUpdated } from './hooks/useSheetLastUpdated';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Onboarding, ONBOARDING_STORAGE_KEY } from './components/Onboarding';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { OfflineIndicator } from './components/OfflineIndicator';

export const APP_TITLE = 'Vademecum Familiare e Patrimoniale';
export const APP_VERSION = 'Vademecum v1.0';

function AppContent() {
  // Richiede Persistent Storage API una sola volta all'avvio dell'app (Parte A)
  usePersistentStorage();
  const [f0LastUpdated, setF0LastUpdated] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('vademecum_indice_data');
      if (saved && saved.trim()) return saved;
    } catch {
      // ignora
    }
    return '05/11/2026';
  });
  const { lastUpdated: f3LastUpdated, touchLastUpdated: touchF3LastUpdated } = useSheetLastUpdated('foglio-3', '05/11/2026');
  const { lastUpdated: f4LastUpdated, touchLastUpdated: touchF4LastUpdated } = useF4LastUpdated();
  const { lastUpdated: f5LastUpdated, touchLastUpdated: touchF5LastUpdated } = useSheetLastUpdated('foglio-5', '05/11/2026');
  const { lastUpdated: f6LastUpdated, touchLastUpdated: touchF6LastUpdated } = useSheetLastUpdated('foglio-6', '05/11/2026');
  const { lastUpdated: f7LastUpdated, touchLastUpdated: touchF7LastUpdated } = useSheetLastUpdated('foglio-7', '05/11/2026');
  const { lastUpdated: f8LastUpdated, touchLastUpdated: touchF8LastUpdated } = useSheetLastUpdated('foglio-8', '05/11/2026');
  const { lastUpdated: f9LastUpdated, touchLastUpdated: touchF9LastUpdated } = useSheetLastUpdated('foglio-9', '05/11/2026');
  const { lastUpdated: f10LastUpdated, touchLastUpdated: touchF10LastUpdated } = useSheetLastUpdated('foglio-10', '05/11/2026');
  const { lastUpdated: f11LastUpdated, touchLastUpdated: touchF11LastUpdated } = useSheetLastUpdated('foglio-11', '05/11/2026');
  const { lastUpdated: f12LastUpdated, touchLastUpdated: touchF12LastUpdated } = useSheetLastUpdated('foglio-12', '05/11/2026');
  const { lastUpdated: f13LastUpdated, touchLastUpdated: touchF13LastUpdated } = useSheetLastUpdated('foglio-13', '05/11/2026');
  const { lastUpdated: f14LastUpdated, touchLastUpdated: touchF14LastUpdated } = useSheetLastUpdated('foglio-14', '05/11/2026');
  const { lastUpdated: f15LastUpdated, touchLastUpdated: touchF15LastUpdated } = useSheetLastUpdated('foglio-15', '05/11/2026');
  const { lastUpdated: f16LastUpdated, touchLastUpdated: touchF16LastUpdated } = useSheetLastUpdated('foglio-16', '05/11/2026');
  const { lastUpdated: f17LastUpdated, touchLastUpdated: touchF17LastUpdated } = useSheetLastUpdated('foglio-17', '05/11/2026');
  const { lastUpdated: f18LastUpdated, touchLastUpdated: touchF18LastUpdated } = useSheetLastUpdated('foglio-18', '05/11/2026');
  const { lastUpdated: f19LastUpdated, touchLastUpdated: touchF19LastUpdated } = useSheetLastUpdated('foglio-19', '05/11/2026');
  const [f21LastUpdated, setF21LastUpdated] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('vademecum_accessi_data');
      if (saved && saved.trim()) return saved;
    } catch {
      // ignora
    }
    return '05/11/2026';
  });

  // Password protection state - default unlocked for work, can be locked when ready
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [savedPassword, setSavedPassword] = useState<string | null>(() => {
    return localStorage.getItem('vademecum_family_password');
  });

  // Sheets data with localStorage caching
  const [sheets, setSheets] = useState<VademecumSheet[]>(() => {
    try {
      const cached = localStorage.getItem('vademecum_sheets_v1');
      if (cached) {
        const parsed = JSON.parse(cached);
        const migratedF0IndiceOrder = localStorage.getItem('vademecum_migrated_f0_indice_order_v3') === '1';
        const migratedF1Details = localStorage.getItem('vademecum_migrated_f1_static_v1') === '1';
        const migratedF3Details = localStorage.getItem('vademecum_migrated_f3_details_v2') === '1';
        const migratedF4Details = localStorage.getItem('vademecum_migrated_f4_details_conto_unico_v3') === '1';
        const migratedF5Details = localStorage.getItem('vademecum_migrated_f5_details_v1') === '1';
        const migratedF6Details = localStorage.getItem('vademecum_migrated_f6_details_v3') === '1';
        const migratedF7Details = localStorage.getItem('vademecum_migrated_f7_details_v2') === '1';
        const migratedF8Details = localStorage.getItem('vademecum_migrated_f8_details_v1') === '1';
        const migratedF9Details = localStorage.getItem('vademecum_migrated_f9_details_v1') === '1';
        const migratedF10Details = localStorage.getItem('vademecum_migrated_f10_details_v1') === '1';
        const migratedF11Details = localStorage.getItem('vademecum_migrated_f11_details_v1') === '1';
        const migratedF12Details = localStorage.getItem('vademecum_migrated_f12_details_v1') === '1';
        const migratedF13Details = localStorage.getItem('vademecum_migrated_f13_details_v1') === '1';
        const migratedF14Details = localStorage.getItem('vademecum_migrated_f14_details_v1') === '1';
        const migratedF15Details = localStorage.getItem('vademecum_migrated_f15_details_v1') === '1';
        const migratedF16Details = localStorage.getItem('vademecum_migrated_f16_details_v1') === '1';
        const migratedF17Details = localStorage.getItem('vademecum_migrated_f17_details_v1') === '1';
        const migratedF18Details = localStorage.getItem('vademecum_migrated_f18_details_v2') === '1';
        const migratedF19Details = localStorage.getItem('vademecum_migrated_f19_details_v3') === '1';
        const migratedF21Details = localStorage.getItem('vademecum_migrated_f21_details_v1') === '1';

        const merged = parsed.map((sheet: VademecumSheet) => {
          const init = INITIAL_SHEETS.find((s) => s.id === sheet.id);
          if (!migratedF0IndiceOrder && init && sheet.id === 'foglio-0') {
            return {
              ...sheet,
              title: init.title,
              subtitle: init.subtitle,
              badge: init.badge,
              summary: init.summary,
              keyInstructions: init.keyInstructions,
              warningNote: init.warningNote,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF1Details && init && sheet.id === 'foglio-1') {
            return {
              ...sheet,
              summary: init.summary,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF3Details && init && sheet.id === 'foglio-3') {
            return {
              ...sheet,
              title: init.title,
              subtitle: init.subtitle,
              badge: init.badge,
              summary: init.summary,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF4Details && init && sheet.id === 'foglio-4') {
            return {
              ...sheet,
              title: init.title,
              summary: init.summary,
              lastUpdated: init.lastUpdated,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF5Details && init && sheet.id === 'foglio-5') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF6Details && init && sheet.id === 'foglio-6') {
            return {
              ...sheet,
              title: init.title,
              subtitle: init.subtitle,
              badge: init.badge,
              summary: init.summary,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF7Details && init && sheet.id === 'foglio-7') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF8Details && init && sheet.id === 'foglio-8') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF9Details && init && sheet.id === 'foglio-9') {
            return {
              ...sheet,
              title: init.title,
              subtitle: init.subtitle,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF10Details && init && sheet.id === 'foglio-10') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF11Details && init && sheet.id === 'foglio-11') {
            return {
              ...sheet,
              summary: init.summary,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF12Details && init && sheet.id === 'foglio-12') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF13Details && init && sheet.id === 'foglio-13') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF14Details && init && sheet.id === 'foglio-14') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF15Details && init && sheet.id === 'foglio-15') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF16Details && init && sheet.id === 'foglio-16') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF17Details && init && sheet.id === 'foglio-17') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF18Details && init && sheet.id === 'foglio-18') {
            return {
              ...sheet,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF19Details && init && sheet.id === 'foglio-19') {
            return {
              ...sheet,
              title: init.title,
              subtitle: init.subtitle,
              summary: init.summary,
              keyInstructions: init.keyInstructions,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          if (!migratedF21Details && init && sheet.id === 'foglio-21') {
            return {
              ...sheet,
              title: init.title,
              subtitle: init.subtitle,
              summary: init.summary,
              keyInstructions: init.keyInstructions,
              warningNote: init.warningNote,
              contentMarkdown: init.contentMarkdown,
              attachments: sheet.attachments || [],
            };
          }
          return {
            ...sheet,
            wittyQuote: sheet.wittyQuote || init?.wittyQuote,
          };
        });
        const cachedIds = new Set(parsed.map((s: VademecumSheet) => s.id));
        const missingSheets = INITIAL_SHEETS.filter((s) => !cachedIds.has(s.id));
        if (!migratedF1Details) {
          localStorage.setItem('vademecum_migrated_f1_static_v1', '1');
        }
        if (!migratedF3Details) {
          localStorage.setItem('vademecum_migrated_f3_details_v2', '1');
        }
        if (!migratedF4Details) {
          localStorage.setItem('vademecum_migrated_f4_details_conto_unico_v3', '1');
        }
        if (!migratedF5Details) {
          localStorage.setItem('vademecum_migrated_f5_details_v1', '1');
        }
        if (!migratedF6Details) {
          localStorage.setItem('vademecum_migrated_f6_details_v3', '1');
        }
        if (!migratedF7Details) {
          localStorage.setItem('vademecum_migrated_f7_details_v2', '1');
        }
        if (!migratedF8Details) {
          localStorage.setItem('vademecum_migrated_f8_details_v1', '1');
        }
        if (!migratedF9Details) {
          localStorage.setItem('vademecum_migrated_f9_details_v1', '1');
        }
        if (!migratedF10Details) {
          localStorage.setItem('vademecum_migrated_f10_details_v1', '1');
        }
        if (!migratedF11Details) {
          localStorage.setItem('vademecum_migrated_f11_details_v1', '1');
        }
        if (!migratedF12Details) {
          localStorage.setItem('vademecum_migrated_f12_details_v1', '1');
        }
        if (!migratedF13Details) {
          localStorage.setItem('vademecum_migrated_f13_details_v1', '1');
        }
        if (!migratedF14Details) {
          localStorage.setItem('vademecum_migrated_f14_details_v1', '1');
        }
        if (!migratedF15Details) {
          localStorage.setItem('vademecum_migrated_f15_details_v1', '1');
        }
        if (!migratedF16Details) {
          localStorage.setItem('vademecum_migrated_f16_details_v1', '1');
        }
        if (!migratedF17Details) {
          localStorage.setItem('vademecum_migrated_f17_details_v1', '1');
        }
        if (!migratedF18Details) {
          localStorage.setItem('vademecum_migrated_f18_details_v2', '1');
        }
        if (!migratedF19Details) {
          localStorage.setItem('vademecum_migrated_f19_details_v3', '1');
        }
        if (!migratedF0IndiceOrder) {
          localStorage.setItem('vademecum_migrated_f0_indice_order_v3', '1');
        }
        if (!migratedF21Details) {
          localStorage.setItem('vademecum_migrated_f21_details_v1', '1');
        }
        const combined = [...merged, ...missingSheets];
        if (!migratedF0IndiceOrder) {
          const orderIndex = new Map(OFFICIAL_SHEET_ORDER.map((id, idx) => [id, idx]));
          return [...combined].sort((a, b) => {
            const idxA = orderIndex.has(a.id) ? (orderIndex.get(a.id) as number) : 999;
            const idxB = orderIndex.has(b.id) ? (orderIndex.get(b.id) as number) : 999;
            return idxA - idxB;
          });
        }
        return combined;
      }
    } catch (e) {
      console.warn('Errore lettura cache fogli:', e);
    }
    return INITIAL_SHEETS;
  });

  // Modification logs (Foglio 8)
  const [modificationLogs, setModificationLogs] = useState<ModificationLog[]>(() => {
    try {
      const cached = localStorage.getItem('vademecum_logs_v1');
      if (cached) {
        const parsed: ModificationLog[] = JSON.parse(cached);
        return parsed.map((log) => {
          if (log.id === 'log-1' && (log.oldVersion === 'PAC figli 450€' || log.oldVersion === 'PAC Famiglia 600€')) {
            return INITIAL_MODIFICATIONS[0];
          }
          return log;
        });
      }
    } catch (e) {
      console.warn('Errore lettura cache log:', e);
    }
    return INITIAL_MODIFICATIONS;
  });

  // Fonte di verità unica per lastUpdated di foglio-3, foglio-4, foglio-5, foglio-6, foglio-7, foglio-8, foglio-9, foglio-10, foglio-11, foglio-12, foglio-13, foglio-14, foglio-15, foglio-16, foglio-17, foglio-18 e foglio-19
  const effectiveSheets = useMemo(
    () =>
      sheets.map((s) =>
        s.id === 'foglio-0'
          ? { ...s, lastUpdated: f0LastUpdated }
          : s.id === 'foglio-3'
          ? { ...s, lastUpdated: f3LastUpdated }
          : s.id === 'foglio-4'
          ? { ...s, lastUpdated: f4LastUpdated }
          : s.id === 'foglio-5'
          ? { ...s, lastUpdated: f5LastUpdated }
          : s.id === 'foglio-6'
          ? { ...s, lastUpdated: f6LastUpdated }
          : s.id === 'foglio-7'
          ? { ...s, lastUpdated: f7LastUpdated }
          : s.id === 'foglio-8'
          ? { ...s, lastUpdated: f8LastUpdated }
          : s.id === 'foglio-9'
          ? { ...s, lastUpdated: f9LastUpdated }
          : s.id === 'foglio-10'
          ? { ...s, lastUpdated: f10LastUpdated }
          : s.id === 'foglio-11'
          ? { ...s, lastUpdated: f11LastUpdated }
          : s.id === 'foglio-12'
          ? { ...s, lastUpdated: f12LastUpdated }
          : s.id === 'foglio-13'
          ? { ...s, lastUpdated: f13LastUpdated }
          : s.id === 'foglio-14'
          ? { ...s, lastUpdated: f14LastUpdated }
          : s.id === 'foglio-15'
          ? { ...s, lastUpdated: f15LastUpdated }
          : s.id === 'foglio-16'
          ? { ...s, lastUpdated: f16LastUpdated }
          : s.id === 'foglio-17'
          ? { ...s, lastUpdated: f17LastUpdated }
          : s.id === 'foglio-18'
          ? { ...s, lastUpdated: f18LastUpdated }
          : s.id === 'foglio-19'
          ? { ...s, lastUpdated: f19LastUpdated }
          : s.id === 'foglio-21'
          ? { ...s, lastUpdated: f21LastUpdated }
          : s
      ),
    [sheets, f0LastUpdated, f3LastUpdated, f4LastUpdated, f5LastUpdated, f6LastUpdated, f7LastUpdated, f8LastUpdated, f9LastUpdated, f10LastUpdated, f11LastUpdated, f12LastUpdated, f13LastUpdated, f14LastUpdated, f15LastUpdated, f16LastUpdated, f17LastUpdated, f18LastUpdated, f19LastUpdated, f21LastUpdated]
  );

  // Navigation and active views
  const [viewMode, setViewMode] = useState<'book' | 'coverA4'>('book');
  const [activeSheetId, setActiveSheetId] = useState<string>('foglio-0');
  const [editingSheet, setEditingSheet] = useState<VademecumSheet | null>(null);
  const [postEditPromptSheet, setPostEditPromptSheet] = useState<VademecumSheet | null>(null);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autoprint') === '1') {
        return false;
      }
      return !localStorage.getItem(ONBOARDING_STORAGE_KEY);
    } catch {
      return false;
    }
  });

  // Automatic migration of legacy documents from localStorage to IndexedDB at startup
  useEffect(() => {
    const runMigration = async () => {
      try {
        const migrated = await migraDocumentiDaLocalStorage();
        if (migrated > 0) {
          showToast(`Migrati ${migrated} documenti su IndexedDB.`);
        }
      } catch (err) {
        console.warn('Errore migrazione documenti all’avvio:', err);
      }
    };
    runMigration();
  }, []);

  // Check URL query parameters (for new tab print, direct sheet opening, or auto-print)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const requestedView = params.get('view');
      const requestedSheetId = params.get('sheetId');
      const autoprint = params.get('autoprint');

      if (requestedView === 'coverA4') {
        setViewMode('coverA4');
      } else if (requestedSheetId) {
        setActiveSheetId(requestedSheetId);
        setViewMode('book');
      }

      if (autoprint === '1') {
        const timer = setTimeout(() => {
          try {
            window.print();
          } catch (e) {
            console.warn('Auto-print error:', e);
          }
        }, 900);
        return () => clearTimeout(timer);
      }
    }
  }, []);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem('vademecum_sheets_v1', JSON.stringify(sheets));
    } catch (e) {
      console.warn('Errore salvataggio fogli in cache:', e);
    }
  }, [sheets]);

  useEffect(() => {
    try {
      localStorage.setItem('vademecum_logs_v1', JSON.stringify(modificationLogs));
    } catch (e) {
      console.warn('Errore salvataggio log in cache:', e);
    }
  }, [modificationLogs]);

  const showToast = (message: string) => {
    setFeedbackToast(message);
    setTimeout(() => {
      setFeedbackToast(null);
    }, 4000);
  };

  // Password actions
  const handleSetPassword = (newPass: string) => {
    setSavedPassword(newPass);
    localStorage.setItem('vademecum_family_password', newPass);
    showToast('Password segreta di famiglia registrata con successo.');
  };

  const handleUnlock = () => {
    setIsLocked(false);
  };

  const handleLockApp = () => {
    setIsLocked(true);
  };

  // Sheet updates
  const handleSaveSheet = (updatedSheet: VademecumSheet, newLog?: ModificationLog) => {
    let sheetToSave = updatedSheet;
    if (updatedSheet.id === 'foglio-3') {
      const dynamicToday = touchF3LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-4') {
      const dynamicToday = touchF4LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-5') {
      const dynamicToday = touchF5LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-6') {
      const dynamicToday = touchF6LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-7') {
      const dynamicToday = touchF7LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-8') {
      const dynamicToday = touchF8LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-9') {
      const dynamicToday = touchF9LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-10') {
      const dynamicToday = touchF10LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-11') {
      const dynamicToday = touchF11LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-12') {
      const dynamicToday = touchF12LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-13') {
      const dynamicToday = touchF13LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-14') {
      const dynamicToday = touchF14LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-15') {
      const dynamicToday = touchF15LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-16') {
      const dynamicToday = touchF16LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-17') {
      const dynamicToday = touchF17LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-18') {
      const dynamicToday = touchF18LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    } else if (updatedSheet.id === 'foglio-19') {
      const dynamicToday = touchF19LastUpdated();
      sheetToSave = { ...updatedSheet, lastUpdated: dynamicToday };
    }

    setSheets((prev) =>
      prev.map((s) => (s.id === sheetToSave.id ? sheetToSave : s))
    );

    if (newLog) {
      setModificationLogs((prev) => [newLog, ...prev]);
      showToast(`Modifica salvata e registrata su Foglio 8.`);
    } else {
      showToast(`Foglio "${sheetToSave.title}" aggiornato.`);
    }

    // Always propose printing both the updated sheet AND the newly updated cover
    setPostEditPromptSheet(sheetToSave);
  };

  // Attachment operations
  const handleAddAttachment = (sheetId: string, attachment: SheetAttachment) => {
    setSheets((prev) =>
      prev.map((s) => {
        if (s.id === sheetId) {
          return {
            ...s,
            attachments: [attachment, ...s.attachments],
          };
        }
        return s;
      })
    );
    showToast(`Documento PDF "${attachment.name}" allegato al foglio.`);
  };

  const handleRemoveAttachment = (sheetId: string, attachmentId: string) => {
    setSheets((prev) =>
      prev.map((s) => {
        if (s.id === sheetId) {
          return {
            ...s,
            attachments: s.attachments.filter((a) => a.id !== attachmentId),
          };
        }
        return s;
      })
    );
    showToast('Allegato rimosso.');
  };

  const handleAddModificationLog = (log: ModificationLog) => {
    setModificationLogs((prev) => [log, ...prev]);
    showToast('Nuova riga registrata nel Foglio 8.');
  };

  // Export full archive backup (JSON)
  const handleExportBackup = () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      sheets,
      modificationLogs,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_faldone_vademecum_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup completo dell\'archivio scaricato sul tuo dispositivo.');
  };

  // Import full archive backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.sheets && Array.isArray(parsed.sheets)) {
          setSheets(parsed.sheets);
          if (parsed.modificationLogs) {
            setModificationLogs(parsed.modificationLogs);
          }
          showToast('Archivio ripristinato con successo dal backup!');
        } else {
          showToast('File di backup non valido.');
        }
      } catch (err) {
        showToast('Errore durante la lettura del file di backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCompleteOnboarding = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // ignora
    }
    setShowOnboarding(false);
    setViewMode('book');
    setActiveSheetId('foglio-0');
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  };

  // If locked, render the secret family password gateway
  if (isLocked) {
    return (
      <PasswordLock
        onUnlock={handleUnlock}
        savedPasswordHash={savedPassword}
        onSetPassword={handleSetPassword}
      />
    );
  }

  // Show 3-step static onboarding only on first launch
  if (showOnboarding) {
    return <Onboarding onComplete={handleCompleteOnboarding} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white relative flex flex-col">
      {/* Toast Notification */}
      {feedbackToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-amber-300 border border-slate-700 px-4 py-3 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 print:hidden">
          <span>✓</span>
          <span>{feedbackToast}</span>
        </div>
      )}

      {/* View Switcher: Book vs Cover A4 */}
      <div className="flex-1">
        {viewMode === 'coverA4' ? (
          <CoverA4
            sheets={effectiveSheets}
            onBackToBook={() => setViewMode('book')}
            onSelectSheetFromIndex={(sheetId) => {
              setActiveSheetId(sheetId);
              setViewMode('book');
            }}
            appUrl={typeof window !== 'undefined' ? window.location.origin : undefined}
          />
        ) : (
          <BookViewer
            sheets={effectiveSheets}
            activeSheetId={activeSheetId}
            onSelectSheet={(id) => setActiveSheetId(id)}
            onOpenCoverA4={() => setViewMode('coverA4')}
            onLockApp={handleLockApp}
            onEditSheet={(sheet) => setEditingSheet(sheet)}
            onAddAttachment={handleAddAttachment}
            onRemoveAttachment={handleRemoveAttachment}
            modificationLogs={modificationLogs}
            onAddModificationLog={handleAddModificationLog}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
            onF0DateChange={(newDate) => setF0LastUpdated(newDate)}
            onF18DocumentChange={() => touchF18LastUpdated()}
            onF21DateChange={(newDate) => setF21LastUpdated(newDate)}
          />
        )}
      </div>

      {/* Edit Sheet Modal */}
      {editingSheet && (
        <EditSheetModal
          sheet={editingSheet}
          onClose={() => setEditingSheet(null)}
          onSave={handleSaveSheet}
        />
      )}

      {/* Post-Edit Proposal Modal: Stampa sia il foglio modificato che la nuova copertina */}
      {postEditPromptSheet && (
        <PostEditPrintPromptModal
          sheet={postEditPromptSheet}
          onClose={() => setPostEditPromptSheet(null)}
          onGoToCover={() => {
            setPostEditPromptSheet(null);
            setViewMode('coverA4');
          }}
          appUrl={typeof window !== 'undefined' ? window.location.origin : undefined}
        />
      )}

      {/* Footer globale con versione app (visibile sia a schermo che in stampa) */}
      <footer className="w-full py-2.5 px-4 text-center text-[11px] font-medium text-slate-400 print:text-slate-500 border-t border-slate-200/70 print:border-slate-300 bg-slate-100 print:bg-white">
        {APP_VERSION}
      </footer>

      <PWAInstallBanner />
      <OfflineIndicator />
      <ScrollToTopButton />
    </div>
  );
}

export default function App() {
  const [resetKey, setResetKey] = useState(0);

  // Assicura titolo della scheda e favicon SVG anche lato client
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = APP_TITLE;
    let faviconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!faviconLink) {
      faviconLink = document.createElement('link');
      faviconLink.rel = 'icon';
      document.head.appendChild(faviconLink);
    }
    faviconLink.type = 'image/svg+xml';
    faviconLink.href = '/favicon.svg';
  }, []);

  // Registrazione del Service Worker PWA per funzionamento offline
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    const registerServiceWorker = () => {
      navigator.serviceWorker
        .register('/sw.js')
        .catch((error) => {
          console.warn(
            '[Vademecum PWA] Registrazione Service Worker non riuscita:',
            error
          );
        });
    };

    if (document.readyState === 'complete') {
      registerServiceWorker();
      return;
    }

    window.addEventListener('load', registerServiceWorker, { once: true });
    return () => window.removeEventListener('load', registerServiceWorker);
  }, []);

  const handleGoToIndex = () => {
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete('view');
        url.searchParams.delete('autoprint');
        url.searchParams.set('sheetId', 'foglio-0');
        window.history.replaceState({}, '', url.toString());
        window.scrollTo(0, 0);
      } catch {
        // Ignora eventuali errori di manipolazione URL/history
      }
    }
    setResetKey((prev) => prev + 1);
  };

  return (
    <ErrorBoundary onGoToIndex={handleGoToIndex}>
      <AppContent key={resetKey} />
    </ErrorBoundary>
  );
}
