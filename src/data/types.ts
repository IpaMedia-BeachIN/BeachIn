/**
 * Tipi del dominio BeachIn.
 * Unico punto in cui vivono le interfacce: i seed producono questi tipi,
 * l'api li restituisce, le pagine li consumano.
 */

// ————————————————————————————————————————————————————————————
// Calendario / serie giornaliera (fonte di verità dei numeri)
// ————————————————————————————————————————————————————————————

export type Periodo = 'bassa' | 'media' | 'alta' | 'altissima'
export type Meteo = 'sole' | 'poco_nuvoloso' | 'nuvoloso' | 'pioggia' | 'temporale'
export type Fascia = 'mattina' | 'pranzo' | 'pomeriggio' | 'sera'

/** Un giorno della stagione. Sommando questi record si ottengono tutti i totali. */
export interface GiornoStagione {
  data: string // ISO gg
  periodo: Periodo
  meteo: Meteo
  tempMax: number
  consuntivo: boolean // true se data <= oggi (dato reale), false se proiezione
  // Occupazione
  postazioniOccupate: number
  occupazione: number // frazione 0–1
  presenze: number
  // Ristorazione
  copertiPranzo: number
  copertiCena: number
  // Incassi per centro
  incassoSpiaggia: number
  incassoBar: number
  incassoRistorante: number
  incassoNoleggi: number
  incassoEventi: number
  scontrinoMedioBar: number
  // Confronto anno precedente (stessa data 2025)
  occupazioneAnnoScorso: number
  incassoSpiaggiaAnnoScorso: number
}

// ————————————————————————————————————————————————————————————
// Arenile
// ————————————————————————————————————————————————————————————

export type FilaId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I'

export type TipologiaPostazione =
  | 'ombrellone_2_lettini'
  | 'ombrellone_2_sdraio'
  | 'ombrellone_lettino_sdraio'
  | 'gazebo'
  | 'tenda'

export type StatoPostazione =
  | 'libera'
  | 'occupata'
  | 'prenotata'
  | 'stagionale'
  | 'fuori_servizio'

export interface Postazione {
  id: string // es. "A-01"
  fila: FilaId
  numero: number // 1..20
  tipologia: TipologiaPostazione
  stato: StatoPostazione
  clienteId?: string
  periodoDal?: string
  periodoAl?: string
  tariffaApplicata?: number // € per il periodo assegnato
  contoBarId?: string
  note?: string
}

export type StatoStruttura = 'libera' | 'occupata' | 'stagionale' | 'manutenzione'

export interface Cabina {
  id: string
  numero: number
  stato: StatoStruttura
  clienteId?: string
}

export interface Armadietto {
  id: string
  numero: number
  stato: StatoStruttura
  clienteId?: string
}

export interface Doccia {
  id: string
  numero: number
  tipo: 'fredda' | 'calda'
}

export interface Torretta {
  id: string
  nome: string
  fila: FilaId
}

// ————————————————————————————————————————————————————————————
// Clienti
// ————————————————————————————————————————————————————————————

export type TipologiaCliente =
  | 'stagionale'
  | 'mensile'
  | 'quindicinale'
  | 'settimanale'
  | 'giornaliero'
  | 'occasionale'

export interface Cliente {
  id: string
  nome: string
  cognome: string
  telefono: string
  email: string
  tipologia: TipologiaCliente
  componenti: number
  conBambini: boolean
  postazionePreferita?: string
  postazioneId?: string // assegnata in stagione (per stagionali/periodici)
  clienteDaAnni: number
  saldoAperto: number
  valoreStagione: number // € generato nella stagione corrente
  note?: string
}

// ————————————————————————————————————————————————————————————
// Tariffe
// ————————————————————————————————————————————————————————————

export type Durata =
  | 'giornaliera'
  | 'mezza_giornata'
  | 'settimanale'
  | 'quindicinale'
  | 'mensile'
  | 'stagionale'

export type StatoListino = 'bozza' | 'pubblicato'

