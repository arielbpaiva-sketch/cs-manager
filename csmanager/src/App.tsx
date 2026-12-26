import { useEffect, useState, Component } from 'react'
import type { ReactNode } from 'react'
import { Toaster, toast } from 'sonner'
import { useGame, bindToast, E } from '@/store'
import { applyTeamColor } from '@/theme'
import { teamPrimaryHSL } from '@/engine'
import { plain } from '@/lib/text'
import { Button } from '@/components/ui/button'
import Setup from '@/components/screens/Setup'
import Management from '@/components/screens/Management'
import MatchScreen from '@/components/screens/MatchScreen'
import TournamentHub from '@/components/screens/TournamentHub'
import ModalHost from '@/components/screens/ModalHost'

/** Rede de segurança: um erro de render mostra recuperação em vez de tela cinza.
 *  O save fica no localStorage: recarregar volta ao último ponto salvo. */
class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
          <h1 className="wide text-3xl font-black">Algo quebrou</h1>
          <p className="max-w-md text-base text-muted-foreground">
            Seu save está preservado no navegador. Recarregue para voltar ao último ponto salvo.
          </p>
          <code className="max-w-lg overflow-auto rounded-lg bg-card px-3 py-2 text-left text-sm text-red2">{String(this.state.error)}</code>
          <Button size="lg" onClick={() => location.reload()}>Recarregar o jogo</Button>
        </div>
      )
    }
    return this.props.children
  }
}

function BootSplash() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3" role="status">
      <div className="wide text-4xl font-black">CS Manager</div>
      <p className="text-base text-muted-foreground">Carregando seu save</p>
    </div>
  )
}

export default function App() {
  useEffect(() => { bindToast((m: string) => { if (m) toast(plain(m)) }) }, [])
  const [booting, setBooting] = useState(true)
  useEffect(() => { E.bootLoad().finally(() => setBooting(false)) }, [])
  const { G, M } = useGame()

  const userName: string | null = G ? (E.userTeam()?.name ?? null) : null
  useEffect(() => {
    applyTeamColor(userName ? teamPrimaryHSL(userName) : null)
  }, [userName])

  // trocar de tela sempre começa do topo
  const place = !G ? 'setup' : M ? 'partida' : G.activeTournament ? 'campeonato' : 'gestao'
  useEffect(() => { window.scrollTo(0, 0) }, [place])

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
      <Toaster position="bottom-center" toastOptions={{ unstyled: true, className: 'w-[356px] rounded-lg bg-foreground px-4 py-3 text-base font-semibold text-background shadow-lift' }} />
    </ErrorBoundary>
  )
}
