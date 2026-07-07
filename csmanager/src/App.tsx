import { useEffect, useState, Component } from 'react'
import type { ReactNode } from 'react'
import { Toaster, toast } from 'sonner'
import { useGame, bindToast, E } from '@/store'
import { applyTeamColor } from '@/theme'
import { teamPrimaryHSL } from '@/engine'
import Setup from '@/components/screens/Setup'
import Management from '@/components/screens/Management'
import MatchScreen from '@/components/screens/MatchScreen'
import TournamentHub from '@/components/screens/TournamentHub'
import ModalHost from '@/components/screens/ModalHost'

/** Rede de segurança: um erro de render mostra recuperação em vez de tela cinza.
 *  O save fica no localStorage — recarregar volta ao último ponto salvo. */
class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
          <h1 className="font-display text-2xl font-bold tracking-wide">Opa — algo quebrou</h1>
          <p className="max-w-md text-sm text-muted-foreground">
            Seu save está preservado no navegador. Recarregue para voltar ao último ponto salvo.
          </p>
          <code className="max-w-lg overflow-auto rounded-lg border border-border bg-card/60 px-3 py-2 text-left text-[11px] text-red2">
            {String(this.state.error)}
          </code>
          <button
            onClick={() => location.reload()}
            className="cta-grad rounded-lg px-4 py-2 text-[13px] font-bold"
          >Recarregar o jogo</button>
        </div>
      )
    }
    return this.props.children
  }
}

function BootSplash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <div className="font-deco text-4xl font-bold tracking-[0.12em]">CS <span className="text-primary">MANAGER</span></div>
      <div className="h-1 w-40 overflow-hidden rounded-full bg-foreground/10">
        <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
      </div>
      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">carregando seu save…</p>
    </div>
  )
}

export default function App() {
  useEffect(() => { bindToast((m: string) => { if (m) toast(m) }) }, [])
  const [booting, setBooting] = useState(true)
  useEffect(() => { E.bootLoad().finally(() => setBooting(false)) }, [])
  const { G, M } = useGame()

  const userName: string | null = G ? (E.userTeam()?.name ?? null) : null
  useEffect(() => {
    applyTeamColor(userName ? teamPrimaryHSL(userName) : null)
  }, [userName])

  let screen: React.ReactNode
  if (booting) screen = <BootSplash />
  else if (!G) screen = <Setup />
  else if (M) screen = <MatchScreen />
  else if (G.activeTournament) screen = <TournamentHub />
  else screen = <Management />

  return (
    <ErrorBoundary>
      {screen}
      <ModalHost />
      <Toaster
        theme="dark"
        position="bottom-center"
        toastOptions={{
          style: {
            background: 'hsl(214 18% 18%)',
            border: '1px solid hsl(var(--primary) / 0.5)',
            color: 'hsl(210 25% 92%)',
          },
        }}
      />
    </ErrorBoundary>
  )
}
