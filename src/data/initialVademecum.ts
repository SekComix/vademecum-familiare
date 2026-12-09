import { VademecumSheet, ModificationLog } from '../types';

export const INITIAL_MODIFICATIONS: ModificationLog[] = [
  {
    id: 'log-1',
    date: '15/01/2027',
    sheetNumber: 'Foglio 4',
    oldVersion: 'Bonifico totale 600 €',
    newVersion: 'Bonifico totale 612 €',
    reason: 'Aumento +2% annuale sul bonifico totale (F7). Ripartizione interna: PAC 590 € → 601,80 €, accumulo 10 € → 10,20 €.',
    signature: 'Registrato nel Vademecum'
  }
];

export const OFFICIAL_SHEET_ORDER: string[] = [
  'foglio-0',
  'foglio-19',
  'foglio-1',
  'foglio-2',
  'foglio-4',
  'foglio-3',
  'foglio-14',
  'foglio-5',
  'foglio-6',
  'foglio-7',
  'foglio-9',
  'foglio-10',
  'foglio-11',
  'foglio-12',
  'foglio-13',
  'foglio-21',
  'foglio-18',
  'foglio-15',
  'foglio-16',
  'foglio-17',
  'foglio-20',
  'foglio-8'
];

const RAW_INITIAL_SHEETS: VademecumSheet[] = [
  {
    id: 'foglio-0',
    number: 'Foglio 0',
    title: 'Indice del Vademecum',
    subtitle: "Tutto il Vademecum in un colpo d'occhio. Clicca su un foglio per aprirlo.",
    lastUpdated: '05/11/2026',
    category: 'regole',
    badge: 'Indice',
    summary: 'Indice ufficiale del Vademecum (Fogli 0–21) organizzato in 10 sezioni tematiche con accesso rapido, regole d’uso e stampa A4.',
    keyInstructions: [
      'Ogni foglio è autoportante: puoi leggerlo, stamparlo e aggiornarlo senza toccare gli altri.',
      'Se modifichi un foglio, stampa la nuova versione e sostituiscila nel raccoglitore fisico.',
      'Registra sempre ogni sostituzione o modifica nel Foglio 8 (Log modifiche).',
      "Regola d'oro: vale sempre la versione con la data più recente."
    ],
    warningNote: "Regola d'oro: Vale sempre la versione con la data più recente. Se un foglio ha una data più recente, è quello che prevale.",
    wittyQuote: "Tutto il Vademecum in un colpo d'occhio: una mappa chiara per non perdere mai la bussola.",
    contentMarkdown: `### Come usare questo Vademecum
Questo Vademecum è organizzato in fogli indipendenti. Ogni foglio è autoportante: puoi leggerlo, stamparlo e aggiornarlo senza toccare gli altri. Se modifichi un foglio, stampa la nuova versione e sostituiscila nel raccoglitore fisico. Registra la modifica nel Foglio 8.

---

### Regola d'oro
Vale sempre la versione con la data più recente. Se un foglio ha una data più recente, è quello che prevale.`,
    attachments: []
  },
  {
    id: 'foglio-1',
    number: 'Foglio 1',
    title: 'Situazione di Partenza e Obiettivi',
    subtitle: 'Quadro patrimoniale al Settembre 2026 e separazione dei beni',
    lastUpdated: 'Settembre 2026',
    category: 'finanza',
    badge: 'Patrimonio',
    summary: 'Riepilogo asset: regime patrimoniale, liquidità 42.000€, 2 mutui residui e composizione statica del PAC Famiglia (70/10/15/5).',
    keyInstructions: [
      'Regime patrimoniale: Separazione dei beni.',
      'Liquidità: 42.000€ su conto deposito intestato a tua moglie.',
      'Mutui: 2 mutui residui da 100.000€ ciascuno. Rata totale ~2.000€/mese. Scadenza Settembre 2036.',
      'Patrimonio finanziario: il PAC è composto da VWCE 70%, REMX 10%, Xtrackers 15%, WGLD 5%. Tutto intestato a tua moglie.',
      'Gestione portafoglio: il portafoglio è gestito tramite l\'Analizzatore Portafoglio (vedi Foglio 4). Mantenere la riserva emergenze (Foglio 2).'
    ],
    warningNote: 'Avvertenza legale: Con la separazione dei beni, le tue figlie (nate da precedente matrimonio) non hanno diritti su questi beni. Tutto resta a tua moglie e ai suoi figli.',
    wittyQuote: "Spoiler finale: alla fine non ci sono più. Ma ho lasciato tutto in perfetto ordine.",
    contentMarkdown: `### Situazione Patrimoniale al Settembre 2026
* **Regime patrimoniale:** Separazione dei beni.
* **Liquidità:** **42.000€** su conto deposito intestato esclusivamente a tua moglie.
* **Mutui residui:** **2 mutui** da 100.000€ ciascuno (totale 200.000€).
  * Rata mensile complessiva: **~2.000€/mese**.
  * Scadenza stimata: **Settembre 2036** (durata 10 anni).
* **Patrimonio finanziario (composizione informativa):**
  * Il PAC è composto da **VWCE 70%**, **REMX 10%**, **Xtrackers 15%**, **WGLD 5%**.
  * **Tutto intestato unicamente a tua moglie.**

---

### Gestione del Portafoglio e Riserva di Emergenza
1. **Gestione dinamica del portafoglio:** Il portafoglio è gestito tramite l'**Analizzatore Portafoglio** (vedi Foglio 4). Questo Vademecum è una guida consultabile; non occorre operare da qui.
2. **Riserva di Emergenza:** Mantenimento costante del fondo liquidità (Foglio 2) a presidio degli imprevisti e delle rate dei mutui.

---

### Quadro Giuridico Tutelare
> **Avvertenza legale inderogabile:**  
> In virtù del regime di separazione dei beni e delle specifiche intestazioni dei conti e dossier titoli, le tue figlie nate dal precedente matrimonio non vantano alcun diritto ereditario né pretesa su questi beni di proprietà di tua moglie. Tutto il patrimonio mobiliare qui descritto rimane a tua moglie e ai suoi figli.`,
    attachments: []
  },
  {
    id: 'foglio-2',
    number: 'Foglio 2',
    title: 'Conti Deposito: Dove e Come Aprirli',
    subtitle: 'Riserva emergenza (12k) e Cuscinetto mutui (30k)',
    lastUpdated: 'Settembre 2026',
    category: 'finanza',
    badge: 'Liquidità',
    summary: 'Ripartizione dei 42.000€ di liquidità su due conti deposito distinti con funzione di salvaguardia.',
    keyInstructions: [
      'Conto 1 (Riserva emergenza 12.000€): solo intestato a tua moglie, fondo FITD, notifica saldo attiva.',
      'Conto 2 (Cuscinetto mutui 30.000€): rinominare "NO TOUCH - MUTUI", copre 15 mesi di rate in caso di emergenza grave.',
      'Calendario controllo: 1 Marzo e 1 Settembre.'
    ],
    warningNote: 'Non toccare MAI il Conto 2 per le spese correnti. È vincolato moralmente alla copertura delle rate dei 2 mutui.',
    wittyQuote: "Aprire solo in caso di mia assenza prolungata. Molto prolungata. Il conto 'No Touch' significa esattamente quello che dice!",
    contentMarkdown: `### Obiettivo Primario
Creare una barriera di protezione liquida divisa in due scaglioni: **Riserva per imprevisti quotidiani** e **Cuscinetto inviolabile per la continuità dei mutui**.

---

### Conto 1 – Riserva Emergenza (12.000€)
* **Dove aprirlo:** Banca online con IBAN italiano e adesione al Fondo Interbancario di Tutela dei Depositi (FITD fino a 100.000€).  
  * *Esempi:* illimity Bank, Banca Progetto, Banca Sistema, BBVA, CA Auto Bank.
* **Intestazione:** Esclusivamente tua moglie.
* **Modalità:** Apertura da applicazione mobile, identificazione digitale, bonifico immediato. Attivare notifiche push ed email sul saldo.
* **Avvertenze operative:** Trattandosi di tasso variabile o svincolabile, verificare le condizioni ogni 6 mesi. Non superare mai la soglia di 100.000€ presso la medesima banca.

---

### Conto 2 – Cuscinetto Mutui (30.000€)
* **Dove aprirlo:** Stessa banca o preferibilmente altro istituto per diversificare il rischio emittente.
* **Uso esclusivo:** Da utilizzare **SOLO** in caso di morte o sopravvenuta perdita di capacità lavorativa/psicofisica di tuo marito.
* **Finalità numerica:** Garantisce il pagamento puntuale di **15 mesi di rate** per i 2 mutui (~2.000€/mese) senza dover intaccare o svendere gli investimenti in momenti di crisi.
* **Intestazione:** Solo tua moglie.
* **Regola tassativa:** Ridenominare il conto all'interno dell'home banking: \`"NO TOUCH - MUTUI"\`. Non prelevare mai per spese correnti.

---

### Calendario di Controllo
* **1 Marzo** e **1 Settembre**: controllo tassi d'interesse attivi, liquidità e solidità degli istituti scelti.`,
    attachments: []
  },
  {
    id: 'foglio-3',
    number: 'Foglio 3',
    title: 'Polizze TCM Genertel — Attive',
    subtitle: 'Due polizze temporanee caso morte attive: 200.000 € sulla moglie e 80.000 € sul marito',
    lastUpdated: 'Settembre 2026',
    category: 'assicurazioni',
    badge: 'TCM Attive',
    summary: 'Polizze TCM attive: Polizza A (moglie) 200.000 € scad. 12/06/2036 e Polizza B (marito) 80.000 € scad. 08/09/2036. Copertura mutui 200.000 €: scopertura 120.000 € in caso di morte del marito.',
    keyInstructions: [
      'Polizza A (moglie): n. 000015679, capitale 200.000 €, decorrenza 12/06/2026, scadenza 12/06/2036, premio 551 €/anno in rate mensili da 45,92 € il 12 di ogni mese. Beneficiario attuale: eredi legittimi.',
      'Polizza B (marito): n. 000016901, capitale 80.000 €, decorrenza 08/09/2026, scadenza 08/09/2036, premio 1.587,36 €/anno in rate mensili da 132,28 € l\'8 di ogni mese. Beneficiario: coniuge, in mancanza figli.',
      'ATTENZIONE beneficiario Polizza A: modificare in "coniuge [NOME PADRE], in mancanza eredi legittimi" per garantire che i 200.000 € vadano al marito e consentano l\'estinzione dei mutui. Procedura con Genertel (040202020), annotare su F8.',
      'Finestra scoperta: Polizza A scade 12/06/2036, mutui scadono Settembre 2036 → 3 mesi di scopertura. Rinnovare Polizza A a Giugno 2036 o estinguere il mutuo prima.',
      'Stato pagamenti: entrambe attive con rate mensili. Verificare addebiti il 12 (Polizza A) e l\'8 (Polizza B) di ogni mese.',
      'Rimandi: casi d\'uso → F6 (Caso A morte marito); calendario rinnovi → F7; log modifiche → F8; successione → F10, F11, F12; procura → F9.'
    ],
    warningNote: 'Compilare con assoluta sincerità il questionario anamnestico/medico. Qualsiasi omissione autorizza la compagnia a non liquidare.',
    wittyQuote: "Manuale di sopravvivenza senza di me. Edizione limitata: premio pagato da me, ora tocca a voi incassare con un sorriso!",
    contentMarkdown: `Rimandi: casi d'uso → F6 (Caso A morte marito); calendario rinnovi → F7; log modifiche → F8; successione → F10, F11, F12; procura → F9.

---

### Stato Attuale — Polizze ATTIVE

Entrambe le polizze TCM (Temporanea Caso Morte) sono stipulate con Genertel nel 2026 e sono attualmente in corso di validità, con addebito automatico a rate mensili.

---

### Polizza A — [NOME MADRE] (moglie)

| Campo | Valore |
| :--- | :--- |
| Numero polizza | 000015679 |
| Contraente / Assicurato | [NOME MADRE], nata [DATA NASCITA MADRE], CF [CF MADRE] |
| Beneficiario in caso di morte | **Eredi legittimi** (⚠️ vedi nota critica sotto) |
| Decorrenza | 12/06/2026 |
| Scadenza | **12/06/2036** (10 anni) |
| Capitale assicurato | **€ 200.000,00** |
| Premio annuo | € 551,00 |
| Rata mensile | € 45,92, il 12 di ogni mese |
| Prima rata | € 45,92 |
| Care Program | Sì |
| Visita medica | NO → carenza attiva |

**Copertura mutui**: 200.000 € = esatto importo dei 2 mutui residui. In caso di morte della moglie, i mutui sono integralmente estinti (SE beneficiario=coniuge).

**⚠️ NOTA CRITICA — Beneficiario Polizza A**: il beneficiario attuale è "eredi legittimi". In caso di morte della moglie, i 200.000 € si distribuiscono per quote di legge (coniuge + figli) e il marito potrebbe non avere la liquidità per estinguere i mutui.
**Azione**: modificare la designazione in "il coniuge [NOME PADRE], in mancanza gli eredi legittimi". Contattare Genertel (040202020 / assistenzaclientivita@genertel.it), compilare modulo variazione beneficiario, annotare su F8.

**⚠️ NOTA CRITICA — Finestra scoperta Giugno-Settembre 2036**: Polizza A scade 12/06/2036, mutui a Settembre 2036. Se la moglie muore in quei 3 mesi, mutui scoperti.
**Azione**: a Giugno 2036 rinnovare Polizza A o estinguere i mutui (vedi F7).

---

### Polizza B — [NOME PADRE] (marito)

| Campo | Valore |
| :--- | :--- |
| Numero polizza | 000016901 |
| Contraente / Assicurato | [NOME PADRE], nato [DATA NASCITA PADRE], CF [CF PADRE] |
| Beneficiario in caso di morte | coniuge [NOME MADRE], in mancanza i figli |
| Decorrenza | 08/09/2026 |
| Scadenza | **08/09/2036** (10 anni) |
| Capitale assicurato | **€ 80.000,00** |
| Premio annuo | € 1.587,36 (132,28 € × 12) |
| Rata mensile | € 132,28, l'8 di ogni mese |
| Prima rata | € 132,28 |
| Care Program | Sì |
| Visita medica | Sì → nessuna carenza |

**Copertura mutui**: 80.000 € su 200.000 € → scopertura **120.000 €** in caso di morte del marito. I 120k vengono gestiti tramite Cuscinetto Mutui (F2, 30.000 €) e confronto con [NOME CONSULENTE] sul portafoglio gestito tramite l'Analizzatore Portafoglio (F6 Caso A).

**Beneficiario**: correttamente designato al coniuge. Nessuna azione necessaria.

---

### Riepilogo Copertura Mutui

| Scenario | Polizza | Importo | Mutui | Scopertura |
| :--- | :--- | :--- | :--- | :--- |
| Morte MOGLIE | Polizza A | 200.000 € | 200.000 € | **0 €** (SE benef.=coniuge) |
| Morte MARITO | Polizza B | 80.000 € | 200.000 € | **120.000 €** (F2 + F6 Caso A) |

---

### Cosa Fare in Caso di Sinistro

Procedura completa nel Foglio 6:
- Morte del marito → **F6 Caso A**
- Morte della moglie → procedura analoga (Polizza A paga 200k se beneficiario=coniuge)

**Contatti Genertel**: 800 20 20 20 (sinistri) | 040202020 (lun-ven 8-20, sab 8-14) | assistenzaclientivita@genertel.it | documentivita@genertel.it | PEC genertel@pec.genertel.it.

---

### Nota Successoria e Beneficiari

Le polizze TCM sono **fuori dall'asse ereditario** (art. 1920 c.c.): il capitale va direttamente ai beneficiari designati, senza passare dalla successione. Vantaggio: tempi rapidi di liquidazione e capitale non aggredibile dai creditori dell'assicurato.

Per testamenti e pianificazione successoria completa, vedi F10, F11, F12.

---

### Registrazione Modifiche

Qualsiasi modifica alle polizze (variazione beneficiario, rinnovo, estinzione anticipata, cambio importo) va annotata sul Foglio 8. Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-4',
    number: 'Foglio 4',
    title: 'PAC Famiglia — Conto Unico Directa',
    subtitle: 'Piani di accumulo ETF automatizzati con codici ISIN specifici',
    lastUpdated: '05/11/2026',
    category: 'finanza',
    badge: 'Directa SIM',
    summary: 'Configurazione statica del Conto Unico Directa (600 €/mese: VWCE 420 €, REMX 60 €, Xtrackers 110 €, WGLD 0 €/mese con acquisto annuale a dicembre). Gestione dinamica su Analizzatore Portafoglio.',
    keyInstructions: [
      'Intestazione: Conto Unico Directa intestato a [NOME MADRE], gestione condivisa con [NOME PADRE]',
      'Bonifico mensile: 600 € (giorno 16 del mese; se festivo, primo giorno bancabile successivo)',
      'Configurazione statica PAC: 590 € (giorno 23) → VWCE 420 € (70%) + REMX 60 € (10%) + Xtrackers 110 € (15%); WGLD 0 €/mese (5%, acquisto annuale a dicembre)',
      'Liquidità residua: 10 €/mese accumulati per acquisto annuale oro WGLD a dicembre (~360 €)',
      'Gestione dinamica: per acquisti, vendite, monitoraggio e ribilanciamento usa l\'Analizzatore Portafoglio (https://sekcomix.github.io/analizzatore-portafoglio/)'
    ],
    warningNote: 'Verificare sempre che l\'opzione "Reinvestimento automatico dei dividendi" sia attiva su ogni ETF.',
    wittyQuote: "Se stai leggendo questo, io sono in ferie permanenti. Tu mettiti comodo e lascia lavorare l'interesse composto degli ETF.",
    contentMarkdown: `### Strategia Conto Unico Directa — 600 €/mese (Scheda Statica Consultabile)
Prima esecuzione: 23/11/2026
Regola festivi: se il giorno 16 (bonifico) o il giorno 23 (PAC) cadono di sabato, domenica o festivo, l'operazione slitta al primo giorno bancabile successivo.
• Conto Operativo: Directa SIM — Conto Unico
• Intestatario: [NOME MADRE] (gestione condivisa con [NOME PADRE])
• Bonifico mensile totale: 600 € (giorno 16; se festivo, primo giorno bancabile successivo)
• Configurazione statica PAC: 590 € (giorno 23; se festivo, primo giorno bancabile successivo) su VWCE IE00BK5BQT80 (420 €, 70%), REMX IE0002PG6CA6 (60 €, 10%), Xtrackers Global Gov Bond LU0690964092 (110 €, 15%)
• Oro (WGLD JE00BN2CJ301, 5%): 0 €/mese — acquisto annuale a dicembre (~360 € extra) con contributo dei 10 €/mese di liquidità residua
• Orizzonte: 20 anni

---

### Dove Gestire il Portafoglio
Per la gestione dinamica del portafoglio (acquisti, vendite, monitoraggio in tempo reale, ribilanciamento), usa l'app dedicata **Analizzatore Portafoglio**: https://sekcomix.github.io/analizzatore-portafoglio/ (protetta da password: chiedi la password a [NOME PADRE] o al consulente). Il Vademecum serve solo come guida consultabile per il post-mortem; non serve operare da qui.

---

### Regole Tassative
1. Reinvestimento dividendi attivo dove applicabile
2. Non modificare le % target (70/10/15/5) senza verbalizzare sul Foglio 8
3. Delisting/sostituzione ETF: sostituire entro 30 giorni con strumento equivalente
4. Non fare trading attivo: in caso di necessità contatta [NOME CONSULENTE] prima di prendere decisioni`,
    attachments: []
  },
  {
    id: 'foglio-5',
    number: 'Foglio 5',
    title: 'Protocollo di Gestione Rischio',
    subtitle: 'Comportamento in caso di drawdown di mercato o crisi geopolitica',
    lastUpdated: 'Settembre 2026',
    category: 'finanza',
    badge: 'Risk Management',
    summary: 'Livello 1 (alta tensione, -20% FTSE All-World) e Livello 2 (crisi sistemica con chiusura mercati). Regole per il PAC Famiglia senza vendere.',
    keyInstructions: [
      'Livello 1: se VWCE perde >20% in 6 mesi, pausa VWCE (420€) e REMX (60€) per 3 mesi. Dei 480€ risparmiati: 110€/mese su Xtrackers (LU0690964092) e 370€ liquidi. Non vendere nulla. Vedi F4 per composizione PAC.',
      'Livello 2 (crisi sistemica): fermare PAC, mantenere liquidità, non vendere ETF. Verificare coperture TCM (F3) e conti deposito (F2).',
      'Rivalutazione protocollo: ogni Gennaio, annotare su Foglio 8.'
    ],
    warningNote: 'Non attivare MAI il Livello 1 per una discesa fisiologica del -10%. Fa parte della normale oscillazione del mercato azionario.',
    wittyQuote: "Cose serie dette con leggerezza. Come ho sempre vissuto: se la borsa crolla, respira a fondo, bevi un caffè e aspetta che risalga.",
    contentMarkdown: `### Premessa Metodologica
I mercati finanziari oscillano costantemente. Questo protocollo serve a **eliminare le decisioni emotive dettate dall'ansia**, stabilendo a priori le azioni corrette per il **PAC Famiglia** (Conto Unico Directa: VWCE 420 €, REMX 60 €, Xtrackers Global Government Bond LU0690964092 110 € (totale PAC 590 €) + 10 €/mese di liquidità accumulata per l'acquisto annuale di oro WGLD a dicembre (~360 € extra). Totale bonifico mensile: 600 €. Per la composizione completa del PAC vedi il Foglio 4).

Rimandi: composizione PAC → F4; conti liquidità → F2; coperture assicurative TCM → F3; mutui e cointestazione → F14.

---

### Livello 1 – Tensione Alta di Mercato
* **Condizione:** FTSE All-World (VWCE) perde **>20% in 6 mesi**.
* **Azione per il PAC Famiglia:**
  * Mettere in pausa **VWCE (420€)** e **REMX (60€)** per **3 mesi**.
  * I **480€ risparmiati** vengono dirottati su **Xtrackers Global Government Bond** (**LU0690964092**, **110€/mese**) e i restanti **370€** restano liquidi sul conto (per l'acquisto annuale dell'oro o per future esigenze).
  * **Non vendere nulla.** (Divieto assoluto di vendere le quote già accumulate in precedenza).
  * Per la composizione aggiornata del PAC vedi F4. Le quote sospese (VWCE, REMX) riprendono automaticamente al termine dei 3 mesi.

---

### Livello 2 – Crisi Sistemica Straordinaria
* **Condizione scatenante:**
  * Chiusura prolungata dei mercati regolamentati, blocco temporaneo dei prelievi bancari, conflitto diretto conclamato tra potenze nucleari (NATO - Russia/Cina).
* **Azioni immediate:**
  * Sospendere temporaneamente il **PAC Famiglia** su Directa.
  * Preservare la liquidità sui conti deposito e conti correnti.
  * **Non svendere alcun ETF a mercato depresso.**
  * Attendere disposizioni ufficiali degli organi di vigilanza (Banca d'Italia, CONSOB, BCE).
  * Verificare coperture TCM (F3) e capienza conti deposito (F2). Se necessario, valutare azioni su mutui (F14).

---

### Regola d'Oro
> **Non considerare crisi le normali oscillazioni (-5% / -10%).**  
> Rivalutare annualmente la tenuta del protocollo ogni Gennaio. La rivalutazione annuale del protocollo va annotata sul Foglio 8 (Log Modifiche). Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-6',
    number: 'Foglio 6',
    title: 'Istruzioni Operative per Mia Moglie',
    subtitle: 'Vademecum pratico da conservare con i documenti primari',
    lastUpdated: 'Settembre 2026',
    category: 'famiglia',
    badge: 'Istruzioni Pratiche',
    summary: 'Quattro scenari operativi: Passo 0 (verifica CPI mutui), Caso A (morte marito, Polizza B 80k + scopertura 120k), Caso B (incapacità marito, procura F9 sez. B), Caso C (morte moglie, Polizza A 200k estingue mutui + successione), Caso D (incapacità moglie, procura F9 sez. A). Contatti utili.',
    keyInstructions: [
      'Passo 0: verificare con le banche la copertura CPI sui 2 mutui (le polizze TCM sono già attive, ma la verifica CPI serve per capire eventuali coperture aggiuntive).',
      'Caso A (Morte del marito): Polizza B paga 80.000 €. Mutui residui 200.000 € → scopertura 120.000 €. Usare Cuscinetto Mutui (30.000 €, F2). Il PAC Famiglia è gestito tramite l\'Analizzatore Portafoglio. In caso di necessità, contatta [NOME CONSULENTE] prima di prendere decisioni. Non vendere ETF nei primi 90 giorni.',
      'Caso B (Incapacità del marito): usare procura notarile Sezione B (F9) per gestire conti e dossier personali del marito (precauzionale, oggi nessun conto personale).',
      'Caso C (Morte della moglie): Polizza A paga 200.000 € → estingue i mutui. Directa e conto deposito (intestati solo alla moglie) entrano in successione. Non vendere ETF nei primi 90 giorni.',
      'Caso D (Incapacità della moglie): usare procura notarile Sezione A (F9) per gestire conti, Directa e mutui. Il PAC Famiglia è gestito tramite l\'Analizzatore Portafoglio.',
      'Log modifiche: ogni decisione va annotata su Foglio 8. Se non è su F8, non è valida.',
      'Rimandi: polizze TCM → F3; conti liquidità → F2; procura → F9; log modifiche → F8; PAC → F4; mutui → F14.'
    ],
    warningNote: 'Regola d\'oro: NON prendere alcuna decisione di investimento nei primi 90 giorni dall\'evento. L\'ansia porta a commettere errori patrimoniali irreparabili.',
    wittyQuote: "Amore mio, prenditi 90 giorni di respiro prima di qualsiasi decisione: da lassù continuo a fare il tifo per te, e ho già pensato a ogni dettaglio.",
    contentMarkdown: `Rimandi: polizze TCM → F3; conti liquidità → F2; procura → F9; log modifiche → F8; PAC → F4; mutui → F14.

---

### PASSO 0 — Verifica Copertura CPI Mutui

*(Compito coordinato da tuo marito, con tracciamento condiviso)*

Le polizze TCM sono **già attive** (vedi F3). Questa verifica serve a capire se i contratti di mutuo includono coperture CPI (Protezione Credito) aggiuntive, che si sommano alle TCM.

Verificare presso gli istituti bancari erogatori:

| Istituto Bancario | Mutuo Residuo | Quota Coperta dalla Banca | Quota Scoperta |
| :--- | :--- | :--- | :--- |
| **Banca 1 (Mutuo 1)** | 100.000€ | ............ € | ............ € |
| **Banca 2 (Mutuo 2)** | 100.000€ | ............ € | ............ € |

*Sulla base del dato emerso, valutare se integrare la Polizza B (TCM Marito, 80.000 € su F3) con coperture aggiuntive.*

Annotare l'esito della verifica CPI sul Foglio 8. Se non è su F8, non è valida.

---

### CASO A — Morte del Marito

**Situazione**: Polizza B (marito) paga **80.000 €**. Mutui residui **200.000 €** → scopertura **120.000 €**.

**1. Nei primi 90 giorni: NON vendere ETF.**
Il mercato potrebbe essere in fase negativa temporanea. Non disinvestire per emotività.

**2. Attivare Genertel per Polizza B:**
Contattare 800 20 20 20 o assistenzaclientivita@genertel.it. Fornire certificato di morte, atto notorio, documenti eredi. Tempi medi di liquidazione: 30-60 giorni.

**3. Coprire le rate dei mutui in attesa dell'indennizzo:**
Attingere al **Cuscinetto Mutui (30.000 €, F2)** per onorare le rate mensili (~2.000 €/mese). Copre ~15 mesi di rate.

**4. Gestione del PAC Famiglia (F4):**
Il PAC Famiglia è gestito tramite l'Analizzatore Portafoglio. In caso di necessità, contatta [NOME CONSULENTE] prima di prendere decisioni.

**5. All'arrivo dei 80.000 €:**
Usare l'indennizzo per estinguere parzialmente i mutui. Con 80k + 30k (Cuscinetto) = **110.000 €** disponibili → restano ~90.000 € di mutui.

**6. Se necessario, attingere alla Riserva Emergenza (12.000 €, F2)**
Solo per completare la copertura, non per spese correnti.

**7. Trascorsi 12 mesi:**
Valutare con serenità insieme ai figli e a [NOME CONSULENTE] eventuali aggiornamenti sul portafoglio tramite l'Analizzatore Portafoglio.

**Regola generale:** ogni decisione (estinzione mutuo, uso Cuscinetto, variazioni patrimoniali) va annotata sul **Foglio 8**. Se non è su F8, non è valida. Per il testamento e le disposizioni successorie vedi F10, F11, F12.

---

### CASO B — Incapacità del Marito

*(Vivo ma ricoverato o impossibilitato ad agire)*

**Se è stata regolarmente sottoscritta la Procura Notarile Sezione B (F9 — marito→moglie):**
- Esibisci l'atto notarile per operare sui conti personali del marito, su eventuali dossier titoli e sui mutui cointestati.
- Il PAC Famiglia è gestito tramite l'Analizzatore Portafoglio. In caso di necessità, contatta [NOME CONSULENTE] prima di prendere decisioni.
- Se i costi delle cure mediche eccedono la pensione/entrate del marito, attingi alla **Riserva Emergenza (12.000 €, F2)**.
- Per i dettagli della procura vedi F9. Per la Riserva Emergenza vedi F2. Per le coperture TCM vedi F3.

**Se la Procura NON è stata stipulata in tempo:**
- Non potrai accedere ai rapporti intestati a lui né operare su deleghe semplici (che decadono con l'incapacità).
- Presenta immediatamente istanza al Tribunale (Giudice Tutelare) per la nomina di un **Amministratore di Sostegno** (tempi medi: 2-3 mesi).
- Nel frattempo, i mutui proseguono con addebito continuativo (mantenere la provvista per almeno 6 mesi di rate).
- Annotare l'eventuale istanza al Giudice Tutelare sul Foglio 8.

**Atti straordinari:** vendita immobili o estinzione anticipata straordinaria richiedono autorizzazione giudiziale.

---

### CASO C — Morte della Moglie

**Situazione**: Polizza A (moglie) paga **200.000 €** → importo esatto dei mutui residui. I mutui sono integralmente estinti (SE il beneficiario è stato modificato al coniuge, vedi F3).

**Attenzione — intestazione dei beni**: Directa, conto deposito e le polizze TCM sono intestati SOLO alla moglie. In caso di morte, questi beni entrano in **successione** e restano bloccati fino alla chiusura della pratica (dichiarazione entro 12 mesi). I conti correnti e i mutui sono cointestati, quindi il marito può già operare su quelli.

**1. Nei primi 90 giorni: NON vendere ETF.**
Il mercato potrebbe essere in fase negativa. Non disinvestire per emotività.

**2. Attivare Genertel per Polizza A:**
Contattare 800 20 20 20 o assistenzaclientivita@genertel.it. La liquidazione dei 200.000 € va ai beneficiari designati (coniuge, se modificato; altrimenti eredi legittimi per quote di legge — vedi F3). Le polizze TCM sono FUORI dall'asse ereditario (art. 1920 c.c.).

**3. Usare l'indennizzo per estinguere i 2 mutui:**
Con 200.000 € si estinguono integralmente i mutui residui. Il marito diventa proprietario libero da ipoteche.

**4. Aprire la successione:**
Directa, conto deposito e altre posizioni intestate solo alla moglie entrano in successione. Il marito (o un erede) deve presentare la dichiarazione di successione all'Agenzia delle Entrate entro 12 mesi. Fino alla chiusura, Directa e conto deposito sono BLOCCATI.

**5. Gestione del PAC Famiglia in fase di successione:**
Poiché Directa è intestata solo alla moglie, il conto resta bloccato fino alla chiusura della successione (è una normale conseguenza di legge). Il PAC Famiglia è gestito tramite l'Analizzatore Portafoglio. In caso di necessità, contatta [NOME CONSULENTE] prima di prendere decisioni.

**6. Dopo la chiusura della successione:**
Gli eredi (marito e figli) diventano titolari pro-quota di Directa e conto deposito. Valutano con [NOME CONSULENTE] le decisioni successive.

**7. Testamento e disposizioni:**
La successione della moglie segue le disposizioni testamentarie (vedi F10, F11, F12). Le polizze TCM sono fuori dall'asse ereditario.

**Regola generale:** ogni decisione va annotata sul **Foglio 8**. Se non è su F8, non è valida.

---

### CASO D — Incapacità della Moglie

*(Viva ma ricoverata o impossibilitata ad agire)*

**Se è stata regolarmente sottoscritta la Procura Notarile Sezione A (F9 — moglie→marito):**
- Esibisci l'atto notarile per operare su tutti i conti della moglie (conto deposito, conto corrente, Directa) e pagare regolarmente i mutui.
- Il PAC Famiglia è gestito tramite l'Analizzatore Portafoglio. In caso di necessità, contatta [NOME CONSULENTE] prima di prendere decisioni.
- Se i costi delle cure mediche eccedono le entrate, attingi alla **Riserva Emergenza (12.000 €, F2)**.
- Per i dettagli della procura vedi F9. Per la Riserva Emergenza vedi F2. Per le coperture TCM vedi F3.

**Se la Procura NON è stata stipulata in tempo:**
- Il marito non potrà operare sui conti intestati solo alla moglie (Directa, conto deposito).
- Presenta immediatamente istanza al Tribunale (Giudice Tutelare) per la nomina di un **Amministratore di Sostegno** (tempi medi: 2-3 mesi).
- Nel frattempo, i mutui proseguono (già cointestati, il marito può operare).
- Annotare l'istanza sul Foglio 8.

**Atti straordinari:** vendita immobili o estinzione anticipata straordinaria richiedono autorizzazione giudiziale.

---

### Rubrica Contatti di Emergenza

- **Genertel Sinistri:** 800 20 20 20 / assistenzaclientivita@genertel.it
- **Directa SIM Assistenza:** 011 0885111 / helpdesk@directa.it
- **Consulente / Commercialista di Fiducia:** [NOME CONSULENTE] — [Inserire Telefono e Studio]
- **Notaio per Procura e Atti:** [Inserire Nome, Telefono e Studio]`,
    attachments: []
  },
  {
    id: 'foglio-7',
    number: 'Foglio 7',
    title: 'Calendario Operativo Annuale',
    subtitle: 'Scadenze fisse e controlli periodici programmati',
    lastUpdated: 'Settembre 2026',
    category: 'regole',
    badge: 'Scadenzario',
    summary: 'Mese per mese: le azioni ricorrenti da impostare sul calendario personale (Gennaio, Marzo, Aprile, Luglio, Settembre, Ottobre, Dicembre).',
    keyInstructions: [
      'Gennaio: Check protocollo rischio (Foglio 5) e consultazione dell\'Analizzatore Portafoglio per lo stato aggiornato.',
      'Marzo: Controllo tassi conti deposito (Foglio 2) e verifica regolarità addebiti mutui (Foglio 14).',
      'Aprile: Check trimestrale: consulta l\'Analizzatore Portafoglio per lo stato aggiornato.',
      'Luglio: Check trimestrale: consulta l\'Analizzatore Portafoglio per lo stato aggiornato.',
      'Settembre: Rinnovo polizze TCM (Foglio 3, annotare su F8). Check tassi deposito (Foglio 2) e scadenze mutui (Foglio 14).',
      'Ottobre: Check trimestrale: consulta l\'Analizzatore Portafoglio per lo stato aggiornato.',
      'Dicembre: Verifica acquisto annuale quota oro (WGLD) su Analizzatore Portafoglio. Revisione generale del Vademecum (Foglio 0) e annotazione su F8.'
    ],
    warningNote: 'Impostare promemoria ricorrenti su Google Calendar / smartphone con almeno 7 giorni di preavviso rispetto a ciascuna scadenza.',
    wittyQuote: "Anche dall'Aldilà vi lascio lo scadenzario mese per mese: così non potrete dire che non vi avevo avvisato!",
    contentMarkdown: `Rimandi: indice e regole → F0; conti liquidità → F2; coperture TCM → F3; scheda PAC statica e Analizzatore Portafoglio → F4; protocollo rischio → F5; mutui → F14; log modifiche → F8.

---

### Tabella delle Scadenze Ricorrenti

| Mese | Azione Richiesta | Riferimento Operativo |
| :--- | :--- | :--- |
| **Gennaio** | Revisione periodica del **Protocollo Gestione Rischio** (Foglio 5). Consulta l'**Analizzatore Portafoglio** per lo stato aggiornato del portafoglio. | Foglio 5, Foglio 4 |
| **Marzo** | Monitoraggio tassi d'interesse sui **conti deposito**, verifica soglie FITD e controllo regolarità rate **mutui**. | Foglio 2, Foglio 14 |
| **Aprile** | Check trimestrale: consulta l'**Analizzatore Portafoglio** per lo stato aggiornato. | Foglio 4 |
| **Luglio** | Check trimestrale: consulta l'**Analizzatore Portafoglio** per lo stato aggiornato. | Foglio 4 |
| **Settembre** | Scadenza e rinnovo **Polizze TCM Genertel**. Annotare il rinnovo sul Foglio 8. Controllo tassi di rendimento **conti deposito** e scadenze **mutui**. | Foglio 3, Foglio 2, Foglio 14 |
| **Ottobre** | Check trimestrale: consulta l'**Analizzatore Portafoglio** per lo stato aggiornato. | Foglio 4 |
| **Dicembre** | Verifica acquisto annuale quota oro (WGLD, ~360 €) tramite l'**Analizzatore Portafoglio**. Revisione generale del Vademecum e annotazione sul Foglio 8. | Foglio 4, Foglio 0 |

---

### Suggerimento Pratico
Configurare subito le notifiche sul proprio calendario digitale con notifica anticipata a 7 giorni per reperire la documentazione necessaria prima del giorno prefissato.`,
    attachments: []
  },
  {
    id: 'foglio-8',
    number: 'Foglio 8',
    title: 'Modulo di Sostituzione Foglio (Log Modifiche)',
    subtitle: 'Registro formale e storico delle variazioni apportate al Vademecum',
    lastUpdated: 'Settembre 2026',
    category: 'regole',
    badge: 'Registro Trasparenza',
    summary: 'Tabella ufficiale di tracciamento. Qualsiasi variazione di importi, banche o date deve essere registrata qui per avere validità.',
    keyInstructions: [
      'Compilare una nuova riga ogni volta che si sostituisce un foglio o si aggiorna una cifra.',
      'Campi obbligatori: Data modifica, Foglio sostituito, Versione vecchia, Versione nuova, Motivo, Firma.',
      'Non cancellare mai le righe storiche precedenti: costituiscono prova cronologica solida.',
      'Rimandi: F0 (regole), F4 (PAC e composizione), F7 (calendario e +2%).'
    ],
    warningNote: 'Regola inderogabile: Se una modifica non compare registrata in questa tabella, la modifica è considerata inesistente. Vale sempre l\'ultima versione del foglio.',
    wittyQuote: "P.S. Avevo ragione io. Sempre. Trovi le prove qui dentro... e se cambi qualcosa, scrivilo qui con data e firma!",
    contentMarkdown: `Rimandi: regole base → F0; PAC e composizione → F4; calendario scadenze (incluso +2%) → F7. Questo foglio riceve annotazioni da tutti gli altri fogli del Vademecum.

---

### Istruzioni di Compilazione
Compilare questa tabella ogni qualvolta viene aggiornato un importo di mutuo, sostituito un ETF, modificata una banca o variata una percentuale di allocazione.  
Dopo aver aggiornato il file digitale o aver stampato il nuovo foglio sostitutivo, **apporre la data e la firma**.  
Se la modifica riguarda il bonifico mensile o il PAC (F4), specificare sia il totale sia la ripartizione interna (PAC 3 ETF / liquidità residua). Il +2% annuale (F7) si applica al bonifico totale.

---

### Registro Cronologico delle Modifiche

| Data Modifica | Foglio Sostituito | Versione Precedente | Nuova Versione Aggiornata | Motivazione della Modifica | Firma / Convalida |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **15/01/2027** *(esempio)* | Foglio 4 | Bonifico totale 600 € | Bonifico totale 612 € | Aumento +2% annuale sul bonifico totale (F7). Ripartizione interna: PAC 590 € → 601,80 €, accumulo 10 € → 10,20 €. | *Registrato* |
| ............ | Foglio .... | .................... | .................... | .................... | ............ |
| ............ | Foglio .... | .................... | .................... | .................... | ............ |
| ............ | Foglio .... | .................... | .................... | .................... | ............ |

*La riga 15/01/2027 è solo un esempio dimostrativo. Le modifiche reali si registrano nel Registro Dinamico sottostante (pulsante «Aggiungi Riga Modifica») o, per la versione cartacea, compilando a penna questa tabella.*

---

### Note Legali e Fiscali
* Non cancellare né sbianchettare le annotazioni antecedenti.  
* In sede di eventuale contestazione successoria o verifica bancaria/fiscale, la cronistoria delle modifiche dimostra la trasparenza e la continuità di gestione nel tempo.`,
    attachments: []
  },
  {
    id: 'foglio-9',
    number: 'Foglio 9',
    title: 'Procura Notarile Doppia Direzione',
    subtitle: 'Due procure speculari ex art. 1726 c.c.: moglie→marito (A) e marito→moglie (B), per gestione patrimoniale reciproca in caso di incapacità',
    lastUpdated: 'Settembre 2026',
    category: 'legale',
    badge: 'Atto Notarile',
    summary: 'Bozza ufficiale della procura speciale con efficacia subordinata alla certificazione medica di incapacità.',
    keyInstructions: [
      'Finalità: doppia procura ex art. 1726 c.c. Sezione A (moglie→marito) per beni della moglie, Sezione B (marito→moglie) per beni del marito (precauzionale).',
      'Clausola essenziale: richiamo esplicito all\'art. 1726 c.c. affinché le procure non decadano con la sopravvenuta incapacità.',
      'Sostituti procuratori: nominare i figli in subordine.',
      'Esclusioni chiare: vietare vendita immobili, donazioni, nuovi mutui o rinunce ereditarie.',
      'Rimandi: F6 (casi d\'uso), F10-F12 (testamenti), F13 (delega bancaria), F8 (log modifiche).'
    ],
    warningNote: 'Attenzione: senza la clausola di validità post-incapacità (art. 1726 c.c.), la comune procura notarile si estingue automaticamente nel momento esatto in cui il soggetto perde lucidità.',
    wittyQuote: "Da maneggiare con cura: contiene una vita intera (e una procura notarile per evitarvi avvocati, tribunali e code).",
    contentMarkdown: `Rimandi: istruzioni operative e casi di utilizzo → F6; testamenti e disposizioni successorie → F10, F11, F12; delega bancaria → F13; log modifiche → F8.

---

### Obiettivo dell'Atto
Se tua moglie dovesse trovarsi in stato di incapacità di intendere e volere (coma, ictus, demenza senile, degenza prolungata), questo atto consente a te di **continuare a gestire i conti, il dossier Directa, pagare le rate dei mutui e tutelare la famiglia senza dover attendere i mesi necessari per la nomina di un Amministratore di Sostegno da parte del Giudice Tutelare**.

Questa procura è DOPPIA: la Sezione A tutela il caso di incapacità della moglie (marito gestisce i beni di lei); la Sezione B tutela il caso di incapacità del marito (moglie gestisce i beni di lui). Oggi tutti i conti sono cointestati, quindi la Sezione B è precauzionale: la stipuliamo ora per essere pronti in futuro, se il marito dovesse aprire un conto personale (stipendio, pensione, TFR, esigenze varie). Costo zero oggi, valore enorme domani.

---

### Sezione A — Procura Moglie → Marito (beni personali della moglie)
*La sottoscritta moglie [NOME E COGNOME DELLA MOGLIE, CODICE FISCALE] conferisce procura al marito. Da utilizzare se la moglie perde capacità di intendere e volere.*

> **"Desidero conferire una procura speciale a favore di mio marito [NOME E COGNOME DEL MARITO, CODICE FISCALE], valida ed efficace anche nell'eventualità di una sopravvenuta perdita della mia capacità di intendere e di volere, ai sensi e per gli effetti dell'art. 1726 del Codice Civile, con espressa nomina in subordine, in caso di sua premorienza, rinuncia o impedimento, dei miei figli [NOME FIGLIO 1] e [NOME FIGLIO 2], con facoltà di agire anche disgiuntamente tra loro.**  
>  
> **L'oggetto della procura è circoscritto tassativamente alle seguenti incombenze:**  
> 1. **Gestione del conto corrente ordinario e del conto deposito n. [IBAN] intrattenuti presso [Nome Banca].**  
> 2. **Amministrazione e custodia del dossier titoli n. [Numero Dossier] acceso presso Directa SIM.**  
> 3. **Facoltà di disporre versamenti ordinari, modifiche, sospensioni e riattivazioni dei piani di accumulo (PAC) in essere sugli ETF indicati.**  
> 4. **Pagamento puntuale delle rate dei contratti di mutuo gravanti sulle unità immobiliari di mia esclusiva o comproprietà (incluso il finanziamento per cui mio marito figura quale terzo datore d'ipoteca/garante).**  
>  
> **Si escludono espressamente dai poteri conferiti: compravendite o alienazioni di beni immobili, contrazione di nuovi finanziamenti/mutui, elargizione di donazioni e rinunce a diritti ereditari.**  
>  
> **Si dispone che la presente procura speciale spieghi i propri effetti solo previa certificazione medica rilasciata da struttura ospedaliera pubblica attestante lo stato di permanente o temporanea incapacità della sottoscritta."**

---

### Sezione B — Procura Marito → Moglie (beni personali del marito, precauzionale)
*Il sottoscritto marito [NOME E COGNOME DEL MARITO, CODICE FISCALE] conferisce procura alla moglie. Da utilizzare se il marito perde capacità di intendere e volere. Precauzionale: oggi non ci sono beni personali del marito, ma potrebbe servire in futuro.*

> **"Desidero conferire una procura speciale a favore di mia moglie [NOME E COGNOME DELLA MOGLIE, CODICE FISCALE], valida ed efficace anche nell'eventualità di una sopravvenuta perdita della mia capacità di intendere e di volere, ai sensi e per gli effetti dell'art. 1726 del Codice Civile, con espressa nomina in subordine, in caso di sua premorienza, rinuncia o impedimento, dei miei figli [NOME FIGLIO 1] e [NOME FIGLIO 2], con facoltà di agire anche disgiuntamente tra loro.**  
>  
> **L'oggetto della procura è circoscritto tassativamente alle seguenti incombenze:**  
> 1. **Gestione di eventuali conti correnti personali del marito, conti deposito personali o altre posizioni bancarie/postali personali (anche se aperti in futuro), con piena facoltà di operare per versamenti, prelievi, bonifici, disposizioni di pagamento.**  
> 2. **Amministrazione e custodia di eventuali dossier titoli personali del marito accesi presso intermediari finanziari (anche se aperti in futuro).**  
> 3. **Facoltà di disporre versamenti ordinari, modifiche, sospensioni e riattivazioni di piani di accumulo (PAC) personali del marito, se esistenti o futuri.**  
> 4. **Pagamento puntuale delle rate dei contratti di mutuo (già cointestati) e di eventuali finanziamenti futuri, nei limiti delle disponibilità dei conti personali del marito.**  
>  
> **Si escludono espressamente dai poteri conferiti: compravendite o alienazioni di beni immobili, contrazione di nuovi finanziamenti/mutui, elargizione di donazioni e rinunce a diritti ereditari.**  
>  
> **Si dispone che la presente procura speciale spieghi i propri effetti solo previa certificazione medica rilasciata da struttura ospedaliera pubblica attestante lo stato di permanente o temporanea incapacità del sottoscritto."**

---

### Nota Tecnica per il Notaio
Verificare con il notaio prescelto la prassi distrettuale per le procure ad efficacia differita (mandato nell'interesse anche di terzi o dell'incapace). In fase di stipula, chiedere al Notaio se è opportuno redigere le due procure (Sezione A e Sezione B) in un unico atto, così da ridurre i costi notarili e garantire coerenza formale.

---

Registrazione: l'avvenuta stipula delle procure (A e/o B) va annotata sul Foglio 8 (Log Modifiche). Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-10',
    number: 'Foglio 10',
    title: 'Testamenti: Disposizioni per Moglie e per Te',
    subtitle: 'Clausole essenziali per testamento pubblico della moglie e testamento olografo tuo',
    lastUpdated: 'Settembre 2026',
    category: 'legale',
    badge: 'Disposizioni Ereditarie',
    summary: 'Assetto successorio bilanciato: usufrutto vitalizio al marito per le case, nuda proprietà ai figli, esecutore testamentario e testamento reciproco.',
    keyInstructions: [
      'Testamento pubblico di tua moglie: istituisce eredi universali i suoi figli in parti uguali.',
      'Legato di usufrutto a te: usufrutto vitalizio sulle 2 case, esente da cauzione e inventario.',
      'Clausola esecutore testamentario con sostituti: poteri per pagare mutui e spese nei primi 90 giorni attingendo alla liquidità.',
      'Testamento olografo tuo: lascia tutto il tuo patrimonio a tua moglie, nominandola esecutrice.',
      'Nota di verifica legale: il testamento olografo del marito (F12) va verificato dal Notaio per la presenza di figlie di primo matrimonio (legittima). Vedi sezione "Nota di Verifica Legale" nel contentMarkdown. Annotare esito su F8.',
      'Rimandi: F9 (procura), F11 (notaio), F12 (olografo), F8 (log), F6 (casi successori).'
    ],
    warningNote: 'L\'usufrutto vitalizio garantisce che il coniuge superstite mantenga il pieno diritto di abitare o percepire i frutti delle case, mentre i figli acquisiscono la nuda proprietà con considerevoli risparmi d\'imposta.',
    wittyQuote: "Chi trova un testamento chiaro trova un tesoro: niente liti tra parenti, solo affetto, pace e serenità per tutta la famiglia.",
    contentMarkdown: `Rimandi: procura notarile → F9; istruzioni notaio → F11; testamento olografo → F12; log modifiche → F8; casi successori → F6.

---

### 1. Testamento Pubblico di Tua Moglie (da stipulare dal Notaio)
*Testo delle clausole da inserire nel rogito notarile:*

* **Istituzione di Erede:**  
  *"Istituisco eredi universali dei miei beni i miei figli [Nome Figlio 1] e [Nome Figlio 2] in parti perfettamente uguali fra loro."*
* **Legato di Usufrutto Vitalizio a Tuo Favore:**  
  *"Lascio a titolo di legato a mio marito [Nome Tuo, CF] l'usufrutto vitalizio generale sulle seguenti unità immobiliari di mia proprietà: [indicare indirizzi, fogli, particelle e subalterni catastali delle 2 abitazioni]. Dispongo che tale usufrutto sia esente dall'obbligo di prestare cauzione e di redigere formale inventario."*
* **Nomina dell'Esecutore Testamentario con Sostituzione:**  
  *"Nomino quale esecutore testamentario mio marito [Nome Tuo]. Qualora egli non possa o non voglia accettare l'incarico, nomino in sua vece i miei figli con facoltà di agire anche disgiuntamente. All'esecutore conferisco i più ampi poteri consentiti dalla legge per amministrare la massa ereditaria, incassare crediti e provvedere al pagamento dei debiti."*
* **Clausola di Liquidità Immediata (Primi 90 Giorni):**  
  *"Autorizzo espressamente l'esecutore testamentario ad attingere immediatamente alle disponibilità liquide giacenti sui miei conti per provvedere al pagamento delle rate dei mutui in scadenza, delle spese di mantenimento e conservazione degli immobili e delle incombenze funerarie nei primi 90 giorni dall'apertura della successione."*

---

### 2. Tuo Testamento Olografo (Scritto Interamente a Mano)
Da redigere di tuo pugno su carta libera (vedi testo integrale pronto al **Foglio 12**).  
Nomina tua moglie erede universale di ogni tuo bene ed esecutrice testamentaria con pieni poteri.

---

### Nota di Verifica Legale (per il Notaio)

Il testamento olografo del marito (F12) lascia l'intero patrimonio alla moglie. Tuttavia, in presenza di figlie di primo matrimonio, la legge italiana riserva loro la quota di legittima (art. 536 e ss. c.c.). Il testamento resta comunque valido ed efficace per disporre della quota disponibile e per chiarezza delle volontà.

**Verifica da chiedere al Notaio**: che la formulazione del testamento olografo (F12) sia corretta alla luce della presenza delle figlie di primo matrimonio del marito, e che tuteli adeguatamente tutti gli scenari.

**Annotare l'esito della verifica sul Foglio 8** (Log Modifiche). Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-11',
    number: 'Foglio 11',
    title: 'Istruzioni per Appuntamento dal Notaio',
    subtitle: 'Coordinamento degli atti, checklist documentale e bozza email preventivo',
    lastUpdated: 'Settembre 2026',
    category: 'legale',
    badge: 'Checklist Notaio',
    summary: 'Strategia per un unico appuntamento: firma procure A+B con sostituto, testamento pubblico moglie e deposito testamento olografo. Risparmio stimato 200-300€.',
    keyInstructions: [
      'Ordine degli atti: 1. Procura Sez. A (moglie→marito) + Sez. B (marito→moglie precauzionale) — F9, 2. Testamento pubblico moglie — F10, 3. Eventuale deposito testamento olografo — F12.',
      'Documenti da portare: documenti d\'identità e CF di tutti, certificato di matrimonio, visure catastali e atti d\'acquisto, estremi conti e Directa.',
      'Inviare la richiesta preventivo a 2-3 studi notarili della zona usando la bozza pronta.',
      'Registrazione: annotare esito appuntamento (stipula procure, testamento, deposito olografo, eventuali osservazioni Notaio) su F8. Se non è su F8, non è valida.',
      'Rimandi: F9 (procure A+B), F10 (testamento pubblico), F12 (olografo), F8 (log).'
    ],
    warningNote: 'Richiedere sempre un preventivo scritto onnicomprensivo di imposte di registro, bolli, archivio notarile e onorario professionale prima di confermare la data.',
    wittyQuote: "Un solo appuntamento, tre atti in un colpo solo e preventivo concordato. Anche con il notaio ho pensato al vostro portafoglio!",
    contentMarkdown: `Rimandi: procure (Sezione A + Sezione B) → F9; testamento pubblico moglie → F10; testamento olografo marito → F12; log modifiche → F8.

---

### Coordinamento Temporale degli Atti
Concentrare la stipula in un'**unica seduta notarile** permette di conseguire un risparmio stimato di circa **200 - 300€** sui diritti di studio e apertura pratica:
1. **Firma delle due Procure Speciali per Incapacità (Foglio 9, Sezioni A e B)**:
• Sezione A — moglie→marito: gestione beni personali della moglie (Directa, conto deposito, conti correnti, PAC, mutui)
• Sezione B — marito→moglie: gestione beni personali del marito (precauzionale, oggi nessun conto personale). Entrambe con sostituti i figli e con clausola art. 1726 c.c. (efficacia anche in caso di sopravvenuta incapacità).
2. **Firma del Testamento pubblico notarile** di tua moglie (Foglio 10).
3. **Deposito fiduciario del tuo Testamento olografo** (opzionale, costo ~20-30€ di repertorio).

---

### Documentazione da Portare all'Incontro
* Documenti di riconoscimento in corso di validità e tessere del Codice Fiscale di:
  * Marito, Moglie e di entrambi i Figli.
* **Estratto per riassunto dell'atto di matrimonio** (richiedibile online su ANPR con SPID o presso l'ufficio anagrafe comunale).
* Copia dell'atto notarile di compravendita e visure catastali aggiornate delle due abitazioni.
* Elenco formale delle posizioni bancarie (IBAN conti correnti, conti deposito e numero rapporto Directa SIM).

**E inoltre**: copia del testamento olografo del marito (F12, in busta chiusa da depositare dal Notaio).

---

### Testo della Mail per Richiesta Preventivo
*(Inviare a 2 o 3 studi notarili del proprio circondario)*

\`\`\`text
Oggetto: Richiesta preventivo congiunto – Procure Speciali (A e B, art. 1726 c.c.) e Testamento pubblico

Gentile Studio Notarile,
vorremmo fissare un appuntamento per stipulare contestualmente i seguenti atti:
1. Due Procure Speciali, entrambe con subentro dei figli e ad efficacia differita in caso di sopravvenuta incapacità (art. 1726 c.c.):
   a) Procura speciale conferita da mia moglie a mio favore, avente ad oggetto la gestione dei suoi rapporti bancari, del dossier titoli Directa SIM e del pagamento delle rate dei mutui;
   b) Procura speciale conferita da me a favore di mia moglie, avente ad oggetto la gestione dei miei rapporti bancari personali (precauzionale: oggi non ho conti personali, ma potrebbe servire in futuro);
2. Testamento pubblico di mia moglie, contenente istituzione di eredi universali a favore dei figli, legato di usufrutto generale vitalizio a favore del sottoscritto e nomina di esecutore testamentario;
3. (Eventuale) Deposito formale del mio testamento olografo.

Alleghiamo generalità anagrafiche e siamo pronti a trasmettere visure catastali ed estremi patrimoniali.
Restiamo in attesa di un vostro cortese preventivo dettagliato e delle prime disponibilità in agenda.
Cordiali saluti.
\`\`\`

---

### Registrazione Esito Appuntamento

Dopo l'appuntamento dal Notaio:
- Annotare sul **Foglio 8** (Log Modifiche) l'avvenuta stipula delle procure (A e/o B), del testamento pubblico della moglie e dell'eventuale deposito dell'olografo, con la data esatta.
- Se il Notaio ha sollevato osservazioni (es. sulla legittima delle figlie di primo matrimonio, vedi F10), annotarle su F8.
- **Se non è su F8, non è valida.**`,
    attachments: []
  },
  {
    id: 'foglio-12',
    number: 'Foglio 12',
    title: 'Testo del Tuo Testamento Olografo (Pronto da Copiare)',
    subtitle: 'Formula giuridicamente perfetta da copiare a mano con inchiostro indelebile',
    lastUpdated: 'Settembre 2026',
    category: 'legale',
    badge: 'Olografo',
    summary: 'Trascrizione fedele per il testamento olografo: regole di redazione (autografia, data in lettere, firma) per evitare nullità.',
    keyInstructions: [
      'Scrivere tutto interamente a mano su un foglio bianco pulito (carta formato A4 o protocollo).',
      'Usare esclusivamente penna a inchiostro blu o nero. MAI scrivere al computer, MAI stampare.',
      'Data scritta rigorosamente in lettere (es. "venticinque settembre duemilaventisei").',
      'Firma finale per esteso, leggibile e identica a quella apposta sul documento d\'identità.',
      'Se si commette un errore o una sbavatura: NON usare bianchetto o correttori. Ricominciare su un foglio nuovo.',
      'Nota di verifica legale: il testamento va verificato dal Notaio per la presenza di figlie di primo matrimonio (legittima). Vedi sezione "Nota di Verifica Legale". Annotare esito su F8.',
      'Conservazione: busta chiusa, faldone fisico o deposito notarile. Annotare su F8.',
      'Aggiornare il testamento se cambiano stato civile, figli o patrimonio. Strappare il vecchio e riscrivere.',
      'Rimandi: F10 (testamenti), F11 (notaio), F9 (procura), F8 (log).'
    ],
    warningNote: 'L\'autografia è un requisito di validità assoluto: se anche una sola parola è scritta a macchina o da altra persona, il testamento è nullo.',
    wittyQuote: "Scritto a mano con il cuore e con affetto sincero: le mie ultime volontà terrene in attesa di rivederci nella gioia lassù.",
    contentMarkdown: `Rimandi: testamenti e clausole moglie → F10; istruzioni notaio → F11; procura → F9; log modifiche → F8.

---

### Regole di Scrittura Indispensabili
* **Nessun mezzo meccanico:** Vietato categoricamente l'uso di PC, stampante, macchina da scrivere o scrittura guidata.
* **Supporto:** Un comune foglio di carta bianco senza righe né intestazioni.
* **Correzioni:** Nessuna cancellatura, abrasione o correttore liquido. Se si sbaglia una parola, strappare il foglio e ricominciare daccapo.
* **Conservazione:** Inserire il foglio piegato in una busta chiusa recante all'esterno la scritta *"Mio Testamento Olografo"*, riposta nel faldone o presso il notaio.

---

### Testo da Copiare a Mano di Tuo Pugno

\`\`\`text
Testamento olografo

Io sottoscritto [IL TUO NOME E COGNOME],
nato a [LUOGO DI NASCITA] il [DATA DI NASCITA],
codice fiscale [IL TUO CODICE FISCALE],

revocando ogni mia precedente disposizione testamentaria,

dispongo che alla mia morte l'intero mio patrimonio, ovunque esso
si trovi e qualunque ne sia la natura, venga devoluto a mia moglie
[NOME E COGNOME DI TUA MOGLIE],
nata a [LUOGO DI NASCITA DI TUA MOGLIE] il [DATA DI NASCITA DI TUA MOGLIE],
codice fiscale [CODICE FISCALE DI TUA MOGLIE].

Nomino mia moglie esecutrice testamentaria con i più ampi poteri
consentiti dalla legge.

Luogo: [CITTÀ], lì [DATA IN LETTERE – es. venticinque settembre duemilaventisei]

[LA TUA FIRMA PER ESTESO IDENTICA AL DOCUMENTO D'IDENTITÀ]
\`\`\`

---

### Nota di Verifica Legale (per il Notaio)

Il testamento olografo lascia l'intero patrimonio alla moglie. Tuttavia, in presenza di figlie di primo matrimonio, la legge italiana riserva loro la quota di legittima (art. 536 e ss. c.c.). Il testamento resta comunque valido ed efficace per disporre della quota disponibile e per chiarezza delle volontà.

**Verifica da chiedere al Notaio**: che la formulazione del testamento sia corretta alla luce della presenza delle figlie di primo matrimonio del marito, e che tuteli adeguatamente tutti gli scenari.

**Annotare l'esito della verifica sul Foglio 8** (Log Modifiche). Se non è su F8, non è valida.

---

### Conservazione e Aggiornamento

**Dopo aver scritto il testamento di tuo pugno:**
1. Chiudilo in una busta chiusa con la scritta esterna "Mio Testamento Olografo" (vedi regola sopra).
2. Conservalo in luogo sicuro: nel faldone fisico (F0) oppure depositalo dal Notaio (opzionale, costo ~20-30€ di repertorio). Il deposito notarile è consigliato per evitare smarrimenti o contestazioni.
3. Annotare l'avvenuta scrittura e l'eventuale deposito sul **Foglio 8** (Log Modifiche). Se non è su F8, non è valida.

**Quando aggiornare il testamento:**
- Cambio di stato civile (matrimonio, divorzio, vedovanza)
- Nascita di figli o nipoti
- Modifiche patrimoniali rilevanti (acquisto/vendita immobili, eredità ricevute)
- Cambio di volontà sulla destinazione dei beni
In questi casi: strappare il vecchio testamento (o farlo revocare dal Notaio) e scriverne uno nuovo di tuo pugno.`,
    attachments: []
  },
  {
    id: 'foglio-13',
    number: 'Foglio 13',
    title: 'Delega Operativa in Banca (Conti da 42k)',
    subtitle: 'Procedura allo sportello, formula esatta e checklist di convalida',
    lastUpdated: 'Settembre 2026',
    category: 'finanza',
    badge: 'Sportello Banca',
    summary: 'Come attivare la delega a firma disgiunta sul conto della moglie per operare su bonifici e mutui. Test dei 3 minuti.',
    keyInstructions: [
      'Recarsi allo sportello insieme a tua moglie.',
      'Richiedere espressamente il modulo per "delega operativa a firma disgiunta", NON procura generale.',
      'Checklist di 3 minuti dopo l\'appuntamento: fare subito un bonifico di prova da 1€ con sola firma tua.',
      'Verificare che sull\'app home banking il conto appaia tra i collegati entro 24 ore.',
      'Nota di verifica legale: la delega bancaria ABI è complementare alla procura F9 Sez. A (art. 1726 c.c.), non alternativa. Verificare con il Notaio la coesistenza. Annotare su F8.',
      'Registrazione: annotare data attivazione e esito collaudo su F8.',
      'Rimandi: F9 (procura Sez. A), F2 (conti), F14 (mutui), F10 (testamento), F8 (log).'
    ],
    warningNote: 'Non accettare deleghe con scadenza a 6 o 12 mesi. La delega operativa standard ABI è a tempo indeterminato, revocabile in qualsiasi momento.',
    wittyQuote: "Dentro: la mia vita, i miei segreti e la frase magica da dire al direttore di banca: 'Firma disgiunta, grazie!'",
    contentMarkdown: `Rimandi: procura Sezione A (moglie→marito) → F9; conti liquidità → F2; mutui → F14; testamento → F10; log modifiche → F8.

---

### Frase Esatta da Pronunciare allo Sportello
*(Presentarsi in filiale insieme a tua moglie muniti di documenti e codici fiscali)*

> **“Buongiorno, siamo qui per attivare formalmente una delega operativa a firma disgiunta sul conto corrente/deposito n. [Numero Conto] intestato a mia moglie.**  
> **Desideriamo che io, [Tuo Nome e Cognome, Codice Fiscale], possa effettuare in piena autonomia bonifici, pagamenti di rate mutuo, gestione utenze e prelievi anche in assenza fisica della titolare.**  
> **Ci occorre lo specifico modulo bancario di delega operativa a firma disgiunta, non una procura generale.”**

---

### Checklist di Collaudo in 3 Minuti (Post-Firma)
1. **Verifica della dicitura:**  
   Sul modulo controfirmato deve comparire a chiare lettere la menzione **“Firma Disgiunta”**. Se compare la dicitura “Firma Congiunta” o “Procura Generale”, chiedere l'immediata rettifica.
2. **Bonifico di prova da 1€:**  
   Disporre un bonifico di 1 euro dal conto di tua moglie verso il proprio conto, autorizzandolo **esclusivamente con le proprie credenziali/firma**. Se l'ordine viene inoltrato senza richiedere conferme OTP a tua moglie, la delega è operativa.
3. **Visibilità sull'Home Banking:**  
   Entro 24 ore, il rapporto deve risultare associato al tuo profilo internet banking tra i conti abilitati alla disposizione.

---

### Ambito di Validità
* Questa delega è una **delega bancaria operativa standard ABI**, revocabile in qualsiasi momento. La sua efficacia NON è garantita in caso di sopravvenuta incapacità della titolare: per coprire anche quello scenario è indispensabile la **Procura Notarile Sezione A (F9 — moglie→marito)** ex art. 1726 c.c. La delega e la procura sono complementari, non alternative.
* *Promemoria:* In caso di decesso del titolare del conto, la delega cessa ex lege e subentrano le clausole testamentarie dell'esecutore (Foglio 10).

**Nota di verifica legale (per il Notaio)**: chiedere al Notaio se la delega operativa bancaria (ABI) può coesistere con la procura ex art. 1726 c.c. senza conflitti, e se in caso di incapacità della titolare la banca accetterà la procura Sezione A (F9) come strumento di gestione. Annotare l'esito sul Foglio 8.

---

### Registrazione Attivazione

Dopo l'attivazione della delega in banca:
- Annotare sul **Foglio 8** (Log Modifiche) la data di attivazione, il numero di conto, e l'esito della checklist di collaudo (bonifico di prova 1€, visibilità home banking).
- Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-14',
    number: 'Foglio 14',
    title: 'Mutui: Cointestazione e Garanzia',
    subtitle: 'Differenze procedurali tra Mutuo 1 (50/50) e Mutuo 2 (intestato a lei + garante)',
    lastUpdated: 'Settembre 2026',
    category: 'finanza',
    badge: 'Gestione Mutui',
    summary: 'Tabella comparativa: cosa accade se muore la moglie, se muori tu o in caso di incapacità. Azioni preventive immediate.',
    keyInstructions: [
      'Mutuo 1 (prima casa): cointestato al 50% con tua moglie.',
      'Mutuo 2 (seconda casa): intestato unicamente a tua moglie, tu figuri come garante.',
      'Azione immediata 1: impostare addebito rata su conto cointestato o su conto delegato con delega operativa attiva.',
      'Azione immediata 2: specificare nella procura e nel testamento le due distinte posizioni mutuo al notaio.',
      'Nota di verifica legale: la distinzione Mutuo 1 (cointestato 50/50) vs Mutuo 2 (intestato a lei + garante) è cruciale. Verificare con il Notaio la formulazione della procura F9 Sez. A e del testamento F10. Annotare esito su F8.',
      'Rimandi: F9 (procura Sez. A), F3 (TCM), F2 (conti), F13 (delega), F10 (testamento), F8 (log).'
    ],
    warningNote: 'Se la moglie perde capacità senza procura notarile, la banca blocca il conto personale e non puoi pagare la rata del Mutuo 2.',
    wittyQuote: "Due mutui, zero ansia: la banca ha i suoi contratti, ma noi abbiamo il nostro cuscinetto. Sorridete alla vita!",
    contentMarkdown: `Rimandi: procura Sezione A (moglie→marito) → F9; polizze TCM → F3; conti liquidità → F2; delega bancaria → F13; testamento moglie → F10; log modifiche → F8.

---

### Quadro Contrattuale in Essere
* **Mutuo 1 (Prima Casa):** Finanziamento cointestato al **50% tra marito e moglie**. Entrambi debitori principali solidali.
* **Mutuo 2 (Seconda Casa):** Finanziamento intestato **esclusivamente a tua moglie**, con tuo marito in veste di **terzo garante / fideiussore**.

---

### Tabella Comparativa degli Scenari Possibili

| Evento Critico | Mutuo 1 (Cointestato 50/50) | Mutuo 2 (Intestato a Lei + Garante) |
| :--- | :--- | :--- |
| **Decesso di Tua Moglie** | Tu continui regolarmente a pagare le rate (in qualità di condebitore solidale). La quota del 50% dell'immobile va in successione. | Il debito residuo trasla in capo agli eredi testamentari (figli). La banca chiama il garante solo se gli eredi omettono i pagamenti. |
| **Decesso di Tuo Marito** | Non mutano le condizioni contrattuali: tua moglie corrisponde la propria metà o subentra. | La garanzia cessa o viene assorbita. Tua moglie rimane la debitrice principale esclusiva. |
| **Perdita di Capacità di Tua Moglie (Senza Procura)** | Puoi continuare a versare la rata poiché sei già cointestatario del mutuo e del conto. | **Rischio blocco:** non puoi disporre pagamenti dal conto personale di lei. La banca insoluta la rata. |
| **Perdita di Capacità (Con Procura Speciale F9 — Sezione A (moglie→marito))** | Piena continuità operativa tramite i poteri speciali delegati. | Piena continuità operativa: attingi dai conti autorizzati ed eviti more o segnalazioni a sofferenza. |

---

### Azioni Preventive Urgenti da Attuare
1. **Addebito Diretto Permanente (SDD):**  
   Assicurarsi che l'addebito delle rate di ambedue i mutui sia instradato su un conto con delega operativa a firma disgiunta (Foglio 13) o sul conto cointestato, di modo che l'eventuale blocco cautelare del conto monointestato non interrompa il flusso dei pagamenti.
2. **Dichiarazione per gli Atti Notarili:**  
   Nella **Procura Sezione A (F9 — moglie→marito)** e nel **testamento (F10)**, precisare al notaio la dicitura:  
   *“Si evidenzia che uno dei contratti di mutuo è cointestato in solido con il coniuge, mentre il secondo finanziamento è intestato unicamente alla testatrice con il coniuge interveniente quale garante/fideiussore.”*

---

### Nota di Verifica Legale (per il Notaio)

La distinzione tra i due mutui è cruciale per la successione e per la gestione in caso di incapacità:
- **Mutuo 1 (cointestato 50/50)**: entrambi coniugi sono debitori solidali. In caso di incapacità della moglie, il marito può continuare a pagare come cointestatario.
- **Mutuo 2 (intestato a lei + garante marito)**: in caso di incapacità della moglie, il conto personale potrebbe essere bloccato dalla banca. La Procura Sezione A (F9) consente al marito di operare, ma va verificato con il Notaio che la procura sia accettata dalla banca per il pagamento del mutuo.

**Verifica da chiedere al Notaio**: che la formulazione della Procura Sezione A (F9) e del testamento (F10) rifletta correttamente questa distinzione, e che la banca accetterà la procura per la gestione del Mutuo 2 in caso di incapacità della moglie.

**Annotare l'esito della verifica sul Foglio 8** (Log Modifiche). Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-15',
    number: 'Foglio 15',
    title: 'Manifesto — Inno alla Vita',
    subtitle: 'Messaggio solare di commiato e indicazioni tipografiche per le onoranze funebri',
    lastUpdated: 'Novembre 2026',
    category: 'famiglia',
    badge: 'Inno alla Vita',
    summary: 'Editor interattivo e anteprima A4 stampabile del proprio Manifesto positivo: gratitudine, invito a brindare alla vita e istruzioni anticonvenzionali per i manifesti.',
    keyInstructions: [
      'Scrivere e personalizzare il proprio messaggio di gratitudine e gioia di vivere.',
      'Vietare espressamente annunci lugubri, cornici nere spesse o frasi convenzionali.',
      'Stampare la versione definitiva A4 e consegnarla nel faldone insieme alle foto scelte.',
      'Registrazione: annotare modifiche al testo/firma/data su F8. Se non è su F8, non è valida.',
      'Rimandi: F0 (regole), F10 (testamento), F6 (istruzioni moglie), F8 (log).'
    ],
    wittyQuote: 'Niente musi lunghi: alzate un calice, raccontate la mia barzelletta preferita e continuate a vivere al massimo!',
    contentMarkdown: `Rimandi: regole base → F0; testamento e volontà → F10; istruzioni per moglie → F6; log modifiche → F8.

---

### Manifesto — Inno alla Vita
Questo foglio custodisce le volontà comunicative ed emotive per salutare familiari e amici con il sorriso. Utilizza l'editor interattivo integrato qui sopra per personalizzare il testo, visualizzare in tempo reale l'impaginazione A4 e stampare la copia da allegare al faldone fisico.

---

### Registrazione Modifiche
Qualsiasi modifica al testo del Manifesto, alla firma o alla data va annotata sul Foglio 8 (Log Modifiche). Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-16',
    number: 'Foglio 16',
    title: 'Generatore QR Adesivi Riservati',
    subtitle: 'Etichette A4 (4cm × 8cm) con Token anonimo e PIN protetto in SHA-256',
    lastUpdated: 'Novembre 2026',
    category: 'famiglia',
    badge: 'QR Adesivi',
    summary: 'Crea destinatari riservati con PIN hashato in SHA-256, genera etichette adesive A4 con Token UUID univoco e stampa i bollini per i santini personalizzati.',
    keyInstructions: [
      'Ogni QR code contiene esclusivamente un Token UUID anonimo (mai nomi o messaggi).',
      'Il PIN personale viene trasformato in hash SHA-256 tramite Web Crypto API prima del salvataggio.',
      'Stampa il foglio A4 di etichette 4cm × 8cm per applicarle sui rispettivi santini.',
      'Sicurezza: il QR contiene solo Token UUID, il PIN è salvato solo come hash SHA-256. Mai condividere il PIN in chiaro.',
      'Demo: i 3 destinatari demo vanno sostituiti con destinatari reali prima della stampa definitiva. Annotare la sostituzione su F8.',
      'Rimandi: F17 (scanner), F15 (manifesto), F8 (log).'
    ],
    wittyQuote: 'Ogni etichetta è una piccola capsula del tempo segreta: si apre solo con la chiave giusta!',
    contentMarkdown: `Rimandi: scanner QR → F17; manifesto e messaggio collettivo → F15; log modifiche → F8.

---

### Generatore QR Adesivi Riservati
Configura i destinatari autorizzati e genera il foglio A4 con etichette adesive da 4 cm × 8 cm pronto per la stampa.

---

### Registrazione Modifiche
Qualsiasi modifica ai destinatari (aggiunta, eliminazione, cambio PIN, cambio messaggio) va annotata sul Foglio 8 (Log Modifiche). Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-17',
    number: 'Foglio 17',
    title: 'Scanner QR & Verifica Doppia Chiave',
    subtitle: 'Simulazione sblocco santino speciale con Fallback Elegante su Inno alla Vita',
    lastUpdated: 'Novembre 2026',
    category: 'famiglia',
    badge: 'Scanner QR',
    summary: 'Simula la lettura del QR adesivo: verifica simultanea di Token, Nome e PIN SHA-256, con fallback silenzioso al messaggio pubblico se le chiavi non coincidono.',
    keyInstructions: [
      'Seleziona o incolla il Token UUID presente sul QR adesivo.',
      'Inserisci Nome e PIN personale per sbloccare il messaggio riservato.',
      'In caso di mancata corrispondenza, il sistema mostra con naturalezza il saluto pubblico del Manifesto.',
      'Sicurezza: la verifica richiede Token + Nome + PIN esatti. In caso di mancata corrispondenza, il sistema mostra il Manifesto pubblico (F15), senza messaggi di errore.',
      'Rimandi: F16 (creazione QR), F15 (manifesto pubblico), F8 (log).'
    ],
    wittyQuote: 'Se sei tu la persona giusta, il messaggio si apre; altrimenti trovi comunque un sorriso ad accoglierti.',
    contentMarkdown: `Rimandi: creazione destinatari e QR → F16; messaggio pubblico (fallback) → F15; log modifiche → F8.

---

### Scanner QR & Verifica Doppia Chiave
Usa questo simulatore per verificare il comportamento dello sblocco a doppia chiave e del Fallback Elegante.

### Registrazione Modifiche
Qualsiasi modifica al comportamento dello Scanner o al fallback va annotata sul Foglio 8 (Log Modifiche). Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-18',
    number: 'Foglio 18',
    title: 'Archivio Documenti e Polizze',
    subtitle: 'Custodia digitale locale di polizze vita, contratti e allegati PDF per persona',
    lastUpdated: 'Novembre 2026',
    category: 'assicurazioni',
    badge: 'Archivio PDF',
    summary: 'Carica, organizza per persona (Madre, Padre, Figli), visualizza e stampa in sicurezza i documenti PDF direttamente dalla memoria locale del browser.',
    keyInstructions: [
      'Associa ogni documento PDF alla persona di riferimento (es. Polizza Madre o Polizza Padre).',
      'Tutti i file restano salvati localmente nel browser senza invio ad alcun server esterno.',
      'Usa Apri o Stampa per consultare il PDF in sicurezza tramite Blob MIME application/pdf.',
      'Backup: esporta regolarmente il JSON di backup e conservalo in copia esterna (es. chiavetta USB o cartella dedicata) — IndexedDB è locale al browser.',
      'Rimandi: F3 (polizze TCM), F11 (istruzioni notaio), F9 (procure), F14 (mutui), F19 (SOS emergenza), F8 (log).'
    ],
    wittyQuote: 'Tutte le polizze al loro posto, pronte in un clic: zero scartoffie perse nei cassetti!',
    contentMarkdown: `Rimandi: polizze TCM e coperture → F3; istruzioni notaio → F11; procure notarili → F9; mutui e garanzie → F14; emergenza SOS → F19; log modifiche → F8.

---

### Archivio Documenti e Polizze
Utilizza l'archivio interattivo qui sopra per custodire le copie PDF di polizze TCM, contratti e documenti familiari.

### Registrazione Modifiche
Qualsiasi aggiunta, sostituzione o eliminazione di documenti ufficiali (polizze, procure, atti bancari) va annotata sul Foglio 8 (Log Modifiche) e inclusa nel backup JSON periodico. Se non è su F8, non è tracciata.`,
    attachments: []
  },
  {
    id: 'foglio-19',
    number: 'Foglio 19',
    title: 'SOS Famiglia — Cosa Devo Fare Adesso',
    subtitle: 'Guida statica di emergenza a lettura immediata per i primi 30 giorni',
    lastUpdated: 'Novembre 2026',
    category: 'famiglia',
    badge: 'SOS Emergenza',
    summary: 'Guida statica e immediata per moglie o figli in caso di evento improvviso: riepilogo in cima "Cosa fare adesso" e dettagli completi per i 3 passi (Giorno 1-3, Giorno 15, Giorno 30) negli scenari Decesso e Incapacità.',
    keyInstructions: [
      'Apri il foglio e consulta subito il riepilogo in cima "Cosa fare adesso" per Decesso o Incapacità.',
      'Segui con calma i 3 passi in ordine cronologico (Giorno 1-3, Giorno 15, Giorno 30).',
      'Rispetta rigorosamente il riquadro "Cosa NON FARE" per evitare errori irreversibili.',
      'Consulta la rubrica rapida dei contatti in fondo al foglio e l’Archivio Documenti (Foglio 18).',
      'Rimandi: F6 (casi successori), F10-F11 (testamento), F9 (procure), F3 (polizze), F2 (conti), F18 (archivio), F8 (log).'
    ],
    wittyQuote: 'Niente panico: respira a fondo, qui trovi subito tutto scritto nero su bianco.',
    contentMarkdown: `Rimandi: casi successori dettagliati → F6; testamento e successione → F10, F11; procure → F9; polizze TCM → F3; conti liquidità → F2; archivio documenti → F18; log modifiche → F8.

---

### SOS Famiglia — Guida Statica di Emergenza
Questo foglio è completamente statico e stampabile: in caso di emergenza contiene subito in cima il riepilogo dei 3 passi (Giorno 1-3, Giorno 15, Giorno 30) per Decesso e Incapacità, seguito dai dettagli di Cosa FARE, Cosa NON FARE e Contatti.

### Registrazione Modifiche
Qualsiasi modifica alle procedure di emergenza (modifica passi, cambio contatti) va annotata sul Foglio 8 (Log Modifiche). Se non è su F8, non è valida.`,
    attachments: []
  },
  {
    id: 'foglio-20',
    number: 'Foglio 20',
    title: 'Etichette e Dorsetti per il Faldone Fisico',
    subtitle: 'Strisce A4 stampabili per il dorso del raccoglitore ad anelli con QR code identificativo',
    lastUpdated: 'Novembre 2026',
    category: 'regole',
    badge: 'Dorsetti A4',
    summary: 'Genera e stampa un foglio A4 con due strisce verticali affiancate per il dorso del faldone fisico (larghezza personalizzabile 3–8 cm, default 4 cm) complete di QR code per riconoscimento immediato a faldone chiuso.',
    keyInstructions: [
      'Configura titolo, sottotitolo, larghezza del dorso in cm (default 4 cm) e URL del QR code.',
      'Apri la scheda per la stampa impostando scala 100% su formato A4 verticale.',
      'Ritaglia lungo la linea tratteggiata e inserisci il dorsetto nella tasca del raccoglitore ad anelli.'
    ],
    wittyQuote: 'Così il faldone si riconosce subito anche chiuso sullo scaffale — basta inquadrare il QR code!',
    contentMarkdown: `### Etichette e Dorsetti per il Faldone Fisico
Utilizza lo strumento qui sopra per personalizzare titolo, larghezza in centimetri e QR code del dorsetto, quindi stampa il foglio A4 e ritaglia lungo il tratteggio.`,
    attachments: []
  },
  {
    id: 'foglio-21',
    number: 'Foglio 21',
    title: 'Accessi, Contatti e Password',
    subtitle: 'Tutti i link ai tuoi conti e alle app importanti. Le password NON sono qui: annotale a mano sulla copia stampata, da custodire in busta sigillata.',
    lastUpdated: '05/11/2026',
    category: 'famiglia',
    badge: 'Accessi A4',
    summary: 'Unifica l\'elenco cliccabile dei link a banche, investimenti, assicurazioni ed enti (Sezione A) e la tabella stampabile per annotare le password a mano in busta sigillata (Sezione B).',
    keyInstructions: [
      'Compila o aggiorna la tabella dei link (Sezione A) con tutti i conti e le app importanti.',
      'NON scrivere mai password nell\'app: usa "Stampa Foglio A4" e compila a mano la Sezione B sulla copia cartacea.',
      'Custodisci la copia stampata in una busta sigillata in luogo sicuro (cassaforte o cassetto con chiave).'
    ],
    warningNote: 'NON scrivere le password nell\'app. Le password vanno annotate SOLO sulla copia stampata, a mano, e custodite in busta sigillata.',
    wittyQuote: 'Link subito a portata di clic, password al sicuro solo su carta in busta sigillata.',
    contentMarkdown: `### Accessi, Contatti e Password
Utilizza la Sezione A per tenere aggiornati i link ai conti e alle app importanti e la Sezione B come griglia stampabile per annotare le password esclusivamente a mano sulla copia cartacea da custodire in busta sigillata.`,
    attachments: []
  }
];

export const INITIAL_SHEETS: VademecumSheet[] = [
  ...OFFICIAL_SHEET_ORDER
    .map((id) => RAW_INITIAL_SHEETS.find((s) => s.id === id))
    .filter((s): s is VademecumSheet => Boolean(s)),
  ...RAW_INITIAL_SHEETS.filter((s) => !OFFICIAL_SHEET_ORDER.includes(s.id))
];