export interface VoceTariffa {
  id: string
  periodo: Periodo
  fila: FilaId
  tipologia: TipologiaPostazione
  durata: Durata
  prezzo: number
  validaDal: string
  validaAl: string
  stato: StatoListino
}

export type CategoriaAccessoria =
  | 'ingresso'
  | 'servizi'
  | 'noleggio'
  | 'parcheggio'
  | 'sconto'

export interface TariffaAccessoria {
  id: string
  nome: string
  categoria: CategoriaAccessoria
  prezzo: number // negativo per gli sconti (in %) → vedi campo percentuale
  percentuale?: boolean // se true, prezzo è uno sconto in %
  unita: string // "al giorno", "a settimana", "una tantum"...
  stato: StatoListino
}

// ————————————————————————————————————————————————————————————
// Bar
// ————————————————————————————————————————————————————————————

/** Id della categoria del bar (= `SezioneBar.id`; categorie modificabili dal Listino). */
export type CategoriaBar = string

export interface SezioneBar {
  id: string
  nome: string
}

export interface ArticoloBar {
  id: string
  nome: string
  categoria: CategoriaBar
  prezzoVendita: number
  costoAcquisto: number
  giacenza: number
  sogliaRiordino: number
  unita: string
  /** false = esaurito/nascosto in ComandApp e nelle Comande (resta nel listino). */
  disponibile?: boolean
  /** Foto per i menu (URL o data URI ridimensionato). */
  foto?: string
}

export interface RigaConto {
  articoloId: string
  nome: string
  quantita: number
  prezzoUnitario: number
  ora: string
}

export interface ContoOmbrellone {
  id: string
  postazioneId: string
  clienteId?: string
  aperto: boolean
  righe: RigaConto[]
  apertoIl: string
}

export interface VenditaBarGiorno {
  data: string
  incasso: number
  costoMerce: number
  numScontrini: number
  scontrinoMedio: number
  perCategoria: Record<CategoriaBar, number>
  perFascia: Record<Fascia, number>
}

// — Comande dall'ombrellone (servizio in spiaggia) —
/** Flusso al bar: nuova → presa in carico → in preparazione → pronta. */
export type StatoComanda = 'in_attesa' | 'presa_in_carico' | 'in_preparazione' | 'pronta'

export interface RigaComanda {
  articoloId: string
  nome: string
  quantita: number
  prezzoUnitario: number
}

export interface Comanda {
  id: string
  ombrellone: string // es. "A-12" o numero libero
  righe: RigaComanda[]
  totale: number
  stato: StatoComanda
  ora: string // HH:mm di invio
  note?: string
  /** 'app' = inviata dal bagnante con ComandApp; 'bar' = presa al banco. */
  origine?: 'app' | 'bar'
  cliente?: string
  /** Istante di invio (ms), per l'ordinamento tra dispositivi. */
  ts?: number
  /** Incassata: esce dal conto aperto dell'ombrellone (Bar → Conti). */
  pagata?: boolean
  /** Dall'app: il cliente passa a ritirarla al banco (niente consegna all'ombrellone, niente spese). */
  ritiro?: boolean
  /** Spese di consegna all'ombrellone (€), già comprese nel totale. */
  consegna?: number
}

// — Comande del ristorante (sala → cucina) —
/** Flusso in cucina: inviata → in preparazione → pronta → servita. */
export type StatoComandaSala = 'inviata' | 'in_preparazione' | 'pronta' | 'servita'

/** Stato del singolo piatto (cucina o bar): da fare → in lavorazione → pronto → servito. */
export type StatoRigaSala = 'attesa' | 'preparazione' | 'pronta' | 'servita'

export interface RigaComandaSala {
  piattoId: string
  nome: string
  /** Sezione del menu (Antipasti, Primi…). */
  sezione: string
  quantita: number
  prezzoUnitario: number
  note?: string
  /** Uscita: 0 = subito (bevande), 1 = prima uscita, 2 = seconda… (assente nelle comande vecchie = 1). */
  uscita?: number
  /** Assente nelle comande vecchie: si ricava dallo stato della comanda. */
  stato?: StatoRigaSala
  /** Chi la prepara: 'bar' = articolo del listino bar (modulo Bar al tavolo). Assente = cucina. */
  reparto?: 'cucina' | 'bar'
}

