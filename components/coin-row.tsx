import { TableCell, TableRow } from '@/components/ui/table'
import type { PortfolioCoin } from '@/types'

const AVATAR_COLORS = [
  'bg-blue-600',
  'bg-violet-600',
  'bg-emerald-600',
  'bg-orange-600',
  'bg-pink-600',
  'bg-teal-600',
  'bg-amber-600',
  'bg-cyan-600',
]

function symbolColor(symbol: string) {
  const idx = symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % AVATAR_COLORS.length
  return AVATAR_COLORS[idx]
}

const usd = (v: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v)

function PctCell({ value }: { value: number }) {
  const pos = value >= 0
  const arrow = pos ? '▲' : '▼'
  const text = `${arrow} ${Math.abs(value).toFixed(2)}%`
  return (
    <TableCell className="text-right">
      <span
        className={`inline-block font-mono text-xs px-2 py-0.5 rounded-full ${
          pos
            ? 'bg-emerald-500/10 text-emerald-400'
            : 'bg-red-500/10 text-red-400'
        }`}
      >
        {text}
      </span>
    </TableCell>
  )
}

function UsdCell({ value }: { value: number }) {
  return (
    <TableCell className="text-right font-mono text-sm text-zinc-200">
      {usd(value)}
    </TableCell>
  )
}

interface CoinRowProps {
  coin: PortfolioCoin
}

export function CoinRow({ coin }: CoinRowProps) {
  const pnlPos = coin.pnl_today >= 0
  const pnlSign = pnlPos ? '+' : ''

  return (
    <TableRow className="border-zinc-800 hover:bg-zinc-800/40 transition-colors">
      {/* Asset */}
      <TableCell>
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${symbolColor(coin.symbol)}`}>
            {coin.symbol.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-zinc-100 leading-tight">{coin.symbol}</p>
            <p className="text-xs text-zinc-500 font-mono truncate max-w-[140px]">
              {coin.coin_type.slice(0, 8)}…{coin.coin_type.slice(-4)}
            </p>
          </div>
        </div>
      </TableCell>

      {/* Amount */}
      <TableCell className="text-right font-mono text-sm text-zinc-300">
        {coin.amount.toLocaleString('en-US', { maximumFractionDigits: 6 })}
      </TableCell>

      {/* USD Value */}
      <UsdCell value={coin.usd_value} />

      {/* Price */}
      <UsdCell value={coin.price} />

      {/* Change columns */}
      <PctCell value={coin.price_change_1d} />
      <PctCell value={coin.price_change_7d} />
      <PctCell value={coin.price_change_30d} />

      {/* P&L Today */}
      <TableCell className="text-right">
        <span
          className={`inline-block font-mono text-sm font-semibold px-2 py-0.5 rounded-md ${
            pnlPos
              ? 'bg-emerald-500/10 text-emerald-400'
              : 'bg-red-500/10 text-red-400'
          }`}
        >
          {pnlSign}{usd(coin.pnl_today)}
        </span>
      </TableCell>
    </TableRow>
  )
}
