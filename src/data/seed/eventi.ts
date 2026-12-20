/**
 * Eventi della stagione (più uno sempre 10 giorni avanti, per la demo) con budget, costi sostenuti, ricavi e partecipanti.
 * La somma dei ricavi è nell'ordine del target eventi (config.scala).
 */
import type { Evento, TipoEvento } from '../types'
import { fotoSito } from '@/assets/sito'

interface DefE {
  nome: string
  tipo: TipoEvento
  data: string
  budget: number
  costi: number
  ricavi: number
  partecipanti: number
  descrizione: string
  foto?: string
  galleria?: string[]
}

/** Data reale di oggi + n giorni (YYYY-MM-DD): la demo ha sempre un evento in programma da prenotare. */
function fraGiorni(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const def: DefE[] = [
  { nome: 'Cena d’autunno', tipo: 'gastronomia', data: '2026-10-17', budget: 1200, costi: 0, ricavi: 0, partecipanti: 0, descrizione: 'Il ristorante resta aperto: menù di pesce e castagne, a lido chiuso (in programma).', foto: fotoSito.ristorante },
  { nome: 'Degustazione al tramonto', tipo: 'gastronomia', data: fraGiorni(10), budget: 800, costi: 0, ricavi: 0, partecipanti: 0, descrizione: 'Vini liguri e crudi di mare in terrazza, con posti limitati (in programma).', foto: fotoSito.tramonto },
]

export const eventi: Evento[] = def.map((d, i) => ({
  id: `E-${String(i + 1).padStart(2, '0')}`,
  nome: d.nome,
  tipo: d.tipo,
  data: d.data,
  budget: d.budget,
  costiSostenuti: d.costi,
  ricavi: d.ricavi,
  partecipanti: d.partecipanti,
  descrizione: d.descrizione,
  ...(d.foto ? { foto: d.foto } : {}),
  ...(d.galleria ? { galleria: d.galleria } : {}),
}))

/** Ricavi eventi realizzati (eventi passati). */
export const ricaviEventi = eventi.reduce((s, e) => s + e.ricavi, 0)
/** Costi eventi sostenuti. */
export const costiEventi = eventi.reduce((s, e) => s + e.costiSostenuti, 0)
