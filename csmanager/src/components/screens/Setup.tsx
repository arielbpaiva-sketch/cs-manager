import { useState } from 'react'
import { E } from '@/store'
import { DB, VERSION, fmtMoney, priceReference, budgetReference } from '@/engine'
import { flagEmoji, ThemeToggle, OrgLogo } from '@/components/game/primitives'
import { Trophy, Sprout, Upload } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Slider } from '@/components/ui/slider'

const cashLabel = (v: number) =>
  v < 1500000 ? 'Do zero absoluto' : v < 4000000 ? 'Modesto' : v < 9000000 ? 'Confortável' : v < 16000000 ? 'Bem financiado' : 'Investidor pesado'

const DIFFS: [string, string][] = [['facil', 'Fácil · caixa +'], ['normal', 'Normal'], ['dificil', 'Difícil · caixa −']]
const SCRATCH_COUNTRIES = ['br', 'us', 'fr', 'dk', 'se', 'ru', 'ua', 'de', 'fi', 'pl', 'tr', 'mn']

function Opt({ active, onClick, children, className }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'rounded-lg border px-3 py-2.5 text-center text-[13px] font-semibold transition-all',
        active
          ? 'border-primary bg-primary/15 text-primary shadow-[0_0_0_1px_hsl(var(--primary)/0.4)]'
          : 'border-border bg-card hover:border-primary/60 hover:bg-secondary/50',
        className,
      )}
    >
      {children}
    </button>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</label>
      {children}
    </div>
  )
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
    const r = new FileReader(); r.onload = () => E.loadFromText(r.result as string, 'imported'); r.readAsText(f)
  }

  const teams = (DB as any)[era].teams

  return (
    <div className="relative mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-5 py-10">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <div className="font-deco mb-1 text-5xl font-bold tracking-[0.12em]">
        CS <span className="text-primary">MANAGER</span>
      </div>
      <div className="deco-rule mb-3 w-64"><span className="deco-diamond" /></div>
      <p className="mb-8 text-sm uppercase tracking-[0.2em] text-muted-foreground">Counter-Strike · estilo Football Manager</p>

      <div className="w-full rounded-xl border border-border bg-card/80 p-5 shadow-xl backdrop-blur animate-in-fade">
        <Field label="1 · Era / Temporada">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.entries(DB).map(([k, v]: any) => (
              <Opt key={k} active={era === k} onClick={() => { setEra(k); setTeamIdx(0) }}>{v.label}</Opt>
            ))}
          </div>
        </Field>

        <Field label="2 · Como quer começar?">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Opt active={mode === 'real'} onClick={() => setMode('real')}><span className="inline-flex items-center gap-1.5"><Trophy className="h-4 w-4" /> Assumir uma org real</span></Opt>
            <Opt active={mode === 'scratch'} onClick={() => setMode('scratch')}><span className="inline-flex items-center gap-1.5"><Sprout className="h-4 w-4" /> Criar organização do zero</span></Opt>
          </div>
        </Field>

        {mode === 'real' && (
          <Field label="3 · Escolha a organização">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {teams.map((t: any, i: number) => (
                <Opt key={i} active={teamIdx === i} onClick={() => setTeamIdx(i)}>
                  <span className="inline-flex items-center gap-1.5"><OrgLogo name={t.name} size={18} /> {flagEmoji(t.country)} {t.name}</span>
                </Opt>
              ))}
            </div>
            <Input className="mt-2" placeholder="(opcional) renomear a organização" value={clubName} onChange={e => setClubName(e.target.value)} />
          </Field>
        )}

        {mode === 'scratch' && (
          <Field label="3 · Sua nova organização">
            <Input placeholder="Nome da organização" value={clubName} onChange={e => setClubName(e.target.value)} />
            <Input className="mt-2" placeholder="Nome do treinador (opcional)" value={coachName} onChange={e => setCoachName(e.target.value)} />
            <div className="mt-2">
              <label className="mb-1 block text-[11px] uppercase text-muted-foreground">País</label>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {SCRATCH_COUNTRIES.map(c => (
                  <Opt key={c} active={country === c} onClick={() => setCountry(c)} className="!px-1.5 !py-1.5">{flagEmoji(c)} {c.toUpperCase()}</Opt>
                ))}
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Você começa <b className="text-foreground">sem elenco</b> — contrata todo mundo no mercado. Suba do zero ao topo.</p>
          </Field>
        )}

        {mode === 'scratch' && (
          <Field label="4 · Caixa inicial">
            <div className="flex items-baseline justify-between">
              <span className="font-mono-num text-2xl font-extrabold text-primary">{fmtMoney(startCash)}</span>
              <span className="text-xs font-semibold text-muted-foreground">{cashLabel(startCash)}</span>
            </div>
            <Slider value={[startCash]} min={500000} max={25000000} step={250000} onValueChange={v => setStartCash(v[0])} className="my-3" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-background/40 p-2.5">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Caixa por nível (times reais)</div>
                {budgetReference().map((b: any) => (
                  <button key={b.team} type="button" onClick={() => setStartCash(Math.min(25000000, b.cash))}
                    className="flex w-full items-center justify-between rounded py-0.5 text-[12px] hover:bg-secondary/50">
                    <span className="text-muted-foreground">{b.label} <span className="text-foreground/45">· {b.team}</span></span>
                    <span className="font-mono-num font-semibold">{fmtMoney(b.cash)}</span>
                  </button>
                ))}
              </div>
              <div className="rounded-lg border border-border bg-background/40 p-2.5">
                <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Quanto custa um jogador</div>
                {priceReference().map((p: any) => (
                  <div key={p.ov} className="flex items-center justify-between py-0.5 text-[12px]">
                    <span className="text-muted-foreground">{p.label} <span className="text-foreground/45">OV {p.ov}</span></span>
                    <span className="font-mono-num font-semibold">{fmtMoney(p.value)} <span className="font-normal text-foreground/45">· {fmtMoney(p.salary)}/mês</span></span>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">Comprar de um clube custa o <b className="text-foreground">valor</b> (fee). Agente livre não tem fee — você paga só o <b className="text-foreground">salário/mês</b>. Mais caixa = começo mais fácil.</p>
          </Field>
        )}

        {mode === 'real' && (
          <Field label="4 · Dificuldade">
            <div className="grid grid-cols-3 gap-2">
              {DIFFS.map(([k, l]) => <Opt key={k} active={diff === k} onClick={() => setDiff(k)}>{l}</Opt>)}
            </div>
          </Field>
        )}

        <Button className="w-full font-bold" size="lg" disabled={!mode || (mode === 'scratch' && !clubName)} onClick={start}>
          Começar carreira ▶
        </Button>
      </div>

      <div className="mt-4 w-full rounded-xl border border-border bg-card/60 p-4">
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Continuar de um save</label>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center rounded-lg border border-border bg-secondary px-3 py-2 text-sm font-semibold hover:border-primary/60">
            <Upload className="mr-1.5 inline h-4 w-4" /> Carregar arquivo (.json)
            <input type="file" accept=".json" className="hidden" onChange={loadFile} />
          </label>
        </div>
        {saves.length > 0 && (
          <div className="mt-3">
            <div className="mb-1 text-[11px] uppercase text-muted-foreground">Saves no navegador</div>
            {saves.map(([k, s]: any) => (
              <div key={k} className="flex items-center gap-2 border-b border-border py-1.5 text-sm">
                <span className="flex-1">{s.name} <span className="text-muted-foreground">· {s.date}</span></span>
                <Button variant="secondary" size="sm" onClick={() => E.loadFromText(s.data, k)}>Carregar</Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        Nomes baseados na história real do CS (HLTV). Uso pessoal. · v{VERSION}
      </p>
    </div>
  )
}
