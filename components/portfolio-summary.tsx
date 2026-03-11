import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

interface PortfolioSummaryProps {
  totalUsd: number
  coinCount: number
  totalPnlToday: number
  loading?: boolean
}

const usd = (v: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)

export function PortfolioSummary({ totalUsd, coinCount, totalPnlToday, loading }: PortfolioSummaryProps) {
  const pnlPositive = totalPnlToday >= 0
  const pnlColor = pnlPositive ? 'text-emerald-400' : 'text-red-400'
  const pnlSign = pnlPositive ? '+' : ''
  const pnlPct = totalUsd > 0 ? (totalPnlToday / (totalUsd - totalPnlToday)) * 100 : 0

  return (
    <Card className="animate-fade-in bg-zinc-900/60 border-zinc-800 backdrop-blur-sm w-full max-w-4xl">
      <CardContent className="">
        <div className="flex flex-col sm:flex-row sm:items-center sm:divide-x sm:divide-zinc-700 gap-6 sm:gap-0">
          {/* Total value */}
          <div className="sm:pr-8 flex-1">
            <p className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2">
              Total Portfolio Value
            </p>
            {loading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="h-10 w-52 bg-zinc-800" />
                <Skeleton className="h-4 w-20 bg-zinc-800/60" />
              </div>
            ) : (
              <>
                <p className="text-4xl font-bold text-white">{usd(totalUsd)}</p>
                <p className="text-zinc-500 text-sm mt-2">{coinCount} asset{coinCount !== 1 ? 's' : ''}</p>
              </>
            )}
          </div>

          {/* P&L today */}
          <div className="sm:pl-8 flex-1">
            <p className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2">
              P&amp;L Today
            </p>
            {loading ? (
              <div className="flex flex-col gap-2">
                <Skeleton className="h-10 w-40 bg-zinc-800" />
                <Skeleton className="h-4 w-16 bg-zinc-800/60" />
              </div>
            ) : (
              <>
                <p className={`text-4xl font-bold ${pnlColor}`}>
                  {pnlSign}{usd(totalPnlToday)}
                </p>
                <p className={`text-sm mt-2 font-mono ${pnlColor}`}>
                  {pnlSign}{pnlPct.toFixed(2)}%
                </p>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
