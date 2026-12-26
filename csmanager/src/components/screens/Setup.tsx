import { useState } from 'react'
import { E } from '@/store'
import { DB, VERSION, teamPrimaryHSL, fmtMoney, priceReference, budgetReference } from '@/engine'
import { flagEmoji, ThemeToggle, TeamPlate } from '@/components/game/primitives'
import { PlayerPhoto } from '@/components/game/PlayerAvatar'
import { playerPhoto } from '@/components/game/photo-focus'
import { fieldColor } from '@/theme'
import { Trophy, Sprout, Upload, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'

const cashLabel = (v: number) =>
  v < 1500000 ? 'Do zero absoluto' : v < 4000000 ? 'Modesto' : v < 9000000 ? 'Confortável' : v < 16000000 ? 'Bem financiado' : 'Investidor pesado'

const DIFFS: [string, string][] = [['facil', 'Fácil, mais caixa e força'], ['normal', 'Normal, um pouco de ajuda'], ['dificil', 'Difícil, sem ajuda']]
const SCRATCH_COUNTRIES = ['br', 'us', 'fr', 'dk', 'se', 'ru', 'ua', 'de', 'fi', 'pl', 'tr', 'mn']

function Opt({ active, onClick, children, className }: any) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={cn('min-h-11 rounded-lg px-3 py-2 text-center text-base font-semibold transition-colors', active ? 'bg-foreground text-background' : 'bg-raised hover:bg-foreground/15', className)}>
      {children}
    </button>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <fieldset className="mb-6"><legend className="mb-2 text-lg font-bold">{label}</legend>{children}</fieldset>
}