export interface ComandaSala {
  id: string
  tavolo: number
  righe: RigaComandaSala[]
  totale: number
  stato: StatoComandaSala
  ora: string // HH:mm di invio
  ts: number
  /** 'cameriere' = presa in sala; 'self' = ordinata dal tablet al tavolo; 'qr' = dal telefono del cliente col QR del tavolo. */
  origine: 'cameriere' | 'self' | 'qr'
  /** Nome di chi l'ha presa (utente collegato). */
  cameriere?: string
  coperti?: number
  note?: string
  /** Uscite chiamate dal cameriere ("via"): la cucina prepara quelle ≤ uscitaVia. Assente = tutte. */
  uscitaVia?: number
  /** Conto del tavolo a cui appartiene (`TavoloQr.seduta`); assente nelle comande vecchie. */
  seduta?: string
  /** Conto chiuso e incassato: la comanda esce dal tavolo (resta nello storico). */
  pagata?: boolean
}

// ————————————————————————————————————————————————————————————
// Ristorante
// ————————————————————————————————————————————————————————————

/** Id della sezione del menu (`SezioneMenu.id`): le sezioni sono modificabili dall'interfaccia. */
export type CategoriaPiatto = string

/** Sezione del menu (Antipasti, Primi…): ordine = ordine dell'array. */
export interface SezioneMenu {
  id: string
  nome: string
  /** Nome tradotto per il menu pubblico (it = `nome`). */
  traduzioni?: Partial<Record<LinguaMenu, string>>
}

export type Allergene =
  | 'glutine'
  | 'crostacei'
  | 'uova'
  | 'pesce'
  | 'arachidi'
  | 'soia'
  | 'latte'
  | 'frutta_guscio'
  | 'sedano'
  | 'molluschi'

export interface Piatto {
  id: string
  nome: string
  categoria: CategoriaPiatto
  prezzo: number
  foodCost: number // € costo materia prima
  allergeni: Allergene[]
  vendutiStagione: number
  /** Nome tradotto per il menu pubblico (it = `nome`). Si aggiorna da solo a ogni modifica. */
  traduzioni?: Partial<Record<LinguaMenu, string>>
  /** Foto del piatto (data URI ridimensionato). */
  foto?: string
  /** Descrizione breve per il menu (tablet self al tavolo). */
  descrizione?: string
}

export type LinguaMenu = 'it' | 'en' | 'fr' | 'de' | 'es'

export type Turno = 'pranzo' | 'cena'
export type StatoPrenotazione = 'confermata' | 'in_attesa' | 'annullata' | 'arrivata'

export interface Tavolo {
  id: string
  numero: number
  posti: number
  zona: 'veranda' | 'interno' | 'ciringuito'
  /** Posizione sulla planimetria, in % (0–100). */
  x?: number
  y?: number
  forma?: 'tondo' | 'quadrato'
}

/** QR fisso del tavolo (per numero): il cliente ordina dal telefono solo quando il cameriere ha aperto il tavolo. */
export interface TavoloQr {
  /** = numero del tavolo, come testo */
  id: string
  numero: number
  /** Codice nel link del QR: non indovinabile, resta uguale (il QR si stampa una volta). */
  codice: string
  menu: 'ristorante' | 'bar' | 'lavagnetta'
  aperto: boolean
  /** Ordine in autonomia: il tavolo si apre da solo quando il cliente inquadra il QR (senza cameriere). */
  autonomo?: boolean
  /** Conto in corso del tavolo: ogni comanda ne porta l'id; «Chiudi conto» lo chiude e ne prepara uno nuovo. */
  seduta?: string
}

export type CategoriaMagazzino = 'pesce' | 'carne' | 'verdura' | 'latticini' | 'secco' | 'bevande' | 'altro'

/** Articolo del magazzino cucina. */
export interface ArticoloMagazzino {
  id: string
  nome: string
  categoria: CategoriaMagazzino
  unita: 'kg' | 'l' | 'pz'
  quantita: number
  scortaMinima: number
  costoUnitario: number
  fornitore?: string
}

