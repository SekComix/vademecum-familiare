import React, { useState, useEffect } from 'react';
import {
  LifeBuoy,
  AlertOctagon,
  HeartPulse,
  PhoneCall,
  CheckCircle2,
  Ban,
  Clock,
  FileText,
  Printer,
  ShieldAlert,
  BookOpen,
  ChevronRight,
  ArrowUp,
  ListChecks,
  X
} from 'lucide-react';

export interface PassoEmergenzaStatico {
  numero: 1 | 2 | 3;
  orizzonte: string;
  riepilogoBreve: string;
  titolo: string;
  cosaFare: string[];
  cosaNonFare: string[];
  contatti: {
    etichetta: string;
    valore: string;
  }[];
}

export interface ScenarioEmergenzaStatico {
  id:
    | 'decesso_padre'
    | 'decesso_madre'
    | 'decesso_entrambi'
    | 'incapacita_padre'
    | 'incapacita_madre'
    | 'incapacita_entrambi';
  anchorId: string;
  numero: 1 | 2 | 3 | 4 | 5 | 6;
  categoria: 'decesso' | 'incapacita';
  critico?: boolean;
  etichettaIndice: string;
  titolo: string;
  destinatari: string;
  badge: string;
  messaggioRassicurante: string;
  fogliUtili: string[];
  passi: PassoEmergenzaStatico[];
}

export interface SOSEmergenzaProps {
  className?: string;
}

/**
 * Configurazione statica completa dei 6 scenari di emergenza familiare.
 * Tutti i contatti usano solo numeri generici/istituzionali o segnaposto anonimi
 * (nessun dato personale reale nel codice).
 */
