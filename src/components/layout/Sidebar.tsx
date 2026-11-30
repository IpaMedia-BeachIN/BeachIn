import { useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { X, Lock, ChevronDown } from 'lucide-react'
import { useSessione } from '@/context/SessioneContext'
import type { ModuloId } from '@/config/moduli'
import { navigazione, gruppiNav, funzioneDiVoce, type SottoVoce, type VoceNav } from '@/config/navigazione'
import { useModuli } from '@/context/ModuliContext'
import { config } from '@/data/config'
import { Logo } from './Logo'
import { accento } from '@/config/accenti'
import { cn } from '@/lib/cn'
import { useConHome, useConteggiNav } from '@/hooks/useNavStaff'
import { useFunzioni } from '@/hooks/useFunzioni'
import { PulsanteModuli, moduliDiArea, usePuoModuliAlVolo } from './ModuliAlVolo'

interface SidebarProps {
  aperta: boolean
  onChiudi: () => void
}

/** Badge rosso stile iPhone. */
export function BadgeConta({ n, className }: { n: number; className?: string }) {
  if (n <= 0) return null
  return <span className={cn('num grid h-5 min-w-5 place-content-center rounded-full bg-boa px-1.5 text-[11px] font-bold leading-none text-white', className)}>{n > 99 ? '99+' : n}</span>
}

/** Il sottomenu è attivo se pagina e `?tab=` coincidono (senza tab = il primo della pagina). */
function sottoAttivo(f: SottoVoce, pathname: string, search: string) {
  const [base, qs] = f.percorso.split('?')
  if (pathname !== base) return false
  const tabFiglio = new URLSearchParams(qs).get('tab')
  if (!tabFiglio) return true
  const tab = new URLSearchParams(search).get('tab')
  if (tab) return tab === tabFiglio
  // senza ?tab= vale la prima sottovoce della pagina in tutto il menu (la Sala sta sia sotto Ristorante sia sotto Bar)
  return navigazione.flatMap((v) => v.figli ?? []).find((x) => x.percorso.startsWith(base + '?')) === f
}

export function Sidebar({ aperta, onChiudi }: SidebarProps) {
  const { moduloAttivo } = useModuli()
  const { puo } = useSessione()
  // voce nel menu = modulo attivo nel piano + permesso del ruolo dell'utente
  // la Panoramica (numeri di tutta la struttura) solo per chi gestisce
  const conHome = useConHome()
  const visibile = (m: ModuloId, permesso?: 'utenti') => (m !== 'panoramica' || conHome) && moduloAttivo(m) && puo(permesso ?? m)
  // e, per le sottovoci, funzionalità attiva per il cliente e permessa al ruolo
  const { ok } = useFunzioni()
  const figlioVisibile = (f: SottoVoce) => { const id = funzioneDiVoce(f); return visibile(f.modulo, f.permesso) && !(f.senza && moduloAttivo(f.senza)) && (!id || ok(id)) }
  const { pathname, search } = useLocation()
  const [aperti, setAperti] = useState<Record<string, boolean>>({})
  const conta = useConteggiNav()
  const alVolo = usePuoModuliAlVolo()
  const chiudiSeMobile = () => { if (!window.matchMedia('(min-width: 1024px)').matches) onChiudi() }
  const dentro = (v: VoceNav) => (v.figli ?? []).some((f) => sottoAttivo(f, pathname, search))
  return (
    <>
      {/* Backdrop su mobile */}
      {aperta && (
        <div
          className="fixed inset-0 z-30 bg-profondo-900/40 max-md:hidden lg:hidden"
          onClick={onChiudi}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          'shell-side fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-profondo text-white max-md:hidden',
          // telefono: niente menu a elenco (c'è la griglia di pulsanti, `MenuGriglia`); tablet: pannello sopra i contenuti;
          // PC: colonna che scorre fuori a sinistra
          'transition-all duration-200 lg:static',
          aperta ? 'translate-x-0' : '-translate-x-full lg:-ml-64'
        )}
        aria-hidden={!aperta}
      >
        {/* Intestazione */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
          <Logo />
          <button
            className="rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={onChiudi}
            aria-label="Chiudi menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigazione */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {gruppiNav.map((gruppo) => {
            // Si mostrano solo i moduli attivi (i bloccati restano raggiungibili da Impostazioni → Moduli)
            const voci = navigazione
              .filter((v) => v.gruppo === gruppo)
              .map((v) => (v.figli ? { ...v, figli: v.figli.filter(figlioVisibile) } : v))
              .filter((v) => (v.figli ? v.figli.length > 0 : visibile(v.modulo)))
            // l'amministratore vede la sezione anche con tutti i moduli nascosti, per riattivarli dal pulsante
            if (voci.length === 0 && !(alVolo && moduliDiArea(gruppo).length > 0)) return null
            return (
              <div key={gruppo}>
                <div className="mb-1.5 flex items-center justify-between pl-3 pr-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-white/40">{gruppo}</p>
                  <PulsanteModuli aree={[gruppo]} />
                </div>
                <ul className="space-y-0.5">
                  {voci.map((v) => {
                    const bloccato = v.figli ? !v.figli.some((f) => moduloAttivo(f.modulo)) : !moduloAttivo(v.modulo)
                    if (v.figli) {
                      const qui = dentro(v)
                      const espanso = aperti[v.percorso] ?? qui
                      const totBadge = v.figli.reduce((n, f) => n + (f.badge ? conta[f.badge] : 0), 0)
                      return (
                        <li key={v.percorso}>
                          <button
                            type="button"
                            onClick={() => setAperti({ ...aperti, [v.percorso]: !espanso })}
                            aria-expanded={espanso}
                            className={cn(
                              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                              qui ? 'text-white' : bloccato ? 'text-white/35 hover:bg-white/6' : 'text-white/70 hover:bg-white/6 hover:text-white'
                            )}
                          >
                            <IconaVoce icona={v.icona} colore={accento(v.percorso)} attiva={qui} spenta={bloccato} />
                            <span className="truncate">{v.etichetta}</span>
                            <span className="ml-auto flex items-center gap-2">
                              {!espanso && <BadgeConta n={totBadge} />}
                              {bloccato && <Lock className="h-3.5 w-3.5 shrink-0 opacity-70" />}
                              <ChevronDown className={cn('h-4 w-4 opacity-60 transition-transform', espanso && 'rotate-180')} />
                            </span>
                          </button>
                          {espanso && (
                            <ul className="mb-1 ml-[1.35rem] space-y-0.5 border-l border-white/10 pl-3">
                              {v.figli.map((f) => {
                                const att = sottoAttivo(f, pathname, search)
                                const blocc = !moduloAttivo(f.modulo)
                                return (
                                  <li key={f.percorso}>
                                    <Link
                                      to={f.percorso}
                                      onClick={chiudiSeMobile}
                                      className={cn(
                                        'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors',
                                        att ? 'bg-white/[0.09] font-semibold text-white' : blocc ? 'text-white/35 hover:bg-white/6' : 'text-white/65 hover:bg-white/6 hover:text-white'
                                      )}
                                    >
                                      <span className="truncate">{f.etichetta}</span>
                                      <span className="ml-auto flex items-center gap-2">
                                        {f.badge && <BadgeConta n={conta[f.badge]} />}
                                        {blocc && <Lock className="h-3.5 w-3.5 opacity-70" />}
                                      </span>
                                    </Link>
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </li>
                      )
                    }
                    return (
                      <li key={v.percorso}>
                        <NavLink
                          to={v.percorso}
                          end={v.percorso === '/'}
                          // su desktop il menu resta aperto dopo la scelta
                          onClick={chiudiSeMobile}
                          title={bloccato ? 'Modulo non incluso nel piano — attivalo' : undefined}
                          className={({ isActive }) =>
                            cn(
                              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                              isActive
                                ? 'bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
                                : bloccato
                                  ? 'text-white/35 hover:bg-white/6 hover:text-white/60'
                                  : 'text-white/70 hover:bg-white/6 hover:text-white'
                            )
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <IconaVoce icona={v.icona} colore={accento(v.percorso)} attiva={isActive} spenta={bloccato} />
                              <span className="truncate">{v.etichetta}</span>
                              {bloccato && <Lock className="ml-auto h-3.5 w-3.5 shrink-0 opacity-70" />}
                            </>
                          )}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </nav>

        {/* Piè di pagina */}
        <div className="border-t border-white/10 px-4 py-3">
          <p className="text-sm font-semibold text-white leading-tight">{config.nome}</p>
          <p className="text-xs text-white/50">{config.localita}</p>
        </div>
      </aside>
    </>
  )
}

/** Icona di menu nel colore della sua area: tenue a riposo, piena (su tessera) se attiva. */
function IconaVoce({ icona: Icona, colore, attiva, spenta }: { icona: typeof Lock; colore: string; attiva: boolean; spenta: boolean }) {
  return (
    <span
      className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-all duration-300', !attiva && 'bi-icona-voce')}
      style={attiva ? { background: colore, color: '#0B2C39', boxShadow: `0 6px 16px -6px ${colore}` } : { ['--c' as string]: colore, opacity: spenta ? 0.45 : 0.9 }}
    >
      <Icona className="h-[17px] w-[17px]" strokeWidth={attiva ? 2.25 : 2} />
    </span>
  )
}