export interface PrenotazioneRistorante {
  id: string
  data: string
  turno: Turno
  /** Orario di arrivo "HH:mm" (facoltativo: le richieste dal sito hanno solo il turno). */
  ora?: string
  nome: string
  coperti: number
  tavoloId?: string
  stato: StatoPrenotazione
  note?: string
  /** Telefono del cliente (prenotazioni prese a voce/telefono). */
  telefono?: string
  /** Origine: presa a mano/telefono in loco, oppure arrivata dal sito. */
  origine?: 'manuale' | 'sito'
}

export interface ServizioRistoranteGiorno {
  data: string
  turno: Turno
  coperti: number
  scontrinoMedio: number
  incasso: number
}

// ————————————————————————————————————————————————————————————
// Costi
// ————————————————————————————————————————————————————————————

export type CentroCosto =
  | 'spiaggia'
  | 'bar'
  | 'ristorante'
  | 'noleggi'
  | 'eventi'
  | 'struttura'

export type Ricorrenza = 'una_tantum' | 'mensile' | 'annuale' | 'stagionale'
export type TipoCosto = 'fisso' | 'variabile'
export type StatoPagamento = 'pagato' | 'da_pagare' | 'scaduto'
export type MetodoPagamento = 'bonifico' | 'rid' | 'carta' | 'contanti' | 'f24'

export interface VoceCosto {
  id: string
  categoria: string
  sottocategoria: string
  fornitore: string
  imponibile: number
  iva: number // aliquota es. 0.22
  ricorrenza: Ricorrenza
  tipo: TipoCosto
  centroCosto: CentroCosto
  data: string
  scadenza?: string
  statoPagamento: StatoPagamento
  metodo: MetodoPagamento
  /** Presente se la voce viene da una fattura importata (Costi → Importa fattura). */
  fattura?: FatturaCosto
}

/** Riga di una fattura fornitore importata, con la categoria scelta. */
export interface RigaFatturaCosto {
  codice?: string
  descrizione: string
  um?: string
  quantita?: number
  prezzo?: number
  /** sconto in % (es. 5) */
  sconto?: number
  importo: number
  /** aliquota es. 0.22 */
  iva: number
}

export interface FatturaCosto {
  numero: string
  data: string
  partitaIva?: string
  file: string
  importataIl: string
  /** totale documento (tutta la fattura, non solo questa voce) */
  totaleDocumento?: number
  righe: RigaFatturaCosto[]
}

// ————————————————————————————————————————————————————————————
// Personale
// ————————————————————————————————————————————————————————————

export type RuoloDipendente =
  | 'assistente_bagnanti'
  | 'cassa_reception'
  | 'barista'
  | 'cameriere'
  | 'cuoco'
  | 'aiuto_cuoco'
  | 'pulizie'
  | 'manutentore'

export type TipoContratto =
  | 'stagionale'
  | 'tempo_determinato'
  | 'tempo_indeterminato'
  | 'extra'

export interface TurnoLavoro {
  giorno: number // 0 = lunedì ... 6 = domenica
  inizio: string
  fine: string
}

export interface Dipendente {
  id: string
  nome: string
  cognome: string
  ruolo: RuoloDipendente
  inquadramento: string
  tipoContratto: TipoContratto
  periodoDal: string
  periodoAl: string
  oreContrattoSettimana: number
  oreLavorateSettimana: number
  costoOrarioLordo: number
  costoAziendaleMensile: number
  turni: TurnoLavoro[]
  /** Anagrafica e contratto (arrivano dall'importazione della busta paga) */
  codiceFiscale?: string
  dataNascita?: string
  comuneResidenza?: string
  matricola?: string
  qualifica?: string
  ccnl?: string
  iban?: string
  /** Buste paga importate, la più recente per prima */
  bustePaga?: BustaPaga[]
}

export interface VoceBustaPaga {
  codice: string
  descrizione: string
  quantita?: number
  base?: number
  competenza?: number
  trattenuta?: number
  statistico?: number
}

