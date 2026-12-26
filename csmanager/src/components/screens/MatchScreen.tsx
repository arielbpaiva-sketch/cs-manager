import { useState } from 'react'
import { useGame } from '@/store'
import MatchSetup from './match/MatchSetup'
import MatchLive from './match/MatchLive'
import MatchEnd from './match/MatchEnd'

/** Preparação, partida ao vivo e fim de mapa. */
export default function MatchScreen() {
  const { M } = useGame()
  const [review, setReview] = useState(false)
  if (!M) return null
  if (M.phase === 'setup') return <MatchSetup />
  if (M.finished && !review) return <MatchEnd onReview={() => setReview(true)} />
  return <MatchLive onBack={M.finished ? () => setReview(false) : undefined} />
}
