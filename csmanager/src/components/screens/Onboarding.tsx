import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Inbox, ChevronsRight, Target, Swords, LayoutGrid, Trophy, X, FastForward,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const KEY = 'csm_tutorial_done'
export function tutorialDone() { try { return localStorage.getItem(KEY) === '1' } catch { return true } }
function markDone() { try { localStorage.setItem(KEY, '1') } catch { /* ignore */ } }

type Step = { Icon: LucideIcon; title: string; body: React.ReactNode }

function steps(org: string): Step[] {
  return [
    {
      Icon: Trophy,
      title: `Bem-vindo, treinador`,
      body: <>Você assumiu a <b>{org}</b>. Seu trabalho: montar o elenco, definir a estratégia e levar o time ao topo do ranking mundial de Counter-Strike. Este resumo leva 30 segundos — depois é só jogar.</>,
    },
    {
      Icon: Inbox,
      title: 'Comece pela Caixa de entrada',
      body: <>Tudo que precisa da sua atenção cai na aba <b>Início</b>: convites de campeonato, propostas pelos seus jogadores, crises no vestiário e as notícias do cenário. Sempre que abrir o jogo, olhe aqui primeiro.</>,
    },
    {
      Icon: ChevronsRight,
      title: 'O tempo só anda quando você manda',
      body: <>O botão grande no topo à direita avança os dias até o próximo acontecimento. Ele muda para <b>JOGAR</b>, <b>CONVITE</b> ou <b>PROPOSTA</b> (e pisca) quando algo precisa de uma decisão sua.</>,
    },
    {
      Icon: Target,
      title: 'A diretoria te dá uma meta',
      body: <>Cada temporada tem um objetivo (subir de tier, chegar a um playoff, vencer um Major...). Cumprir rende <b>confiança e verba</b>; fracassar aumenta a pressão. Acompanhe no painel <b>Confiança da diretoria</b>, na tela Início.</>,
    },
    {
      Icon: Swords,
      title: 'Dia de jogo',
      body: <>Nos campeonatos você comanda a partida: veto de mapa, postura tática, timeout e conversa com os jogadores round a round. Sem tempo ou sem clima pra jogar tudo? Use <b className="text-primary"><FastForward className="inline h-3.5 w-3.5" /> Simular resultado</b> e pule direto pro placar.</>,
    },
    {
      Icon: LayoutGrid,
      title: 'O resto está no menu do topo',
      body: <>Elenco, Táticas, Mercado, Química e Infra ficam nas abas do topo. Não precisa dominar tudo hoje — explore no seu ritmo. Boa sorte, e bom jogo! (Pode reabrir este guia no <b>?</b> ao lado do tema.)</>,
    },
  ]
}

export default function Onboarding({ open, onClose, orgName }: { open: boolean; onClose: () => void; orgName: string }) {
  const [i, setI] = useState(0)
  useEffect(() => { if (open) setI(0) }, [open])   // reabrir o guia sempre começa do passo 1
  if (!open) return null
  const S = steps(orgName)
  const step = S[i]
  const last = i === S.length - 1
  const finish = () => { markDone(); onClose() }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm animate-in-fade">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <div className="bar-grad deco-underline flex items-center gap-2 px-5 py-3">
          <span className="font-deco text-sm font-bold uppercase tracking-[0.15em]">CS <span className="text-primary">Manager</span></span>
          <span className="ml-auto text-[11px] text-foreground/55">Guia rápido · {i + 1}/{S.length}</span>
          <button onClick={finish} aria-label="Fechar guia" className="rounded p-0.5 text-foreground/50 transition hover:bg-foreground/10 hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>

        <div className="px-6 py-6">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15">
            <step.Icon className="h-6 w-6 text-primary" />
          </div>
          <h2 className="font-display mb-2 text-xl font-bold tracking-wide">{step.title}</h2>
          <p className="text-[14px] leading-relaxed text-foreground/80">{step.body}</p>
        </div>

        <div className="flex items-center gap-3 border-t border-border px-6 py-4">
          <div className="flex gap-1.5">
            {S.map((_, k) => (
              <span key={k} className={cn('h-1.5 rounded-full transition-all', k === i ? 'w-5 bg-primary' : 'w-1.5 bg-foreground/20')} />
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            {!last && <button onClick={finish} className="text-[13px] text-muted-foreground transition hover:text-foreground">Pular</button>}
            {i > 0 && <Button variant="secondary" size="sm" onClick={() => setI(i - 1)}>Voltar</Button>}
            {last
              ? <Button size="sm" className="cta-grad font-bold" onClick={finish}>Começar a jogar ▶</Button>
              : <Button size="sm" className="font-bold" onClick={() => setI(i + 1)}>Próximo</Button>}
          </div>
        </div>
      </div>
    </div>
  )
}
