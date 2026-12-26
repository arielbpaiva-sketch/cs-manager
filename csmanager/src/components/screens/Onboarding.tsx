import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Modal, ModalFoot } from '@/components/game/Modal'
import { TeamPlate } from '@/components/game/primitives'
import {
  Inbox, ChevronsRight, Target, Swords, LayoutGrid, Trophy, 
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
      body: <>Você assumiu a <b>{org}</b>. Seu trabalho: montar o elenco, definir a estratégia e levar o time ao topo do ranking mundial de Counter-Strike. Este resumo leva 30 segundos, depois é só jogar.</>,
    },
    {
      Icon: Inbox,
      title: 'Comece pela Caixa de entrada',
      body: <>Tudo que precisa da sua atenção cai na aba <b>Início</b>: convites de campeonato, propostas pelos seus jogadores, crises no vestiário e as notícias do cenário. Sempre que abrir o jogo, olhe aqui primeiro.</>,
    },
    {
      Icon: ChevronsRight,
      title: 'O tempo só anda quando você manda',
      body: <>O botão grande no topo à direita avança os dias até o próximo acontecimento. Ele muda para <b>Jogar</b>, <b>Convite</b> ou <b>Proposta</b> (e pisca) quando algo precisa de uma decisão sua.</>,
    },
    {
      Icon: Target,
      title: 'A diretoria te dá uma meta',
      body: <>Cada temporada tem um objetivo (subir de tier, chegar a um playoff, vencer um Major...). Cumprir rende <b>confiança e verba</b>; fracassar aumenta a pressão. Acompanhe no painel <b>Confiança da diretoria</b>, na tela Início.</>,
    },
    {
      Icon: Swords,
      title: 'Dia de jogo',
      body: <>Nos campeonatos você comanda a partida: veto de mapa, postura tática, timeout e conversa com os jogadores round a round. Sem tempo ou sem clima pra jogar tudo? Use <b>Simular resultado</b> e pule direto pro placar.</>,
    },
    {
      Icon: LayoutGrid,
      title: 'O resto está no menu',
      body: <>Elenco, Táticas, Mercado, Química e Infra ficam no menu lateral. Não precisa dominar tudo hoje, explore no seu ritmo. Boa sorte, e bom jogo! (Pode reabrir este guia no <b>?</b> ao lado do tema.)</>,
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
    <Modal label="Guia rápido" width={560} onClose={finish}>
      <div className="on-team flex items-center gap-4 px-6 py-5">
        <TeamPlate name={orgName} size={64} />
        <h2 className="wide text-2xl font-black">{step.title}</h2>
      </div>
      <div key={i} className="enter flex min-h-[168px] items-start gap-4 px-6 py-6">
        <step.Icon className="mt-1 h-7 w-7 shrink-0 text-primary" aria-hidden />
        <p className="text-lg text-muted-foreground [&_b]:text-foreground">{step.body}</p>
      </div>
      <ModalFoot>
        <span className="flex gap-1.5" role="img" aria-label={`Passo ${i + 1} de ${S.length}`}>
          {S.map((_, k) => <span key={k} className={cn('h-2 w-6 rounded-sm transition-colors', k <= i ? 'bg-team' : 'bg-foreground/15')} />)}
        </span>
        <span className="ml-auto flex gap-2">
          {!last && <Button variant="ghost" onClick={finish}>Pular</Button>}
          {i > 0 && <Button variant="secondary" onClick={() => setI(i - 1)}>Voltar</Button>}
          {last ? <Button onClick={finish}>Começar a jogar</Button> : <Button onClick={() => setI(i + 1)}>Próximo</Button>}
        </span>
      </ModalFoot>
    </Modal>
  )
}