export const SCENARI_EMERGENZA: ScenarioEmergenzaStatico[] = [
  // =========================================================================
  // SCENARIO 1: DECESSO DEL PADRE
  // =========================================================================
  {
    id: 'decesso_padre',
    anchorId: 'scenario-decesso-padre',
    numero: 1,
    categoria: 'decesso',
    etichettaIndice: 'Decesso del padre',
    titolo: 'Scenario 1: Decesso del padre',
    destinatari: 'Guida per la moglie e i figli',
    badge: 'Decesso Padre • Primi 30 Giorni',
    messaggioRassicurante:
      'Fai un respiro profondo. Non devi risolvere tutto oggi: segui questi 3 passi con calma, uno alla volta. Tutto è già stato predisposto per proteggere la famiglia.',
    fogliUtili: [
      'Foglio 2 (Conti deposito e cuscinetto mutui)',
      'Foglio 3 (Polizze TCM)',
      'Foglio 4 (PAC Directa)',
      'Foglio 6 (Istruzioni per la moglie)',
      'Foglio 10 (Testamenti)',
      'Foglio 11 (Istruzioni per il notaio)',
      'Foglio 14 (Mutui)',
      'Foglio 15 (Manifesto)',
      'Foglio 18 (Archivio PDF)',
      'Foglio 21 (Accessi e contatti)'
    ],
    passi: [
      {
        numero: 1,
        orizzonte: 'Giorno 1-3',
        riepilogoBreve:
          'Apri sinistro TCM con Genertel, avvisa la banca per la continuità dei mutui, consegna il Foglio 15 alle Onoranze Funebri e non toccare Directa.',
        titolo: 'Giorno 1-3 — Azioni immediate e chiamate prioritarie',
        cosaFare: [
          'Chiama Genertel per aprire la segnalazione sinistro sulla polizza TCM del padre (vedi Foglio 3 e copia PDF nel Foglio 18).',
          'Contatta la banca principale comunicando l’evento e verificando che le rate dei 2 mutui restino regolarmente coperte.',
          'Consegna alle Onoranze Funebri il Foglio 15 (Manifesto "Inno alla Vita") con le indicazioni sulla cerimonia.',
          'Richiedi più copie conformi del certificato di morte (serviranno per assicurazione, banca, Directa e notaio).'
        ],
        cosaNonFare: [
          'NON toccare il conto Directa e NON vendere ETF o titoli: evita scelte emotive o errori fiscali.',
          'NON chiudere conti correnti dove sono domiciliati gli addebiti SDD dei mutui.',
          'NON firmare rinunce o accordi economici affrettati prima di parlare con il notaio indicato.'
        ],
        contatti: [
          { etichetta: 'Genertel Sinistri TCM', valore: '800 20 20 20 • Polizza [NUMERO POLIZZA]' },
          { etichetta: 'Banca Principale', valore: '[NOME CONTATTO BANCA] • Tel. [NUMERO DI TELEFONO]' }
        ]
      },
      {
        numero: 2,
        orizzonte: 'Giorno 15',
        riepilogoBreve:
          'Verifica copertura CPI sui 2 mutui (F6 Passo 0 e F14), avvia eventuali pratiche Directa e raccogli gli estratti conto alla data dell’evento.',
        titolo: 'Giorno 15 — Verifica CPI mutui e avvio pratiche',
        cosaFare: [
          'Chiudi la verifica della copertura assicurativa CPI sui 2 mutui residui (consulta il Foglio 6 Passo 0 e il Foglio 14 per le differenze tra Mutuo 1 e Mutuo 2).',
          'Verifica la situazione del dossier Directa (intestato alla madre, Foglio 4) e invia a successioni@directa.it solo l’eventuale documentazione richiesta per posizioni cointestate o personali.',
          'Controlla tutti i contratti nell’Archivio Documenti (Foglio 18) e richiedi gli estratti conto bancari alla data dell’evento.'
        ],
        cosaNonFare: [
          'NON lasciare insoluta nessuna rata dei mutui: utilizza la liquidità del cuscinetto mutui (Foglio 2) in attesa degli indennizzi.',
          'NON dimenticare di conservare ricevute di spese funerarie e sanitarie utili alla successione.'
        ],
        contatti: [
          { etichetta: 'Ufficio Mutui Banca', valore: '[NOME BANCA] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Directa SIM (se necessario)', valore: 'successioni@directa.it • Tel. 011 0885111' }
        ]
      },
      {
        numero: 3,
        orizzonte: 'Giorno 30',
        riepilogoBreve:
          'Appuntamento dal notaio con Foglio 10 e Foglio 11, avvio dichiarazione di successione (entro 12 mesi) e voltura utenze.',
        titolo: 'Giorno 30 — Apertura della successione dal notaio indicato',
        cosaFare: [
          'Prenota l’appuntamento con il notaio indicato portando il Foglio 10 (Testamenti) e la checklist del Foglio 11.',
          'Avvia la dichiarazione di successione all’Agenzia delle Entrate (scadenza legale entro 12 mesi dalla data dell’evento).',
          'Verifica con il notaio la pubblicazione dell’eventuale testamento e il passaggio dei beni, quindi registra ogni decisione sul Foglio 8.'
        ],
        cosaNonFare: [
          'NON affidarti a procedure fai-da-te: la presenza di due mutui e polizze richiede il coordinamento dello studio notarile.',
          'NON trascurare la voltura delle utenze domestiche e dei contratti principali.'
        ],
        contatti: [
          { etichetta: 'Studio Notarile', valore: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Consulente / Commercialista', valore: '[NOME CONSULENTE] • Tel. [NUMERO DI TELEFONO]' }
        ]
      }
    ]
  },

  // =========================================================================
  // SCENARIO 2: DECESSO DELLA MADRE
  // =========================================================================
  {
    id: 'decesso_madre',
    anchorId: 'scenario-decesso-madre',
    numero: 2,
    categoria: 'decesso',
    etichettaIndice: 'Decesso della madre',
    titolo: 'Scenario 2: Decesso della madre',
    destinatari: 'Guida per il marito e i figli',
    badge: 'Decesso Madre • Primi 30 Giorni',
    messaggioRassicurante:
      'Fai un respiro profondo. Il patrimonio mobiliare (Directa e conti deposito) è intestato alla madre ed entrerà ordinatamente in successione: segui i 3 passi senza fretta.',
    fogliUtili: [
      'Foglio 2 (Conti deposito)',
      'Foglio 3 (Polizza A TCM 200.000 €)',
      'Foglio 4 (PAC Directa)',
      'Foglio 6 (Istruzioni successorie)',
      'Foglio 10 (Testamenti)',
      'Foglio 11 (Istruzioni per il notaio)',
      'Foglio 14 (Mutui)',
      'Foglio 15 (Manifesto)',
      'Foglio 18 (Archivio PDF)',
      'Foglio 21 (Accessi e contatti)'
    ],
    passi: [
      {
        numero: 1,
        orizzonte: 'Giorno 1-3',
        riepilogoBreve:
          'Attiva Genertel Polizza A (200.000 €), recupera documenti dall’Archivio (F18), consegna il Foglio 15 e non vendere ETF su Directa.',
        titolo: 'Giorno 1-3 — Proteggere la famiglia e attivare la Polizza A',
        cosaFare: [
          'Attiva Genertel Polizza A (tel. 800 20 20 20) per la liquidazione del capitale assicurato di 200.000 € (vedi Foglio 3).',
          'Recupera i documenti principali dall’Archivio Documenti (Foglio 18): Polizza A, atto di matrimonio, codici fiscali e contratti mutui.',
          'Consegna il Foglio 15 (Manifesto) alle Onoranze Funebri e richiedi più copie conformi del certificato di morte.'
        ],
        cosaNonFare: [
          'NON vendere ETF né tentare di disinvestire su Directa: il conto e il conto deposito entrano in blocco successorio, è normale.',
          'NON firmare rinunce o procure senza aver prima sentito il notaio.'
        ],
        contatti: [
          { etichetta: 'Genertel Sinistri (Polizza A)', valore: '800 20 20 20 • Polizza [NUMERO POLIZZA A]' },
          { etichetta: 'Banca Principale', valore: '[NOME CONTATTO BANCA] • Tel. [NUMERO DI TELEFONO]' }
        ]
      },
      {
        numero: 2,
        orizzonte: 'Giorno 15',
        riepilogoBreve:
          'Verifica CPI sui mutui (F6 Passo 0 / F14), avvia la pratica Directa (successioni@directa.it) e destina l’indennizzo Polizza A ai mutui.',
        titolo: 'Giorno 15 — Successione Directa, CPI e copertura mutui',
        cosaFare: [
          'Verifica la copertura CPI sui mutui (Foglio 6 Passo 0) e controlla i contratti mutui nell’Archivio Documenti (Foglio 18).',
          'Invia a successioni@directa.it il certificato di morte e i dati per avviare la pratica di successione del conto titoli (Foglio 4).',
          'Accantona l’indennizzo della Polizza A (200.000 €) per estinguere o mettere in sicurezza i 2 mutui (Foglio 14).'
        ],
        cosaNonFare: [
          'NON usare l’indennizzo della Polizza A per spese correnti: la priorità assoluta sono i mutui.',
          'NON forzare operazioni sui conti intestati alla madre durante il blocco successorio.'
        ],
        contatti: [
          { etichetta: 'Successioni Directa SIM', valore: 'successioni@directa.it • Tel. 011 0885111' },
          { etichetta: 'Ufficio Mutui Banca', valore: '[NOME BANCA] • Tel. [NUMERO DI TELEFONO]' }
        ]
      },
      {
        numero: 3,
        orizzonte: 'Giorno 30',
        riepilogoBreve:
          'Appuntamento dal notaio (F10 / F11) per la successione entro 12 mesi, chiusura pratica Directa/conti e valutazione del PAC con i figli.',
        titolo: 'Giorno 30 — Notaio, successione e ripartenza',
        cosaFare: [
          'Fissa appuntamento con il notaio indicato (Foglio 11) per la successione testamentaria (Foglio 10) e la dichiarazione entro 12 mesi all’Agenzia delle Entrate.',
          'Verifica con il notaio la chiusura della pratica su Directa e sui conti deposito (Foglio 2).',
          'Valuta con calma insieme ai figli se proseguire il PAC dopo la chiusura della successione e annota ogni decisione sul Foglio 8.'
        ],
        cosaNonFare: [
          'NON gestire la successione in autonomia senza il notaio.',
          'NON lasciare utenze domestiche e contratti intestati alla defunta.'
        ],
        contatti: [
          { etichetta: 'Studio Notarile', valore: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Consulente / Commercialista', valore: '[NOME CONSULENTE] • Tel. [NUMERO DI TELEFONO]' }
        ]
      }
    ]
  },

  // =========================================================================
  // SCENARIO 3: DECESSO DI ENTRAMBI I GENITORI (CRITICO — GUIDA PER I FIGLI)
  // =========================================================================
  {
    id: 'decesso_entrambi',
    anchorId: 'scenario-decesso-entrambi',
    numero: 3,
    categoria: 'decesso',
    critico: true,
    etichettaIndice: 'Decesso di entrambi i genitori',
    titolo: 'Scenario 3: Decesso di entrambi i genitori',
    destinatari: 'SCENARIO CRITICO — Guida chiara per i figli',
    badge: 'Critico • Entrambi i Genitori • Primi 30 Giorni',
    messaggioRassicurante:
      'Questo è il momento più difficile, ma non siete soli e non dovete fare tutto da soli: affidatevi subito al notaio, al consulente di famiglia e alla banca indicati qui sotto. Nessuna vendita affrettata: prendetevi il tempo necessario.',
    fogliUtili: [
      'Foglio 18 (Archivio PDF — TUTTI i documenti e polizze)',
      'Foglio 21 (Link ai conti e busta sigillata password)',
      'Foglio 10 (Testamenti di entrambi)',
      'Foglio 11 (Istruzioni per il notaio)',
      'Foglio 3 (Polizze TCM)',
      'Foglio 14 (Mutui residui)',
      'Foglio 2 (Conti deposito)',
      'Foglio 4 (PAC Directa)',
      'Foglio 15 (Manifesto)',
      'Foglio 8 (Log modifiche)'
    ],
    passi: [
      {
        numero: 1,
        orizzonte: 'Giorno 1-3',
        riepilogoBreve:
          'Chiamate subito Notaio, Consulente/Commercialista, Banca e Genertel; recuperate il faldone fisico, Foglio 18 e busta sigillata del Foglio 21; non vendete nulla.',
        titolo: 'Giorno 1-3 — Chi chiamare subito e dove trovare i documenti',
        cosaFare: [
          'Chiamate subito il Notaio di riferimento ([NOME NOTAIO]) e il Consulente/Commercialista di famiglia ([NOME CONSULENTE]): vi guideranno in ogni passo senza farvi commettere errori.',
          'Recuperate subito i documenti essenziali: (1) questo Faldone cartaceo, (2) l’Archivio PDF nel Foglio 18 (polizze, mutui, atti), (3) la busta cartacea sigillata abbinata al Foglio 21 (contatti e accessi), (4) i Testamenti indicati nel Foglio 10.',
          'Chiamate Genertel (800 20 20 20) per aprire le pratiche sinistro sulle polizze TCM di entrambi i genitori (Foglio 3) e avvisate la banca principale ([NOME CONTATTO BANCA]).',
          'Consegnate il Foglio 15 (Manifesto) alle Onoranze Funebri e richiedete numerose copie conformi dei certificati di morte di entrambi.'
        ],
        cosaNonFare: [
          'NON vendete ETF, titoli su Directa, oro o immobili: in un momento di shock non si prendono mai decisioni finanziarie definitive.',
          'NON firmate rinunce, deleghe, accettazioni o accordi con banche, parenti o intermediari prima di aver incontrato il notaio.',
          'NON prelevate contanti o somme dai conti dei genitori usando le loro carte o credenziali: i conti entrano in successione e ogni operazione va fatta legalmente tramite banca e notaio.'
        ],
        contatti: [
          { etichetta: 'Notaio di Riferimento (priorità 1)', valore: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Consulente / Commercialista', valore: '[NOME CONSULENTE] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Genertel Sinistri TCM', valore: '800 20 20 20 • Polizze [NUMERO POLIZZA A / B]' },
          { etichetta: 'Banca Principale', valore: '[NOME CONTATTO BANCA] • Tel. [NUMERO DI TELEFONO]' }
        ]
      },
      {
        numero: 2,
        orizzonte: 'Giorno 15',
        riepilogoBreve:
          'Incontro con banca e consulente per congelamento regolare mutui/CPI (F14), avvio pratica Directa (successioni@directa.it) e inventario completo dei beni.',
        titolo: 'Giorno 15 — Inventario documenti, mutui e pratica Directa',
        cosaFare: [
          'Con il supporto del notaio e del consulente, verificate presso la banca la copertura CPI e la sospensione/copertura delle rate dei 2 mutui (Foglio 14 e Foglio 6), utilizzando gli indennizzi TCM (Foglio 3) per estinguerli.',
          'Inviate a successioni@directa.it la comunicazione ufficiale di decesso con i documenti richiesti per bloccare e censire correttamente il dossier titoli (Foglio 4).',
          'Raccogliete tutti gli estratti conto, certificati di saldo e contratti presenti nel Foglio 18 (Archivio PDF) e nella lista siti del Foglio 21 per consegnare un quadro ordinato al notaio.'
        ],
        cosaNonFare: [
          'NON disinvestite il portafoglio Directa appena sbloccato senza prima un piano condiviso tra fratelli e consulente.',
          'NON ignorate comunicazioni di banca o assicurazione: tenete un’unica cartella cronologica con tutte le email e ricevute.'
        ],
        contatti: [
          { etichetta: 'Successioni Directa SIM', valore: 'successioni@directa.it • Tel. 011 0885111' },
          { etichetta: 'Ufficio Mutui & Successioni Banca', valore: '[NOME BANCA] • Tel. [NUMERO DI TELEFONO]' }
        ]
      },
      {
        numero: 3,
        orizzonte: 'Giorno 30',
        riepilogoBreve:
          'Pubblicazione testamenti dal notaio (F10 / F11), coordinamento delle dichiarazioni di successione (entro 12 mesi) e tutela della casa/utenze.',
        titolo: 'Giorno 30 — Successione coordinata dal notaio e tutela del patrimonio',
        cosaFare: [
          'Svolgete l’incontro operativo con il notaio ([NOME NOTAIO]) portando il Foglio 10 (Testamenti) e il Foglio 11 (Istruzioni notaio) per verificare l’ordine di apertura delle successioni e la pubblicazione dei testamenti.',
          'Pianificate con notaio e consulente la presentazione delle dichiarazioni di successione all’Agenzia delle Entrate (entro 12 mesi) e l’estinzione dei mutui con i capitali assicurativi.',
          'Organizzate con calma la voltura delle utenze domestiche, delle assicurazioni casa/auto e annotate ogni atto compiuto sul Foglio 8.'
        ],
        cosaNonFare: [
          'NON prendete decisioni affrettate sulla vendita della casa o sulla liquidazione degli investimenti nei primi 6-12 mesi.',
          'NON gestite pratiche successorie complesse senza la supervisione congiunta di notaio e commercialista.'
        ],
        contatti: [
          { etichetta: 'Studio Notarile', valore: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Dove trovare tutti gli atti', valore: 'Faldone cartaceo • Foglio 18 (PDF) • Foglio 21 (Busta sigillata)' }
        ]
      }
    ]
  },

  // =========================================================================
  // SCENARIO 4: INCAPACITÀ DEL PADRE
  // =========================================================================
  {
    id: 'incapacita_padre',
    anchorId: 'scenario-incapacita-padre',
    numero: 4,
    categoria: 'incapacita',
    etichettaIndice: 'Incapacità del padre',
    titolo: 'Scenario 4: Incapacità del padre',
    destinatari: 'Guida per la moglie e i figli',
    badge: 'Incapacità Padre • Primi 30 Giorni',
    messaggioRassicurante:
      'Mantieni la calma: esistono strumenti legali già pronti (procura notarile e deleghe bancarie) per continuare a gestire casa, mutui e liquidità senza blocchi.',
    fogliUtili: [
      'Foglio 9 (Procura notarile per incapacità)',
      'Foglio 13 (Delega operativa in banca)',
      'Foglio 14 (Mutui)',
      'Foglio 2 (Conti deposito)',
      'Foglio 4 (PAC Directa)',
      'Foglio 18 (Archivio PDF)',
      'Foglio 8 (Log modifiche)'
    ],
    passi: [
      {
        numero: 1,
        orizzonte: 'Giorno 1-3',
        riepilogoBreve:
          'Recupera la Procura Notarile (F9 / F18), depositala in banca per la continuità dei conti e dei mutui; verifica eventuali DAT con i medici.',
        titolo: 'Giorno 1-3 — Attivare la procura notarile e avvisare la banca',
        cosaFare: [
          'Recupera dal faldone fisico (o dall’Archivio PDF nel Foglio 18) la Procura Notarile ex art. 1726 c.c. (dettagliata nel Foglio 9).',
          'Contatta la banca principale per depositare la procura notarile e garantire la continuità operativa dei conti e del pagamento dei mutui.',
          'In caso di ricovero prolungato, verifica con i medici eventuali Disposizioni Anticipate di Trattamento (DAT) e tieni aggiornati i familiari.'
        ],
        cosaNonFare: [
          'NON usare carte, PIN o firme del padre senza aver formalmente depositato la procura notarile o la delega bancaria.',
          'NON vendere gli ETF su Directa: se serve liquidità o pausa, sospendi temporaneamente i versamenti del PAC (Foglio 4).'
        ],
        contatti: [
          { etichetta: 'Banca — Procura e Deleghe', valore: '[NOME CONTATTO BANCA] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Documenti Procura', valore: 'Foglio 9 (Procura notarile) • Foglio 18 (Archivio PDF)' }
        ]
      },
      {
        numero: 2,
        orizzonte: 'Giorno 15',
        riepilogoBreve:
          'Verifica deleghe operative e firma disgiunta (F13), controlla addebiti Mutuo 1 e Mutuo 2 (F14) e traccia tutte le spese.',
        titolo: 'Giorno 15 — Verifica deleghe operative e continuità mutui',
        cosaFare: [
          'Verifica allo sportello bancario che le deleghe operative (Foglio 13) e i poteri di firma disgiunta siano pienamente operativi.',
          'Controlla che gli addebiti automatici delle rate del Mutuo 1 e del Mutuo 2 procedano regolarmente senza scoperti (Foglio 14).',
          'Conserva ricevute e tracciabilità di ogni pagamento medico o familiare sostenuto.'
        ],
        cosaNonFare: [
          'NON prelevare contanti ingenti senza causale tracciabile: utilizza sempre bonifici documentati.',
          'NON trascurare le scadenze di rinnovo delle polizze assicurative (Foglio 3 e Foglio 7).'
        ],
        contatti: [
          { etichetta: 'Sportello Banca', valore: '[NOME BANCA] • Tel. [NUMERO DI TELEFONO] (rif. Foglio 13)' },
          { etichetta: 'Directa SIM', valore: 'Tel. 011 0885111' }
        ]
      },
      {
        numero: 3,
        orizzonte: 'Giorno 30',
        riepilogoBreve:
          'Se lo stato prosegue oltre il mese, consulta il notaio per l’Amministrazione di Sostegno e annota le variazioni su Foglio 8.',
        titolo: 'Giorno 30 — Valutazione Amministrazione di Sostegno dal notaio',
        cosaFare: [
          'Fissa un colloquio con il notaio indicato ([NOME NOTAIO]) se lo stato di incapacità si protrae oltre 30 giorni.',
          'Valuta con notaio o legale il ricorso al Giudice Tutelare per la nomina dell’Amministratore di Sostegno a piena tutela del patrimonio.',
          'Registra qualsiasi variazione organizzativa nel Modulo di sostituzione foglio (Foglio 8).'
        ],
        cosaNonFare: [
          'NON compiere atti di straordinaria amministrazione (vendita immobili, ipoteche, riscatti straordinari) senza autorizzazione del Giudice Tutelare.'
        ],
        contatti: [
          { etichetta: 'Studio Notarile', valore: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Consulente / Legale', valore: '[NOME CONSULENTE] • Tel. [NUMERO DI TELEFONO]' }
        ]
      }
    ]
  },

  // =========================================================================
  // SCENARIO 5: INCAPACITÀ DELLA MADRE
  // =========================================================================
  {
    id: 'incapacita_madre',
    anchorId: 'scenario-incapacita-madre',
    numero: 5,
    categoria: 'incapacita',
    etichettaIndice: 'Incapacità della madre',
    titolo: 'Scenario 5: Incapacità della madre',
    destinatari: 'Guida per il marito e i figli',
    badge: 'Incapacità Madre • Primi 30 Giorni',
    messaggioRassicurante:
      'Mantieni la calma: la Procura Sezione A (Foglio 9) consente di gestire conti, Directa e mutui in sicurezza. Procedi con ordine e conserva ogni ricevuta.',
    fogliUtili: [
      'Foglio 9 (Procura Sezione A)',
      'Foglio 13 (Deleghe operative in banca)',
      'Foglio 2 (Riserva emergenza 12.000 €)',
      'Foglio 4 (PAC Directa)',
      'Foglio 14 (Mutui)',
      'Foglio 18 (Archivio PDF)',
      'Foglio 8 (Log modifiche)'
    ],
    passi: [
      {
        numero: 1,
        orizzonte: 'Giorno 1-3',
        riepilogoBreve:
          'Recupera la Procura Sezione A (F9), presentala in banca per gestire conti/Directa/mutui e usa solo la Riserva 12.000 € (F2) per spese mediche.',
        titolo: 'Giorno 1-3 — Attivare la Procura Sezione A e proteggere la liquidità',
        cosaFare: [
          'Recupera la Procura Sezione A (Foglio 9 e copia PDF nel Foglio 18) e presentala formalmente in banca.',
          'Attiva l’operatività con procura su conti, Directa e mutui mantenendo regolare il piano di gestione familiare.',
          'Attingi esclusivamente alla Riserva Emergenza da 12.000 € (Foglio 2) per eventuali spese mediche urgenti.'
        ],
        cosaNonFare: [
          'NON usare carte, credenziali o PIN della madre senza aver esibito la procura.',
          'NON vendere ETF a mercato depresso e NON compiere atti straordinari senza autorizzazione.'
        ],
        contatti: [
          { etichetta: 'Banca — Deleghe e Procura', valore: '[NOME CONTATTO BANCA] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Riferimento Procura', valore: 'Foglio 9 (Procura Sezione A) • Foglio 18 (Archivio PDF)' }
        ]
      },
      {
        numero: 2,
        orizzonte: 'Giorno 15',
        riepilogoBreve:
          'Verifica deleghe operative (F13), controlla gli addebiti Mutuo 1 e Mutuo 2 (F14), verifica Directa e conserva tutte le ricevute.',
        titolo: 'Giorno 15 — Verifica deleghe, mutui e conto Directa',
        cosaFare: [
          'Verifica deleghe operative (Foglio 13) e firma disgiunta presso la banca.',
          'Controlla regolarità degli addebiti di Mutuo 1 e Mutuo 2 (Foglio 14) e consulta l’Archivio Documenti (Foglio 18).',
          'Contatta Directa SIM per confermare la corretta registrazione della procura e conserva tutte le ricevute di spesa.'
        ],
        cosaNonFare: [
          'NON prelevare contanti ingenti senza giustificativo tracciabile.',
          'NON trascurare i rinnovi delle polizze assicurative (Foglio 3).'
        ],
        contatti: [
          { etichetta: 'Directa SIM Assistenza', valore: 'Tel. 011 0885111 • www.directa.it' },
          { etichetta: 'Sportello Banca', valore: '[NOME BANCA] • Tel. [NUMERO DI TELEFONO]' }
        ]
      },
      {
        numero: 3,
        orizzonte: 'Giorno 30',
        riepilogoBreve:
          'Se manca la procura o la situazione prosegue, avvia istanza di Amministratore di Sostegno al Giudice Tutelare (2-3 mesi) e annota su F8.',
        titolo: 'Giorno 30 — Amministratore di Sostegno (se manca procura o prosegue)',
        cosaFare: [
          'Se la procura non fosse disponibile o non bastasse, presenta con notaio/legale istanza al Giudice Tutelare per la nomina dell’Amministratore di Sostegno (tempi medi 2-3 mesi).',
          'Mantieni sempre la provvista sul conto dedicato alle rate dei mutui.',
          'Annota ogni variazione o decisione nel Foglio 8 (Log modifiche).'
        ],
        cosaNonFare: [
          'NON compiere atti di straordinaria amministrazione senza autorizzazione del Giudice Tutelare.',
          'NON operare su conti intestati solo alla madre senza procura valida o decreto del Giudice.'
        ],
        contatti: [
          { etichetta: 'Studio Notarile / Legale', valore: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Consulente di Famiglia', valore: '[NOME CONSULENTE] • Tel. [NUMERO DI TELEFONO]' }
        ]
      }
    ]
  },

  // =========================================================================
  // SCENARIO 6: INCAPACITÀ DI ENTRAMBI I GENITORI (CRITICO — GUIDA PER I FIGLI)
  // =========================================================================
  {
    id: 'incapacita_entrambi',
    anchorId: 'scenario-incapacita-entrambi',
    numero: 6,
    categoria: 'incapacita',
    critico: true,
    etichettaIndice: 'Incapacità di entrambi i genitori',
    titolo: 'Scenario 6: Incapacità di entrambi i genitori',
    destinatari: 'SCENARIO CRITICO — Guida chiara per i figli',
    badge: 'Critico • Entrambi i Genitori • Primi 30 Giorni',
    messaggioRassicurante:
      'State affrontando un’emergenza complessa: coordinatevi subito con il notaio, il consulente/legale di famiglia e la banca. Ogni azione deve essere tracciata e autorizzata legalmente, senza vendite né decisioni affrettate.',
    fogliUtili: [
      'Foglio 9 (Procure notarili per incapacità)',
      'Foglio 18 (Archivio PDF — procure, polizze, contratti)',
      'Foglio 21 (Link ai conti e busta sigillata)',
      'Foglio 13 (Deleghe operative in banca)',
      'Foglio 14 (Mutui — copertura rate)',
      'Foglio 2 (Riserva emergenza 12.000 € e cuscinetto mutui)',
      'Foglio 4 (PAC Directa)',
      'Foglio 8 (Log modifiche)'
    ],
    passi: [
      {
        numero: 1,
        orizzonte: 'Giorno 1-3',
        riepilogoBreve:
          'Chiamate subito Notaio, Consulente/Legale e Banca; recuperate Procure (F9), Archivio PDF (F18) e busta del Foglio 21; verificate eventuali DAT con i medici.',
        titolo: 'Giorno 1-3 — Chi chiamare subito e recupero procure/documenti',
        cosaFare: [
          'Chiamate immediatamente il Notaio ([NOME NOTAIO]) e il Consulente/Legale di famiglia ([NOME CONSULENTE]) per attivare la tutela legale di entrambi i genitori.',
          'Recuperate subito: (1) le Procure Notarili indicate nel Foglio 9 (originali nel faldone cartaceo e copie nell’Archivio PDF del Foglio 18), (2) i riferimenti di conti e app nel Foglio 21 e nella busta sigillata cartacea.',
          'Contattate la banca principale ([NOME CONTATTO BANCA]) per informarla della situazione sanitaria e verificare chi è legittimato a operare temporaneamente sui conti e sulle rate dei mutui.',
          'Verificate con i medici curanti la presenza di eventuali Disposizioni Anticipate di Trattamento (DAT) di entrambi i genitori.'
        ],
        cosaNonFare: [
          'NON usate carte, bancomat, PIN, home banking o firme dei genitori senza una procura valida o un provvedimento del Giudice Tutelare.',
          'NON vendete ETF, titoli su Directa o beni immobili e NON prendete decisioni patrimoniali affrettate.',
          'NON firmate contratti di cura, finanziamenti o deleghe personali senza il parere del consulente/legale.'
        ],
        contatti: [
          { etichetta: 'Notaio di Riferimento (priorità 1)', valore: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Consulente / Legale di Famiglia', valore: '[NOME CONSULENTE] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Banca Principale', valore: '[NOME CONTATTO BANCA] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Dove trovare i documenti', valore: 'Faldone fisico • Foglio 9 (Procure) • Foglio 18 (PDF) • Foglio 21' }
        ]
      },
      {
        numero: 2,
        orizzonte: 'Giorno 15',
        riepilogoBreve:
          'Depositate eventuale ricorso d’urgenza al Giudice Tutelare per Amministrazione di Sostegno, proteggete le rate dei 2 mutui (F14) e tracciate ogni spesa di cura.',
        titolo: 'Giorno 15 — Continuità mutui, spese di cura e tutela legale',
        cosaFare: [
          'Se le procure (Foglio 9) non conferiscono poteri diretti ai figli, avviate subito con il legale/notaio il ricorso urgente al Giudice Tutelare per la nomina di un Amministratore di Sostegno provvisorio per entrambi i genitori.',
          'Verificate con la banca che la liquidità del cuscinetto mutui (Foglio 2) copra regolarmente le rate di Mutuo 1 e Mutuo 2 (Foglio 14) evitando qualsiasi scoperto.',
          'Avvisate Directa SIM (011 0885111) sullo stato in corso solo tramite canale formale e conservate in un’unica cartella ogni fattura medica, ricevuta e bonifico tracciabile.'
        ],
        cosaNonFare: [
          'NON disinvestite il PAC/portafoglio Directa per panico: prima utilizzate la Riserva Emergenza (12.000 €, Foglio 2) una volta autorizzati.',
          'NON fate prelievi in contanti non documentati: l’Amministratore di Sostegno dovrà rendicontare ogni euro al Giudice Tutelare.'
        ],
        contatti: [
          { etichetta: 'Ufficio Mutui & Conti Banca', valore: '[NOME BANCA] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Directa SIM Assistenza', valore: 'Tel. 011 0885111 • www.directa.it' }
        ]
      },
      {
        numero: 3,
        orizzonte: 'Giorno 30',
        riepilogoBreve:
          'Consolidate i poteri di Amministrazione di Sostegno, verificate tutte le scadenze (polizze/utenze/mutui su F7) e registrate le decisioni sul Foglio 8.',
        titolo: 'Giorno 30 — Gestione ordinata con Amministratore di Sostegno',
        cosaFare: [
          'Una volta emesso il decreto del Giudice Tutelare, depositate la nomina di Amministratore di Sostegno in banca, presso Directa SIM e presso gli enti sanitari/previdenziali.',
          'Verificate insieme al consulente tutte le scadenze annuali nel Foglio 7 (polizze TCM, assicurazioni, mutui, conti deposito) per non perdere coperture attive.',
          'Annotate ogni passaggio ufficiale e decisione condivisa tra fratelli nel Foglio 8 (Log modifiche).'
        ],
        cosaNonFare: [
          'NON compiete atti di straordinaria amministrazione (vendita casa, estinzioni straordinarie, spostamenti ingenti) senza espressa autorizzazione scritta del Giudice Tutelare.',
          'NON lasciate scadere le polizze assicurative attive (Foglio 3).'
        ],
        contatti: [
          { etichetta: 'Studio Notarile / Legale', valore: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]' },
          { etichetta: 'Consulente / Commercialista', valore: '[NOME CONSULENTE] • Tel. [NUMERO DI TELEFONO]' }
        ]
      }
    ]
  }
];

export const CONTATTI_EMERGENZA_TABELLA = [
  {
    ruolo: 'Studio Notarile di Riferimento',
    riferimento: '[NOME NOTAIO] • Tel. [NUMERO DI TELEFONO]',
    quandoChiamare: 'Subito negli scenari critici (3 e 6) e al Giorno 30 per successioni/AdS'
  },
  {
    ruolo: 'Consulente / Commercialista di Famiglia',
    riferimento: '[NOME CONSULENTE] • Tel. [NUMERO DI TELEFONO]',
    quandoChiamare: 'Subito negli scenari critici (3 e 6) e per inventario/pratiche fiscali'
  },
  {
    ruolo: 'Assicurazione Vita TCM (Genertel)',
    riferimento: '800 20 20 20 • Polizze [NUMERO POLIZZA A / B]',
    quandoChiamare: 'Giorno 1-3 in tutti gli scenari di decesso (vedi Foglio 3)'
  },
  {
    ruolo: 'Banca Principale (Conti, Mutui e Deleghe)',
    riferimento: '[NOME CONTATTO BANCA] • Tel. [NUMERO DI TELEFONO]',
    quandoChiamare: 'Giorno 1-3 e Giorno 15 (rate mutui, CPI, deposito procure e deleghe)'
  },
  {
    ruolo: 'Directa SIM (Conto Titoli / PAC)',
    riferimento: 'successioni@directa.it • Tel. 011 0885111',
    quandoChiamare: 'Giorno 15 (pratica successione o operatività con procura/AdS, vedi Foglio 4)'
  },
  {
    ruolo: 'Archivio Documenti e Accessi',
    riferimento: 'Foglio 18 (Archivio PDF) • Foglio 21 (Link e busta sigillata)',
    quandoChiamare: 'Ogni volta che servono copie di polizze, procure, testamenti o contratti'
  }
];

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const SOSEmergenza: React.FC<SOSEmergenzaProps> = ({ className = '' }) => {
  const [showPrintFallback, setShowPrintFallback] = useState<boolean>(false);

  // Chiusura modale fallback stampa con Escape
  useEffect(() => {
    if (!showPrintFallback) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPrintFallback(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPrintFallback]);

  // Scorrimento fluido verso un'ancora HTML interna senza cambiare rotta
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    const el = document.getElementById(targetId);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // ---------------------------------------------------------------------------
  // STAMPA A4 IN FINESTRA STANDALONE PULITA (INDICE + 6 SEZIONI + RUBRICA)
  // ---------------------------------------------------------------------------
  const handleStampaFoglioA4 = () => {
    try {
      const printWin = window.open('', '_blank', 'width=980,height=1200');
      if (!printWin) {
        setShowPrintFallback(true);
        return;
      }

      const indexListHtml = SCENARI_EMERGENZA.map(
        (scenario) => `
        <div class="index-item ${scenario.critico ? 'index-item-critical' : ''}">
          <div class="index-top">
            <span class="index-num">Scenario ${scenario.numero}</span>
            <span class="index-title">${escapeHtml(scenario.etichettaIndice)}</span>
            ${scenario.critico ? '<span class="critical-pill">CRITICO • FIGLI</span>' : ''}
          </div>
          <div class="index-sub">${escapeHtml(scenario.destinatari)}</div>
        </div>`
      ).join('');

      const scenariosDetailHtml = SCENARI_EMERGENZA.map(
        (scenario) => `
        <section id="${escapeHtml(scenario.anchorId)}" class="scenario-block">
          <div class="scenario-banner ${scenario.critico ? 'scenario-banner-critical' : ''}">
            <div class="scenario-meta">
              <span class="badge-dark">${escapeHtml(scenario.badge)}</span>
              ${scenario.critico ? '<span class="critical-pill">SCENARIO CRITICO — GUIDA PER I FIGLI</span>' : ''}
            </div>
            <h2>${escapeHtml(scenario.titolo)}</h2>
            <p class="reassure">${escapeHtml(scenario.messaggioRassicurante)}</p>
            <div class="refs-line"><strong>Fogli utili:</strong> ${escapeHtml(scenario.fogliUtili.join(' • '))}</div>
          </div>

          <div class="summary-strip">
            <div class="summary-strip-title">Riepilogo — Cosa fare adesso</div>
            <table class="mini-table">
              <tbody>
                ${scenario.passi
                  .map(
                    (p) => `
                  <tr>
                    <td class="when-col">${escapeHtml(p.orizzonte)}</td>
                    <td>${escapeHtml(p.riepilogoBreve)}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          ${scenario.passi
            .map(
              (passo) => `
            <div class="step-card">
              <div class="step-header">
                <span class="step-num">${passo.numero}</span>
                <div>
                  <div class="step-horizon">Scenario ${scenario.numero} • Passo ${passo.numero} • ${escapeHtml(passo.orizzonte)}</div>
                  <div class="step-title">${escapeHtml(passo.titolo)}</div>
                </div>
              </div>
              <div class="two-col">
                <div class="box-do">
                  <div class="box-label">Cosa FARE</div>
                  <ul>
                    ${passo.cosaFare.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
                  </ul>
                </div>
                <div class="box-dont">
                  <div class="box-label">Cosa NON FARE</div>
                  <ul>
                    ${passo.cosaNonFare.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
                  </ul>
                </div>
              </div>
              <div class="contacts-strip">
                <div class="contacts-title">Contatti utili per questo passo</div>
                <div class="contacts-grid">
                  ${passo.contatti
                    .map(
                      (c) => `
                    <div class="contact-item">
                      <span class="contact-label">${escapeHtml(c.etichetta)}:</span>
                      <span class="contact-val">${escapeHtml(c.valore)}</span>
                    </div>`
                    )
                    .join('')}
                </div>
              </div>
            </div>`
            )
            .join('')}
        </section>`
      ).join('');

      const contactsTableHtml = CONTATTI_EMERGENZA_TABELLA.map(
        (row) => `
        <tr>
          <td><strong>${escapeHtml(row.ruolo)}</strong></td>
          <td class="mono">${escapeHtml(row.riferimento)}</td>
          <td>${escapeHtml(row.quandoChiamare)}</td>
        </tr>`
      ).join('');

      printWin.document.open();
      printWin.document.write(`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Foglio 19 — SOS Famiglia (6 Scenari — Stampa A4)</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 9mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }
    .sticky-print-bar {
      position: sticky;
      top: 0;
      z-index: 99999;
      background-color: #0f172a;
      color: #f8fafc;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.15);
      border-bottom: 1px solid #334155;
    }
    .page-sheet {
      max-width: 210mm;
      margin: 0 auto;
      padding: 16px 18px 24px;
    }
    .doc-header {
      border-bottom: 2.5px solid #0f172a;
      padding-bottom: 8px;
      margin-bottom: 12px;
    }
    .badge {
      display: inline-block;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 2px 8px;
      border: 1.5px solid #0f172a;
      border-radius: 5px;
      margin-bottom: 4px;
    }
    h1 {
      margin: 0 0 3px;
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 16pt;
      color: #0f172a;
    }
    .subtitle {
      margin: 0;
      font-size: 8.8pt;
      color: #334155;
    }
    .section-heading {
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 11.5pt;
      font-weight: 700;
      border-bottom: 1.5px solid #0f172a;
      padding-bottom: 3px;
      margin: 12px 0 8px;
    }
    .index-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
      margin-bottom: 12px;
      page-break-inside: avoid;
    }
    .index-item {
      border: 1px solid #64748b;
      border-radius: 6px;
      padding: 6px 8px;
    }
    .index-item-critical {
      border: 2px solid #9f1239;
    }
    .index-top {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 5px;
    }
    .index-num {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 7.4pt;
      font-weight: 700;
      background: #e2e8f0;
      padding: 1px 5px;
      border-radius: 4px;
    }
    .index-title {
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 8.8pt;
      font-weight: 700;
    }
    .index-sub {
      font-size: 7.4pt;
      color: #475569;
      margin-top: 2px;
    }
    .critical-pill {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 6.8pt;
      font-weight: 700;
      padding: 1px 5px;
      border: 1px solid #9f1239;
      color: #9f1239;
      border-radius: 4px;
      white-space: nowrap;
    }
    .scenario-block {
      margin-top: 12px;
      page-break-before: auto;
    }
    .scenario-banner {
      border: 1.5px solid #0f172a;
      border-radius: 7px;
      padding: 8px 10px;
      margin-bottom: 7px;
      page-break-inside: avoid;
    }
    .scenario-banner-critical {
      border: 2px solid #9f1239;
    }
    .scenario-meta {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 4px;
    }
    .badge-dark {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 7.4pt;
      font-weight: 700;
      background: #e2e8f0;
      padding: 1px 6px;
      border-radius: 4px;
    }
    h2 {
      margin: 0 0 3px;
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 11pt;
    }
    .reassure {
      margin: 0 0 4px;
      font-size: 8pt;
      color: #1e293b;
      line-height: 1.35;
    }
    .refs-line {
      font-size: 7.4pt;
      color: #334155;
      border-top: 1px dashed #cbd5e1;
      padding-top: 4px;
    }
    .summary-strip {
      border: 1px solid #64748b;
      border-radius: 6px;
      padding: 6px 8px;
      margin-bottom: 7px;
      background: #f8fafc;
      page-break-inside: avoid;
    }
    .summary-strip-title {
      font-size: 7.8pt;
      font-weight: 700;
      text-transform: uppercase;
      margin-bottom: 3px;
    }
    .mini-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.5pt;
    }
    .mini-table td {
      padding: 2.5px 2px;
      border-top: 1px dashed #cbd5e1;
      vertical-align: top;
      line-height: 1.3;
    }
    .when-col {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-weight: 700;
      width: 58px;
      white-space: nowrap;
    }
    .step-card {
      border: 1px solid #475569;
      border-radius: 6px;
      padding: 7px 9px;
      margin-bottom: 7px;
      page-break-inside: avoid;
    }
    .step-header {
      display: flex;
      align-items: center;
      gap: 7px;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin-bottom: 6px;
    }
    .step-num {
      width: 20px;
      height: 20px;
      border: 1.5px solid #0f172a;
      border-radius: 5px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 8.5pt;
      font-weight: 700;
      flex-shrink: 0;
    }
    .step-horizon {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 7.2pt;
      text-transform: uppercase;
      color: #475569;
      font-weight: 700;
    }
    .step-title {
      font-family: Georgia, Cambria, "Times New Roman", Times, serif;
      font-size: 9pt;
      font-weight: 700;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 7px;
      margin-bottom: 6px;
    }
    .box-do, .box-dont {
      border: 1px solid #94a3b8;
      border-radius: 5px;
      padding: 5px 7px;
    }
    .box-dont {
      border-color: #9f1239;
    }
    .box-label {
      font-size: 8pt;
      font-weight: 700;
      margin-bottom: 3px;
    }
    ul {
      margin: 0;
      padding-left: 14px;
      font-size: 7.6pt;
      line-height: 1.35;
    }
    li { margin-bottom: 2.5px; }
    .contacts-strip {
      border: 1px solid #94a3b8;
      border-radius: 5px;
      padding: 5px 7px;
      background: #f8fafc;
    }
    .contacts-title {
      font-size: 7.3pt;
      font-weight: 700;
      text-transform: uppercase;
      color: #334155;
      margin-bottom: 3px;
    }
    .contacts-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 3px 10px;
      font-size: 7.5pt;
    }
    .contact-label { font-weight: 700; }
    .contact-val { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .rubrica-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 7.8pt;
      margin-top: 6px;
      page-break-inside: avoid;
    }
    .rubrica-table th, .rubrica-table td {
      border: 1px solid #64748b;
      padding: 4px 6px;
      text-align: left;
      vertical-align: top;
    }
    .rubrica-table th {
      background: #e2e8f0;
      font-weight: 700;
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .footer {
      border-top: 1px solid #94a3b8;
      margin-top: 10px;
      padding-top: 5px;
      display: flex;
      justify-content: space-between;
      font-size: 7.4pt;
      color: #475569;
    }
    @media print {
      .sticky-print-bar { display: none !important; }
      .page-sheet { padding: 0; }
      .contacts-strip, .summary-strip { background: #ffffff !important; }
    }
  </style>
</head>
<body>
  <div class="sticky-print-bar">
    <div style="font-size: 13px; font-weight: 500; color: #cbd5e1; display: flex; align-items: center; gap: 8px;">
      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: #f59e0b;"></span>
      <span>Anteprima A4 — Foglio 19 (SOS Famiglia • Indice e 6 Scenari). Clicca <strong>Stampa Foglio A4</strong> per stampare.</span>
    </div>
    <div style="display: flex; align-items: center; gap: 10px;">
      <button
        onclick="window.print()"
        style="background-color: #f59e0b; color: #020617; font-weight: 700; font-size: 13px; padding: 8px 18px; border-radius: 8px; border: none; cursor: pointer;"
      >
        Stampa Foglio A4
      </button>
      <button
        onclick="window.close()"
        style="background-color: #334155; color: #f8fafc; font-weight: 600; font-size: 13px; padding: 8px 14px; border-radius: 8px; border: none; cursor: pointer;"
      >
        Chiudi
      </button>
    </div>
  </div>

  <div class="page-sheet">
    <div class="doc-header">
      <div class="badge">Foglio 19 — SOS Famiglia</div>
      <h1>SOS Famiglia — Cosa Devo Fare Adesso (6 Scenari)</h1>
      <p class="subtitle">Guida statica immediata per i primi 30 giorni: Decesso e Incapacità (padre, madre o entrambi i genitori).</p>
    </div>

    <div class="section-heading">Indice degli scenari</div>
    <div class="index-grid">
      ${indexListHtml}
    </div>

    <div class="section-heading">Dettaglio dei 6 scenari</div>
    ${scenariosDetailHtml}

    <div class="section-heading">Rubrica Rapida Contatti di Emergenza</div>
    <table class="rubrica-table">
      <thead>
        <tr>
          <th>Ente / Figura</th>
          <th>Contatto / Segnaposto</th>
          <th>Quando contattarlo</th>
        </tr>
      </thead>
      <tbody>
        ${contactsTableHtml}
      </tbody>
    </table>

    <div class="footer">
      <span>Vademecum Patrimoniale Familiare • Foglio 19 — SOS Famiglia (6 Scenari) • Vademecum v1.0</span>
      <span>Regola d'oro: Vale sempre la versione con la data più recente</span>
    </div>
  </div>
</body>
</html>`);
      printWin.document.close();
    } catch (err) {
      console.warn('Errore apertura finestra di stampa Foglio 19:', err);
      setShowPrintFallback(true);
    }
  };

  return (
    <article
      className={`sos-emergenza-static relative w-full max-w-[210mm] mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm print:shadow-none print:border-none overflow-x-hidden ${className}`}
    >
      {/* =========================================================================
          BARRA DI CONTROLLO SUPERIORE CON STAMPA FOGLIO A4 (Nascosta in stampa)
         ========================================================================= */}
      <div className="p-3 sm:p-4 bg-slate-900 text-slate-100 flex flex-wrap items-center justify-between gap-3 print:hidden border-b border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold shrink-0">
            <LifeBuoy className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white uppercase tracking-wider truncate">
              SOS Famiglia • Foglio 19 (Statico)
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              6 scenari completi con navigazione rapida • Primi 30 giorni
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStampaFoglioA4}
          id="stampaFoglio19Btn"
          title="Apre la guida SOS in formato A4 pulito pronta per la stampa"
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm transition active:scale-95 cursor-pointer"
        >
          <Printer className="w-4 h-4 text-slate-950" />
          <span>Stampa Foglio A4</span>
        </button>
      </div>

      {/* =========================================================================
          INTESTAZIONE STATICA DEL FOGLIO 19
         ========================================================================= */}
      <header className="p-5 sm:p-7 bg-gradient-to-r from-rose-950 via-rose-900 to-slate-900 text-white border-b-4 border-rose-500 print:bg-white print:text-slate-900 print:border-b-2 print:border-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-rose-500/20 text-rose-200 border border-rose-400/40 flex items-center justify-center shrink-0 print:border-slate-900 print:text-slate-900 print:bg-transparent">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="inline-flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-rose-500 text-white px-2 py-0.5 rounded print:bg-transparent print:text-black print:border print:border-black">
                  Foglio 19
                </span>
                <span className="text-[11px] font-mono uppercase tracking-wider text-rose-200 font-semibold print:text-slate-700">
                  Guida Statica di Emergenza • 6 Scenari • Primi 30 Giorni
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-serif font-bold text-white leading-tight print:text-slate-900">
                SOS Famiglia — Cosa Devo Fare Adesso
              </h1>
              <p className="text-xs sm:text-sm text-rose-100 mt-1 leading-relaxed print:text-slate-700">
                Clicca sullo scenario nell&apos;indice qui sotto per saltare direttamente alle istruzioni corrispondenti (Decesso o Incapacità di padre, madre o entrambi i genitori).
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="p-4 sm:p-8 space-y-8 print:p-3 print:space-y-5">
        {/* =======================================================================
            1. INDICE DEGLI SCENARI (6 VOCI CLICCABILI CON ANCORE HTML)
           ======================================================================= */}
        <div id="indice-scenari" className="scroll-mt-24 space-y-4">
          <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-2">
            <ListChecks className="w-5 h-5 text-rose-700 shrink-0 print:text-black" />
            <h2 className="text-lg sm:text-xl font-serif font-bold text-slate-900">
              Indice degli scenari
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-amber-50 border border-amber-300 rounded-xl p-3.5 print:bg-white print:border-slate-400">
            <strong>Respira con calma:</strong> seleziona lo scenario corrispondente per andare subito al riepilogo <strong>Giorno 1-3 / Giorno 15 / Giorno 30</strong> e ai dettagli operativi. Gli scenari <strong>3 e 6</strong> sono le guide critiche dedicate ai figli.
          </p>

          <nav aria-label="Indice degli scenari di emergenza" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SCENARI_EMERGENZA.map((scenario) => {
              const isDecesso = scenario.categoria === 'decesso';
              const isCritico = Boolean(scenario.critico);
              return (
                <a
                  key={scenario.id}
                  href={`#${scenario.anchorId}`}
                  onClick={(e) => handleAnchorClick(e, scenario.anchorId)}
                  className={`group rounded-xl border-2 p-3.5 flex items-center justify-between gap-3 transition no-underline break-inside-avoid ${
                    isCritico
                      ? 'border-rose-500 bg-rose-50/80 hover:bg-rose-100/80'
                      : isDecesso
                      ? 'border-rose-200 bg-rose-50/35 hover:bg-rose-50 hover:border-rose-400'
                      : 'border-amber-200 bg-amber-50/40 hover:bg-amber-50 hover:border-amber-400'
                  } print:bg-white print:border-slate-700`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {isCritico ? (
                      <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5 print:text-black" />
                    ) : isDecesso ? (
                      <AlertOctagon className="w-5 h-5 text-rose-700 shrink-0 mt-0.5 print:text-black" />
                    ) : (
                      <HeartPulse className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 print:text-black" />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10.5px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-900 text-amber-400 print:bg-slate-200 print:text-black">
                          Scenario {scenario.numero}
                        </span>
                        {isCritico && (
                          <span className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-700 text-white print:bg-transparent print:text-black print:border print:border-black">
                            Critico
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-serif font-bold text-slate-900 mt-1 leading-snug group-hover:text-rose-900">
                        {scenario.etichettaIndice}
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        {scenario.destinatari}
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 group-hover:translate-x-0.5 transition shrink-0 print:hidden" />
                </a>
              );
            })}
          </nav>
        </div>

        {/* =======================================================================
            2. DETTAGLI COMPLETI PER CIASCUNO DEI 6 SCENARI (CON ID HTML)
           ======================================================================= */}
        {SCENARI_EMERGENZA.map((scenario) => {
          const isDecesso = scenario.categoria === 'decesso';
          const isCritico = Boolean(scenario.critico);
          return (
            <div
              key={scenario.id}
              id={scenario.anchorId}
              className="scroll-mt-24 space-y-5 pt-2 border-t-2 border-slate-200 first:border-t-0"
            >
              {/* Intestazione di scenario */}
              <div
                className={`rounded-2xl border-2 p-4 sm:p-5 space-y-2.5 ${
                  isCritico
                    ? 'bg-rose-100/70 border-rose-500'
                    : isDecesso
                    ? 'bg-rose-50 border-rose-300'
                    : 'bg-amber-50 border-amber-300'
                } print:bg-white print:border-slate-900`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-slate-900 text-amber-400 px-2.5 py-0.5 rounded print:bg-slate-200 print:text-black">
                    {scenario.badge}
                  </span>
                  {isCritico && (
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-rose-700 text-white px-2.5 py-0.5 rounded print:bg-transparent print:text-black print:border print:border-black">
                      Scenario Critico — Guida per i Figli
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-xl font-serif font-bold text-slate-900 flex items-center gap-2">
                  {isCritico ? (
                    <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 print:text-black" />
                  ) : isDecesso ? (
                    <AlertOctagon className="w-5 h-5 text-rose-700 shrink-0 print:text-black" />
                  ) : (
                    <HeartPulse className="w-5 h-5 text-amber-700 shrink-0 print:text-black" />
                  )}
                  <span>{scenario.titolo}</span>
                </h2>

                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                  {scenario.messaggioRassicurante}
                </p>

                {/* Riferimenti ai fogli utili dello scenario */}
                <div className="pt-2 border-t border-slate-300/70 flex items-start gap-2 text-[11.5px] text-slate-700">
                  <BookOpen className="w-4 h-4 text-slate-600 shrink-0 mt-0.5 print:text-black" />
                  <div>
                    <span className="font-bold text-slate-900">Fogli utili di riferimento: </span>
                    <span>{scenario.fogliUtili.join(' • ')}</span>
                  </div>
                </div>
              </div>

              {/* Riepilogo "Cosa fare adesso" (Giorno 1-3, Giorno 15, Giorno 30) dello scenario */}
              <div className="rounded-xl border border-slate-300 bg-slate-50/80 p-4 space-y-2.5 break-inside-avoid print:bg-white print:border-slate-700">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-serif font-bold text-slate-900">
                  <Clock className="w-4 h-4 text-rose-700 shrink-0 print:text-black" />
                  <span>Riepilogo — Cosa fare adesso</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-300 text-left text-[10.5px] uppercase tracking-wider text-slate-600">
                        <th className="py-1.5 pr-3 font-mono w-24">Quando</th>
                        <th className="py-1.5 font-semibold">Azioni prioritarie</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {scenario.passi.map((passo) => (
                        <tr key={passo.numero} className="align-top">
                          <td className="py-2 pr-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                            {passo.orizzonte}
                          </td>
                          <td className="py-2 text-slate-700 leading-snug">
                            {passo.riepilogoBreve}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* I 3 Passi dettagliati */}
              <div className="space-y-5">
                {scenario.passi.map((passo) => (
                  <div
                    key={passo.numero}
                    className="bg-white border-2 border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4 break-inside-avoid print:border-slate-700 print:p-3.5"
                  >
                    {/* Titolo del passo */}
                    <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                      <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-900 text-amber-400 font-mono font-bold text-sm sm:text-base flex items-center justify-center shrink-0 print:bg-slate-200 print:text-black">
                        {passo.numero}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500">
                          Scenario {scenario.numero} • Passo {passo.numero} • {passo.orizzonte}
                        </div>
                        <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900 leading-snug">
                          {passo.titolo}
                        </h3>
                      </div>
                    </div>

                    {/* Griglia Cosa FARE / Cosa NON FARE */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Cosa FARE */}
                      <div className="bg-emerald-50/70 border border-emerald-300 rounded-xl p-4 space-y-2.5 print:bg-white print:border-slate-500">
                        <div className="flex items-center gap-2 text-emerald-950 font-serif font-bold text-sm sm:text-base print:text-black">
                          <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 shrink-0 print:text-black" />
                          <span>Cosa FARE</span>
                        </div>
                        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-slate-800 leading-relaxed marker:text-emerald-600">
                          {passo.cosaFare.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Cosa NON FARE */}
                      <div className="bg-rose-50/80 border border-rose-300 rounded-xl p-4 space-y-2.5 print:bg-white print:border-slate-500">
                        <div className="flex items-center gap-2 text-rose-950 font-serif font-bold text-sm sm:text-base print:text-black">
                          <Ban className="w-4 h-4 sm:w-5 sm:h-5 text-rose-700 shrink-0 print:text-black" />
                          <span>Cosa NON FARE</span>
                        </div>
                        <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-rose-950 leading-relaxed marker:text-rose-600 font-medium print:text-slate-900">
                          {passo.cosaNonFare.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Contatti del passo */}
                    <div className="bg-sky-50 border border-sky-300 rounded-xl p-3.5 sm:p-4 space-y-2 print:bg-white print:border-slate-500">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-900 print:text-black">
                        <PhoneCall className="w-4 h-4 text-sky-700 shrink-0 print:text-black" />
                        <span>Contatti utili per questo passo</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {passo.contatti.map((contatto, idx) => (
                          <div
                            key={idx}
                            className="bg-white/90 border border-sky-200 rounded-lg px-3 py-2 text-xs print:border-slate-300"
                          >
                            <div className="font-semibold text-sky-900 print:text-slate-700">
                              {contatto.etichetta}
                            </div>
                            <div className="font-bold text-slate-900 mt-0.5 break-words">
                              {contatto.valore}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Ancora di ritorno all'indice degli scenari */}
              <div className="flex justify-end print:hidden">
                <a
                  href="#indice-scenari"
                  onClick={(e) => handleAnchorClick(e, 'indice-scenari')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-amber-100 border border-slate-200 hover:border-amber-300 rounded-xl transition no-underline"
                >
                  <ArrowUp className="w-3.5 h-3.5 text-amber-700" />
                  <span>Torna all&apos;indice degli scenari</span>
                </a>
              </div>
            </div>
          );
        })}

        {/* =======================================================================
            3. TABELLA RIEPILOGATIVA CONTATTI DI EMERGENZA
           ======================================================================= */}
        <section className="space-y-3 pt-2 border-t-2 border-slate-200 break-inside-avoid">
          <div className="flex items-center gap-2 border-b-2 border-slate-900 pb-2">
            <PhoneCall className="w-5 h-5 text-slate-900 shrink-0" />
            <h2 className="text-base sm:text-lg font-serif font-bold text-slate-900">
              Rubrica Rapida Contatti di Emergenza
            </h2>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full text-xs divide-y divide-slate-200">
              <thead className="bg-slate-100 text-slate-800 font-bold">
                <tr>
                  <th className="px-3 py-2.5 text-left">Ente / Figura</th>
                  <th className="px-3 py-2.5 text-left">Contatto / Segnaposto</th>
                  <th className="px-3 py-2.5 text-left">Quando contattarlo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {CONTATTI_EMERGENZA_TABELLA.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">{row.ruolo}</td>
                    <td className="px-3 py-2.5 font-mono text-slate-800">{row.riferimento}</td>
                    <td className="px-3 py-2.5 text-slate-600">{row.quandoChiamare}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-2 text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3">
            <FileText className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p>
              <strong>Dove trovare i documenti essenziali:</strong> Faldone cartaceo fisico (originali di testamenti, procure e polizze) • <strong>Foglio 18</strong> (Archivio digitale PDF locale) • <strong>Foglio 21</strong> (Elenco siti/app e busta cartacea sigillata con le password scritte a mano).
            </p>
          </div>
        </section>

        {/* Piè di pagina formale A4 */}
        <footer className="pt-3 border-t border-slate-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 text-[10px] text-slate-500">
          <span>Vademecum Patrimoniale Familiare • Foglio 19 — SOS Famiglia (6 Scenari)</span>
          <span>Regola d&apos;oro: Vale sempre la versione con la data più recente</span>
        </footer>
      </div>

      {/* =========================================================================
          MODALE FALLBACK FINESTRA STAMPA BLOCCATA
         ========================================================================= */}
      {showPrintFallback && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="f19-sos-print-fallback-title"
          onClick={() => setShowPrintFallback(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <Printer className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="f19-sos-print-fallback-title"
                    className="text-base font-serif font-bold text-slate-900"
                  >
                    Stampa non disponibile in questa modalità
                  </h3>
                  <p className="text-xs text-slate-500">Istruzioni di stampa alternativa</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintFallback(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                aria-label="Chiudi finestra modale"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <p>
                Il browser ha bloccato l&apos;apertura della finestra. Consenti i popup per questo sito, oppure premi{' '}
                <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">
                  Ctrl+P
                </kbd>{' '}
                (Windows) o{' '}
                <kbd className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-white border border-slate-300 rounded">
                  Cmd+P
                </kbd>{' '}
                (Mac) per stampare direttamente la pagina.
              </p>
            </div>

            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowPrintFallback(false)}
                className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl shadow-xs transition cursor-pointer"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export default SOSEmergenza;
