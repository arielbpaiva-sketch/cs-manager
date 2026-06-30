import { useEffect } from 'react'
import { Toaster, toast } from 'sonner'
import { useGame, bindToast, E } from '@/store'
import { applyTeamColor } from '@/theme'
import { teamPrimaryHSL } from '@/engine'
import Setup from '@/components/screens/Setup'
import Management from '@/components/screens/Management'
import MatchScreen from '@/components/screens/MatchScreen'
import TournamentHub from '@/components/screens/TournamentHub'
import ModalHost from '@/components/screens/ModalHost'

export default function App() {
  useEffect(() => { bindToast((m: string) => { if (m) toast(m) }) }, [])
  const { G, M } = useGame()

  const userName: string | null = G ? (E.userTeam()?.name ?? null) : null
  useEffect(() => {
    applyTeamColor(userName ? teamPrimaryHSL(userName) : null)
  }, [userName])

  let screen: React.ReactNode
  if (!G) screen = <Setup />
  else if (M) screen = <MatchScreen />
  else if (G.activeTournament) screen = <TournamentHub />
  else screen = <Management />

  return (
    <>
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
    </>
  )
}
