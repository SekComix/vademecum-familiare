/**
 * Modello di sicurezza a doppia chiave per i QR Adesivi Riservati.
 *
 * ARCHITETTURA DI SICUREZZA (PROTOTIPO -> PRODUZIONE):
 * 1. Il QR Code fisico stampato sul santino contiene ESCLUSIVAMENTE un `token` UUID anonimo.
 *    Nessun nome, PIN o messaggio è mai codificato dentro il QR stesso.
 * 2. Il PIN scelto per ogni destinatario non viene MAI salvato in chiaro: viene sottoposto
 *    ad hashing crittografico SHA-256 tramite Web Crypto API (`crypto.subtle.digest`).
 * 3. In fase di scansione (`ScannerQR.tsx`), servono ENTRAMBI:
 *    - Token univoco (dal QR)
 *    - Nome destinatario + PIN corrispondente (verifica doppia chiave)
 * 4. FALLBACK ELEGANTE: se uno qualsiasi dei parametri non coincide, non viene mostrato alcun
 *    messaggio d'errore o avviso di blocco, bensì il saluto pubblico del Manifesto "Inno alla Vita".
 *
 * INTEGRAZIONE BACKEND REALE (FUTURA):
 * - Sostituire `localStorage` con chiamate HTTPS autenticate verso un database cifrato (es. Cloud SQL / Firestore).
 * - L'hashing e la verifica PIN + rate-limiting vanno spostati lato server (es. Argon2id / bcrypt + salt per record),
 *   restituendo il messaggio confidenziale dal backend solo dopo verifica positiva della doppia chiave.
 */

export const STORAGE_KEY_QR_RECIPIENTS = 'vademecum_qr_recipients';

export interface QRRecipient {
  id: string;
  /** Token UUID univoco racchiuso nel QR Code (nessun dato personale nel payload QR) */
  token: string;
  /** Nome o ruolo segnaposto del destinatario (es. "Figlio 1") */
  nome: string;
  /** Digest esadecimale SHA-256 del PIN personale (mai salvato in chiaro) */
  pinHash: string;
  /** Messaggio confidenziale riservato a questo destinatario */
  messaggio: string;
  /** Data di creazione o aggiornamento (GG/MM/AAAA) */
  createdAt: string;
  /** Indica se il destinatario è un record dimostrativo precaricato */
  isDemo?: boolean;
}

/**
 * Calcola l'hash SHA-256 esadecimale di una stringa (es. PIN utente)
 * usando l'API crittografica nativa del browser (`crypto.subtle.digest`).
 */
export async function hashPinSha256(pin: string): Promise<string> {
  const normalized = pin.trim();
  const encoder = new TextEncoder();
  const data = encoder.encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Genera un UUID v4 sicuro (con fallback per contesti legacy).
 */
export function generateUniqueToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Dati mock iniziali per il prototipo (nessun dato personale reale).
 * I `pinHash` sono digest SHA-256 autentici dei PIN dimostrativi:
 * - Figlio 1 -> PIN demo: "1234"
 * - Figlio 2 -> PIN demo: "5678"
 * - Amico Intimo -> PIN demo: "9012"
 */
export const DEFAULT_MOCK_RECIPIENTS: QRRecipient[] = [
  {
    id: 'qr-mock-1',
    token: '8a4b2c10-6e9f-4a3d-9b11-111111110001',
    nome: 'Figlio 1',
    pinHash: '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4', // SHA-256("1234")
    messaggio:
      'Caro [FIGLIO 1], se stai leggendo queste righe riservate sai già quanto sia stato fiero di vederti crescere curioso e leale. Ricordati sempre di prenderti cura di tua madre e di non rimandare mai un viaggio o una risata insieme a tuo fratello. Con tutto il mio amore.',
    createdAt: '14/11/2026',
    isDemo: true
  },
  {
    id: 'qr-mock-2',
    token: '3f7d9e21-1c4a-4b88-8d22-222222220002',
    nome: 'Figlio 2',
    pinHash: 'f8638b979b2f4f793ddb6dbd197e0ee25a7a6ea32b0ae22f5e3c5d119d839e75', // SHA-256("5678")
    messaggio:
      'Caro [FIGLIO 2], questa è la nostra piccola stanza segreta. La tua energia e la tua ironia hanno reso ogni giornata più leggera. Continua a inseguire le tue passioni senza paura di sbagliare e fai un brindisi anche per me alla prima occasione!',
    createdAt: '14/11/2026',
    isDemo: true
  },
  {
    id: 'qr-mock-3',
    token: 'c91e5a04-9d2b-47c0-a533-333333330003',
    nome: 'Amico Intimo',
    pinHash: '8cce10345c5e1de90d277b9869465f5972b828afbbbfd7ef08b1d835eedee993', // SHA-256("9012")
    messaggio:
      'Vecchio compagno di avventure, grazie per tutte le chiacchierate notturne, le sfide assurde e la tua presenza costante nei momenti veri. Ordina una birra al nostro solito posto, brindiamo alla strada fatta insieme!',
    createdAt: '14/11/2026',
    isDemo: true
  }
];

export function loadQRRecipients(): QRRecipient[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QR_RECIPIENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Errore lettura vademecum_qr_recipients da localStorage:', err);
  }
  return DEFAULT_MOCK_RECIPIENTS;
}
