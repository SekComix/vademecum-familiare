export interface SheetAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string; // Base64 data for PDF/image storage
  uploadedAt: string;
}

export interface ModificationLog {
  id: string;
  date: string;
  sheetNumber: string;
  oldVersion: string;
  newVersion: string;
  reason: string;
  signature: string;
}

export interface VademecumSheet {
  id: string;
  number: string; // e.g. "Foglio 0", "Foglio 1", "Foglio 2"
  title: string;
  subtitle?: string;
  lastUpdated: string;
  badge?: string;
  category: 'regole' | 'finanza' | 'assicurazioni' | 'famiglia' | 'legale';
  contentMarkdown: string;
  summary: string;
  keyInstructions?: string[];
  warningNote?: string;
  wittyQuote?: string; // Frase spiritosa / rassicurante per sdrammatizzare
  attachments: SheetAttachment[];
  isLocked?: boolean;
}

export interface AppConfig {
  appTitle: string;
  familyHolder: string;
  wifeName: string;
  appUrl: string;
  hasCustomPassword: boolean;
  passwordHash?: string; // or stored secret string
}
