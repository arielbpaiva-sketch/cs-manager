import { cn } from '@/lib/utils'
import { teamPrimaryHSL } from '@/engine'
import { rivalColor } from '@/theme'
import { TeamPlate, Tick } from './primitives'

/** Variáveis de cor do confronto: use no elemento que envolve tudo que mostra o adversário. */
export const rivalVars = (us: string, them: string) => ({ '--rival': rivalColor(teamPrimaryHSL(us), teamPrimaryHSL(them)) }) as React.CSSProperties

type Side = { name: string; sub?: React.ReactNode; score?: number }

function Team({ t, right, plate }: { t: Side; right?: boolean; plate: number }) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3 lg:gap-5', right && 'flex-row-reverse text-right')}>
      <TeamPlate name={t.name} size={plate} className="hidden sm:inline-flex" />
      <div className="min-w-0 flex-1">
        <div className={cn('wide truncate font-black', t.name.length > 11 ? 'text-xl xl:text-2xl 2xl:text-3xl' : 'text-2xl xl:text-3xl 2xl:text-4xl')}>{t.name}</div>
        {t.sub && <div className="num mt-1 text-sm font-semibold">{t.sub}</div>}
      </div>
      {t.score != null && <Tick value={t.score} className="wide shrink-0 text-6xl font-black lg:text-7xl" />}
    </div>
  )
}

/** Placar: um campo com as cores dos dois times. A divisa (`split`, 0 a 100) anda com o momentum. */
export function MatchField({ us, them, split = 50, children, tall, className }: { us: Side; them: Side; split?: number; children?: React.ReactNode; tall?: boolean; className?: string }) {
  return (
    <div className={cn('field', className)} style={{ '--split': `${split}%` } as React.CSSProperties}>
      <div className={cn('grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 lg:gap-8 lg:px-6', tall ? 'min-h-[164px] py-6' : 'min-h-[128px] py-4 2xl:min-h-[168px]')}>
        <Team t={us} plate={tall ? 112 : 92} />
        <div className="max-w-[320px] text-center">{children}</div>
        <Team t={them} plate={tall ? 112 : 92} right />
      </div>
    </div>
  )
}