/** Dati principali di un cedolino importato dal PDF. */
export interface BustaPaga {
  /** "2026-07" */
  periodo: string
  file: string
  importataIl: string
  ditta?: string
  livello?: string
  retribuzioneFatto?: number
  pagaBase?: number
  contingenza?: number
  oreMensiliCcnl?: number
  percentualePartTime?: number
  giorniLavorati?: number
  oreStraordinario?: number
  totaleLordo?: number
  contributiDipendente?: number
  imponibileIrpef?: number
  irpefNetta?: number
  totaleTrattenute?: number
  netto?: number
  tfrMese?: number
  tfrMaturato?: number
  ferieResidue?: number
  rolResidui?: number
  voci: VoceBustaPaga[]
}

// ————————————————————————————————————————————————————————————
// Eventi
// ————————————————————————————————————————————————————————————

export type TipoEvento =
  | 'sport'
  | 'musica'
  | 'festa'
  | 'gastronomia'
  | 'benessere'
  | 'privato'

export interface Evento {
  id: string
  nome: string
  tipo: TipoEvento
  data: string
  budget: number
  costiSostenuti: number
  ricavi: number
  partecipanti: number
  descrizione: string
  foto?: string // data URI dell'immagine di copertina (opzionale)
  prezzo?: number // prezzo di partecipazione, se l'evento è prenotabile
  galleria?: string[] // album foto dell'evento (data URI), es. foto di un torneo concluso
  pubblicato?: boolean // false = bozza, non visibile su sito e app clienti (assente = pubblicato)
}

// ————————————————————————————————————————————————————————————
// Sito
// ————————————————————————————————————————————————————————————

export interface PaginaSito {
  id: string
  slug: string
  titolo: string
  pubblicata: boolean
  aggiornata: string
}

export interface ContenutoHome {
  titolo: string
  sottotitolo: string
  testo: string
  /** Foto di apertura del sito (URL; vuoto = video o foto dal drone predefinita). */
  immagine: string
}

export interface FotoGalleria {
  id: string
  titolo: string
  ordine: number
  /** Data URI dell'immagine caricata (opzionale: senza, si mostra un segnaposto). */
  immagine?: string
}

export interface NewsSito {
  id: string
  titolo: string
  data: string
  testo: string
  pubblicata: boolean
}

/** `annullata` = annullata dal cliente col link personale della mail. */
export type StatoPrenotazioneOnline = 'da_confermare' | 'confermata' | 'rifiutata' | 'annullata'
/** Ultima modifica del cliente dal link personale (pagina `/prenotazione`). */
export type AzioneCliente = 'modifica' | 'annulla'

export interface PrenotazioneOnline {
  id: string
  ricevutaIl: string
  nome: string
  email: string
  telefono: string
  dal: string
  al: string
  tipologiaPostazione: TipologiaPostazione
  persone: number
  stato: StatoPrenotazioneOnline
  messaggio?: string
}

export interface MessaggioContatto {
  id: string
  data: string
  nome: string
  email: string
  oggetto: string
  messaggio: string
  letto: boolean
}

export interface Recensione {
  id: string
  autore: string
  data: string
  voto: number // 1–5
  testo: string
  pubblicata: boolean
}

export interface StatoSito {
  pagine: PaginaSito[]
  home: ContenutoHome
  galleria: FotoGalleria[]
  news: NewsSito[]
  prenotazioni: PrenotazioneOnline[]
  messaggi: MessaggioContatto[]
  recensioni: Recensione[]
  seo: { titolo: string; descrizione: string; keyword: string[] }
  visite: { data: string; visite: number; unici: number }[]
}

/** Richiesta di prenotazione tavolo al ristorante, arrivata dal sito. */
/** Giorno di chiusura del ristorante (id = data ISO). */
export interface GiornoChiuso {
  id: string
  data: string
  nota?: string
}