export default function Setup() {
  const [era, setEra] = useState('2025')
  const [mode, setMode] = useState<'real' | 'scratch' | null>(null)
  const [teamIdx, setTeamIdx] = useState(0)
  const [clubName, setClubName] = useState('')
  const [coachName, setCoachName] = useState('')
  const [country, setCountry] = useState('br')
  const [diff, setDiff] = useState('normal')
  const [startCash, setStartCash] = useState(3000000)

  const saves = E.listLocalSaves()

  function start() {
    if (!mode) return
    E.setScratchCountry(country)
    if (mode === 'real') E.newGameFromTeam(era, teamIdx, clubName, diff)
    else { if (!clubName) return; E.newGameFromTeam(era, -1, clubName, diff, startCash, coachName) }
  }

  function loadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return
    const r = new FileReader(); r.onload = () => E.loadFromText(r.result as string); r.readAsText(f)
  }

  const teams = (DB as any)[era].teams

  const team = mode === 'real' ? teams[teamIdx] : null
  // sem time escolhido, a vitrine é a estrela de cada um dos primeiros times da era
  const stars = teams.map((t: any) => [...t.players].sort((a: any, b: any) => b.sk - a.sk).find((p: any) => playerPhoto(p))).filter(Boolean).slice(0, 5)
  const five = !mode ? stars : team ? team.players.slice(0, 5) : []
  const newName = clubName || 'Sua organização'

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* A camisa que você vai vestir */}
      <div className={cn('flex flex-col justify-between overflow-hidden transition-colors duration-slow lg:sticky lg:top-0 lg:h-screen', mode ? 'on-team' : 'bg-card')}
        style={mode ? { '--team': fieldColor(teamPrimaryHSL(team ? team.name : newName)) } as React.CSSProperties : undefined}>
        <p className="p-6 text-lg font-extrabold lg:p-8">CS Manager</p>
        <div className="p-6 lg:p-8">
          {team ? (
            <div key={team.name} className="enter">
              <TeamPlate name={team.name} size={128} />
              <h1 className="wide mt-5 break-words text-5xl font-black">{clubName || team.name}</h1>
              <p className="mt-2 text-lg font-semibold">{flagEmoji(team.country)} {(DB as any)[era].label}</p>
            </div>
          ) : mode === 'scratch' ? (
            <><h1 className="wide break-words text-5xl font-black">{newName}</h1><p className="mt-2 text-lg font-semibold">{flagEmoji(country)} Do zero, com {fmtMoney(startCash)} em caixa</p></>
          ) : (
            <><h1 className="wide text-5xl font-black xl:text-6xl">Monte o elenco. Vença o Major.</h1><p className="mt-4 max-w-[44ch] text-lg text-muted-foreground">Você é o treinador de uma organização de Counter-Strike. Escolha a era e o time para começar.</p></>
          )}
        </div>
        <div className="hidden grid-cols-5 items-end gap-px lg:grid">
          {five.some((p: any) => playerPhoto(p)) && five.map((p: any) => (
            <div key={p.n} className="enter"><PlayerPhoto player={p} year={+era} ratio={0.72} face={0.42} className="w-full" /><p className="truncate bg-ink px-2 py-1.5 text-sm font-bold text-plate">{p.n}</p></div>
          ))}
        </div>
      </div>

      <div className="relative px-5 py-6 lg:px-10 lg:py-8">
        <ThemeToggle className="absolute right-4 top-4" />
        <div className="mx-auto max-w-[720px]">
          <Field label="Era">
            <div className="grid grid-cols-4 gap-1.5 pr-10 sm:grid-cols-5">
              {Object.keys(DB).map(k => <Opt key={k} active={era === k} onClick={() => { setEra(k); setTeamIdx(0) }} className="num !px-1">{k}</Opt>)}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{(DB as any)[era].label}. Elencos, idades e calendário daquele ano.</p>
          </Field>

          <Field label="Como quer começar?">
            <div className="grid gap-2 sm:grid-cols-2">
              <Opt active={mode === 'real'} onClick={() => setMode('real')} className="min-h-14"><span className="inline-flex items-center gap-2"><Trophy className="h-5 w-5" />Assumir uma org real</span></Opt>
              <Opt active={mode === 'scratch'} onClick={() => setMode('scratch')} className="min-h-14"><span className="inline-flex items-center gap-2"><Sprout className="h-5 w-5" />Criar organização do zero</span></Opt>
            </div>
          </Field>

          {mode === 'real' && (
            <Field label="Escolha a organização">
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                {teams.map((t: any, i: number) => (
                  <Opt key={i} active={teamIdx === i} onClick={() => setTeamIdx(i)} className="!px-2 !text-left !text-sm">
                    <span className="flex items-center gap-2"><TeamPlate name={t.name} size={28} /><span className="min-w-0 flex-1 truncate">{t.name}</span>{flagEmoji(t.country)}</span>
                  </Opt>
                ))}
              </div>
              <Input className="mt-2" aria-label="Renomear a organização" placeholder="(opcional) renomear a organização" value={clubName} onChange={e => setClubName(e.target.value)} />
            </Field>
          )}

          {mode === 'scratch' && (
            <Field label="Sua nova organização">
              <Input aria-label="Nome da organização" placeholder="Nome da organização" value={clubName} onChange={e => setClubName(e.target.value)} />
              <Input className="mt-2" aria-label="Nome do treinador" placeholder="Nome do treinador (opcional)" value={coachName} onChange={e => setCoachName(e.target.value)} />
              <p className="mb-1.5 mt-3 text-sm font-medium text-muted-foreground">País</p>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                {SCRATCH_COUNTRIES.map(c => <Opt key={c} active={country === c} onClick={() => setCountry(c)} className="!px-1.5 !text-sm">{flagEmoji(c)} {c.toUpperCase()}</Opt>)}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">Você começa <b className="text-foreground">sem elenco</b> e contrata todo mundo no mercado. Suba do zero ao topo.</p>
            </Field>
          )}

          {mode === 'scratch' && (
            <Field label="Caixa inicial">
              <div className="flex items-baseline justify-between"><span className="num wide text-3xl font-black">{fmtMoney(startCash)}</span><span className="text-base font-semibold text-muted-foreground">{cashLabel(startCash)}</span></div>
              <Slider aria-label="Caixa inicial" value={[startCash]} min={500000} max={25000000} step={250000} onValueChange={v => setStartCash(v[0])} className="my-4" />
              <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-sm font-semibold">Caixa por nível (times reais)</p>
                  {budgetReference().map((b: any) => (
                    <button key={b.team} type="button" onClick={() => setStartCash(Math.min(25000000, b.cash))} className="flex w-full items-center justify-between gap-2 border-t py-1.5 text-left text-sm hover:bg-raised">
                      <span className="text-muted-foreground">{b.label}, {b.team}</span><b className="num">{fmtMoney(b.cash)}</b>
                    </button>
                  ))}
                </div>
                <div>
                  <p className="mb-1 text-sm font-semibold">Quanto custa um jogador</p>
                  {priceReference().map((p: any) => (
                    <div key={p.ov} className="flex items-center justify-between gap-2 border-t py-1.5 text-sm"><span className="text-muted-foreground">{p.label}, OV {p.ov}</span><span className="num text-right"><b>{fmtMoney(p.value)}</b> <span className="text-muted-foreground">{fmtMoney(p.salary)}/mês</span></span></div>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">Comprar de um clube custa o <b className="text-foreground">valor</b> (fee). Agente livre não tem fee, você paga só o <b className="text-foreground">salário/mês</b>. Mais caixa = começo mais fácil.</p>
            </Field>
          )}

          {mode === 'real' && (
            <Field label="Dificuldade">
              <div className="grid gap-2 sm:grid-cols-3">{DIFFS.map(([k, l]) => <Opt key={k} active={diff === k} onClick={() => setDiff(k)}>{l}</Opt>)}</div>
            </Field>
          )}

          <Button size="lg" className="w-full text-lg" disabled={!mode || (mode === 'scratch' && !clubName)} onClick={start}>Começar carreira<ArrowRight /></Button>
          {(!mode || (mode === 'scratch' && !clubName)) && <p className="mt-2 text-center text-sm text-muted-foreground">{mode ? 'Dê um nome à organização para começar.' : 'Escolha como quer começar.'}</p>}

          <section className="mt-10 border-t pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">Continuar de um save</h2>
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-raised px-3 text-sm font-semibold focus-within:outline focus-within:outline-2 focus-within:outline-foreground hover:bg-foreground/15">
                <Upload className="h-4 w-4" />Carregar arquivo (.json)<input type="file" accept=".json" className="sr-only" onChange={loadFile} />
              </label>
            </div>
            {saves.map(([k, s]: any) => (
              <div key={k} className="mt-2 flex items-center gap-3 border-t pt-2 text-base">
                <span className="min-w-0 flex-1 truncate font-semibold">{s.name} <span className="num text-sm font-normal text-muted-foreground">{s.date}</span></span>
                <Button variant="secondary" size="sm" onClick={() => E.loadFromText(s.data, k)}>Carregar</Button>
              </div>
            ))}
            {!saves.length && <p className="mt-2 text-sm text-muted-foreground">Nenhum save neste navegador ainda.</p>}
          </section>
          <p className="mt-8 text-sm text-muted-foreground">Nomes baseados na história real do CS (HLTV). Uso pessoal. v{VERSION}</p>
        </div>
      </div>
    </div>
  )
}
