// Raccolta di frasi spiritose, calde e rassicuranti per stemperare i momenti cupi
// e strappare un sorriso alla famiglia, mantenendo la serenità terrena e la speranza cristiana.

export interface WittyQuoteItem {
  id: number;
  text: string;
  suggestedSheet?: string;
  note?: string;
}

export const DEFAULT_COVER_QUOTE = "Non è un addio, è un... 'ho già pensato io a tutto'.";

export const DEFAULT_SPIRITUAL_NOTE = 
  "La vita terrena è bellissima, ma anche l'Aldilà ci riserva cose meravigliose: sorridete, lassù c'è Chi ha già preparato il posto migliore per noi!";

export const FAMILY_WITTY_QUOTES: WittyQuoteItem[] = [
  {
    id: 1,
    text: "Istruzioni per l'uso. Leggere attentamente prima dell'addio.",
    suggestedSheet: "Foglio 0",
    note: "Perfetta per l'indice e le regole d'oro"
  },
  {
    id: 2,
    text: "Spoiler finale: alla fine non ci sono più. Ma ho lasciato tutto in perfetto ordine.",
    suggestedSheet: "Foglio 1",
    note: "Ideale per il quadro patrimoniale"
  },
  {
    id: 3,
    text: "Non è un addio, è un... 'ho già pensato io a tutto'.",
    suggestedSheet: "Copertina",
    note: "Motto ufficiale per la copertina del Faldone"
  },
  {
    id: 4,
    text: "Aprire solo in caso di mia assenza prolungata. Molto prolungata.",
    suggestedSheet: "Foglio 2",
    note: "Perfetta per i conti deposito e il conto No-Touch"
  },
  {
    id: 5,
    text: "Dentro: la mia vita, i miei segreti e dove ho messo le password... oltre alla firma disgiunta!",
    suggestedSheet: "Foglio 13",
    note: "Per i rapporti bancari e le deleghe"
  },
  {
    id: 6,
    text: "Manuale di sopravvivenza senza di me. Edizione limitata: premio pagato, ora incassate voi con un sorriso!",
    suggestedSheet: "Foglio 3",
    note: "Per le polizze vita TCM"
  },
  {
    id: 7,
    text: "Se stai leggendo questo, io sono in ferie permanenti. Tu mettiti comodo e lascia lavorare l'interesse composto.",
    suggestedSheet: "Foglio 4",
    note: "Per i PAC azionari ed ETF su Directa"
  },
  {
    id: 8,
    text: "Cose serie dette con leggerezza. Come ho sempre vissuto: se la borsa crolla, respira a fondo e aspetta che risalga.",
    suggestedSheet: "Foglio 5",
    note: "Per il protocollo di gestione del rischio"
  },
  {
    id: 9,
    text: "Da maneggiare con cura: contiene una vita intera (e una procura per evitarvi avvocati e code).",
    suggestedSheet: "Foglio 9",
    note: "Per la procura notarile per incapacità"
  },
  {
    id: 10,
    text: "P.S. Avevo ragione io. Sempre. Trovi le prove qui dentro... e se cambi qualcosa, scrivilo qui con data e firma!",
    suggestedSheet: "Foglio 8",
    note: "Per il modulo di sostituzione e log modifiche"
  },
  {
    id: 11,
    text: "Amore mio, prenditi 90 giorni di respiro prima di qualsiasi decisione: da lassù continuo a fare il tifo per te.",
    suggestedSheet: "Foglio 6",
    note: "Istruzioni affettuose per la moglie"
  },
  {
    id: 12,
    text: "Anche dall'Aldilà vi lascio lo scadenzario mese per mese: così non potrete dire che non vi avevo avvisato!",
    suggestedSheet: "Foglio 7",
    note: "Per il calendario operativo annuale"
  },
  {
    id: 13,
    text: "Chi trova un testamento chiaro trova un tesoro: niente discussioni, solo affetto, pace e serenità.",
    suggestedSheet: "Foglio 10",
    note: "Per i testamenti e l'usufrutto"
  },
  {
    id: 14,
    text: "Un solo appuntamento, tre atti in un colpo solo e preventivo concordato. Anche con il notaio ho pensato al vostro portafoglio!",
    suggestedSheet: "Foglio 11",
    note: "Per l'appuntamento dal notaio"
  },
  {
    id: 15,
    text: "Scritto a mano con il cuore e con affetto sincero: le mie ultime volontà terrene in attesa di rivederci lassù.",
    suggestedSheet: "Foglio 12",
    note: "Per il testamento olografo"
  },
  {
    id: 16,
    text: "Due mutui, zero ansia: la banca ha i suoi contratti, ma noi abbiamo il nostro cuscinetto. Sorridete alla vita!",
    suggestedSheet: "Foglio 14",
    note: "Per la gestione mutui e garanti"
  }
];