export interface RichiestaRistorante {
  id: string
  ricevutaIl: string
  nome: string
  email: string
  telefono: string
  data: string
  turno: Turno
  /** Orario di arrivo "HH:mm" scelto sul sito. */
  ora?: string
  coperti: number
  stato: StatoPrenotazioneOnline
  note?: string
  /** Istante di arrivo (ms), per l'ordinamento tra dispositivi. */
  ts?: number
  /** Ultima modifica fatta dal cliente dal suo link, e quando (ms). Solo lettura: la scrive il DB. */
  azioneCliente?: AzioneCliente
  azioneTs?: number
}

/** Richiesta di partecipazione a un evento, arrivata dal sito. */
export interface RichiestaEvento {
  id: string
  ricevutaIl: string
  nome: string
  email: string
  telefono: string
  eventoId: string
  eventoNome: string
  eventoData: string
  /** URL pubblico della foto dell'evento (testata della mail al cliente). */
  eventoFoto?: string
  persone: number
  stato: StatoPrenotazioneOnline
  note?: string
  /** Origine della richiesta: dal sito o inserita a mano (prenotazione in loco). */
  origine?: 'sito' | 'manuale'
  /** Codice dell'invito (nel QR della mail di conferma), unico. */
  codice?: string
  /** Persone già entrate all'evento (0 = nessuno). */
  arrivati?: number
  /** Ora dell'ingresso (ms). */
  arrivoTs?: number
  /** Ultimo "Reinvia invito" (ms): sul DB fa ripartire la mail con il QR. */
  invioTs?: number
  /** Ultima modifica fatta dal cliente dal suo link, e quando (ms). Solo lettura: la scrive il DB. */
  azioneCliente?: AzioneCliente
  azioneTs?: number
}

// ————————————————————————————————————————————————————————————
// Posta (caselle cliente e amministratore) — simulazione conferme
// ————————————————————————————————————————————————————————————

export type CasellaPosta = 'cliente' | 'admin'
export type TipoEmail = 'richiesta' | 'conferma' | 'rifiuto' | 'notifica'

export interface Email {
  id: string
  casella: CasellaPosta
  da: string
  a: string
  oggetto: string
  corpo: string
  data: string
  letto: boolean
  tipo: TipoEmail
}

// ————————————————————————————————————————————————————————————
// Viste derivate (calcolate in api.ts / lib/calcoli.ts)
// ————————————————————————————————————————————————————————————

export interface ContatoriArenile {
  totali: number
  libere: number
  occupate: number
  prenotate: number
  stagionali: number
  fuoriServizio: number
  occupazione: number // frazione
}

export interface RigaContoEconomico {
  centro: CentroCosto
  ricavi: number
  costi: number
  margine: number
}

export interface ContoEconomico {
  righe: RigaContoEconomico[]
  ricaviTotali: number
  costiTotali: number
  costiFissi: number
  costiVariabili: number
  margine: number
  breakEven: number // ricavi necessari a coprire i fissi
  indicatori: {
    costoPerOmbrelloneGiorno: number
    ricavoPerPostazione: number
    ricavoPerPresenza: number
    incidenzaPersonale: number
    incidenzaMerce: number
  }
}

export interface KpiCruscotto {
  oggi: GiornoStagione
  incassoOggi: number
  occupazioneOggi: number
  occupazioneAnnoScorso: number
  copertiPranzo: number
  copertiCena: number
  scontrinoMedioBar: number
  presenze: number
  ultimi30: GiornoStagione[]
}

/** News pubblicata dal gestore e mostrata nell'app clienti (/comandapp). */
export interface Notizia {
  id: string
  titolo: string
  testo: string
  data: string // ISO yyyy-mm-dd
  ts: number
  foto?: string // data URI
  fissata?: boolean // in cima al feed
  eventoId?: string // evento collegato: nell'app clienti la news ha il pulsante per aprirlo
}

/** Riga della lavagnetta (piatti/proposte del giorno scritti dal gestore). */
export interface VoceLavagnetta {
  id: string
  nome: string
  descrizione?: string
  prezzo: number | null
  /** Chi la prepara se ordinata dal tablet self col menu Lavagnetta (assente = cucina). */
  reparto?: 'cucina' | 'bar'
}
