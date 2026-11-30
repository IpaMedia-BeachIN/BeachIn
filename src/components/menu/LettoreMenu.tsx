/**
 * Piatto letto ad alta voce (per clienti non vedenti o ipovedenti): sintesi vocale del browser (Web Speech API),
 * niente server né costi. Ogni scheda del menu ha un altoparlante che legge solo quel piatto
 * (nome, prezzo detto "4 euro e 50", descrizione); toccandolo di nuovo si ferma.
 * Se il browser non ha la sintesi vocale l'altoparlante non compare. Attivabile da Impostazioni → Moduli (`sito.voce`).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { LinguaMenu } from '@/data/types'

const BCP47: Record<LinguaMenu, string> = { it: 'it-IT', en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES' }
const VALUTA: Record<LinguaMenu, [string, string]> = { it: ['euro', 'e'], en: ['euros', ''], fr: ['euros', ''], de: ['Euro', ''], es: ['euros', 'con'] }
const ETICHETTA: Record<LinguaMenu, [string, string]> = { it: ['Ascolta', 'Ferma'], en: ['Listen to', 'Stop'], fr: ['Écouter', 'Arrêter'], de: ['Anhören:', 'Stopp'], es: ['Escuchar', 'Detener'] }

/** "4 euro e 50": la sintesi legge meglio delle cifre con virgola e simbolo €. */
export function prezzoParlato(prezzo: number, lingua: LinguaMenu = 'it') {
  if (!prezzo) return ''
  const cent = Math.round(prezzo * 100)
  const [parola, e] = VALUTA[lingua]
  const intero = Math.floor(cent / 100)
  const resto = cent % 100
  return resto ? `${intero} ${parola}${e ? ` ${e}` : ''} ${String(resto).padStart(2, '0')}` : `${intero} ${parola}`
}

/**
 * Voce della lingua giusta. Scarta le voci "Multilingual" (Edge su Windows: es. "Microsoft Giuseppe Multilingual
 * Online"), che riconoscono da sole la lingua di ogni parola e leggono pezzi di menu in tedesco o inglese.
 * Preferisce le voci "Natural" di Edge (più naturali), poi quelle installate sul dispositivo.
 */
export function sceltaVoce(tutte: SpeechSynthesisVoice[], lingua: LinguaMenu) {
  const codice = BCP47[lingua].toLowerCase()
  const lang = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-')
  const adatte = tutte.filter((v) => !/multilingual/i.test(v.name) && (lang(v) === codice || lang(v).startsWith(`${lingua}-`) || lang(v) === lingua))
  const punti = (v: SpeechSynthesisVoice) => (lang(v) === codice ? 4 : 0) + (/natural/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0)
  return adatte.sort((a, b) => punti(b) - punti(a))[0]
}

export const vocePossibile = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

/** Lettura di un piatto alla volta: `parla(id, …)` legge, ritoccare lo stesso id ferma. `inLettura` = id che sta parlando. */
export function useLetturaPiatto(lingua: LinguaMenu = 'it', attiva = true) {
  const [inLettura, setInLettura] = useState<string>()
  const voce = useRef<SpeechSynthesisVoice | undefined>()
  const ok = attiva && vocePossibile()

  useEffect(() => {
    if (!ok) return
    const scegli = () => {
      voce.current = sceltaVoce(window.speechSynthesis.getVoices(), lingua)
    }
    scegli()
    window.speechSynthesis.addEventListener?.('voiceschanged', scegli)
    return () => { window.speechSynthesis.removeEventListener?.('voiceschanged', scegli); window.speechSynthesis.cancel() }
  }, [lingua, ok])

  const parla = useCallback((id: string, v: { nome: string; prezzo: number; descrizione?: string }) => {
    const synth = window.speechSynthesis
    synth.cancel()
    if (inLettura === id) { setInLettura(undefined); return }
    const u = new SpeechSynthesisUtterance([v.nome, prezzoParlato(v.prezzo, lingua), v.descrizione].filter(Boolean).join('. ') + '.')
    u.lang = BCP47[lingua]
    if (voce.current) u.voice = voce.current
    u.onend = u.onerror = () => setInLettura((x) => (x === id ? undefined : x))
    setInLettura(id)
    synth.speak(u)
  }, [inLettura, lingua])

  const etichetta = (nome: string, attivo: boolean) => (attivo ? ETICHETTA[lingua][1] : `${ETICHETTA[lingua][0]} ${nome}`)
  return ok ? { inLettura, parla, etichetta } : undefined
}
export type LetturaPiatto = NonNullable<ReturnType<typeof useLetturaPiatto>>
