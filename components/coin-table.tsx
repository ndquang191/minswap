'use client'

import { useState, useMemo } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { CoinRow } from './coin-row'
import type { PortfolioCoin } from '@/types'

type SortKey = 'amount' | 'usd_value' | 'price' | 'price_change_1d' | 'price_change_7d' | 'price_change_30d' | 'pnl_today'
type SortDir = 'asc' | 'desc'

interface Header {
  label: string
  sortKey: SortKey | null
}

const HEADERS: Header[] = [
  { label: 'Asset',     sortKey: null },
  { label: 'Amount',    sortKey: 'amount' },
  { label: 'USD Value', sortKey: 'usd_value' },
  { label: 'Price',     sortKey: 'price' },
  { label: '1D %',      sortKey: 'price_change_1d' },
  { label: '7D %',      sortKey: 'price_change_7d' },
  { label: '30D %',     sortKey: 'price_change_30d' },
  { label: 'P&L Today', sortKey: 'pnl_today' },
]

interface CoinTableProps {
  coins: PortfolioCoin[]
  loading?: boolean
}

export function CoinTable({ coins, loading }: CoinTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('usd_value')
  const [sortDir, setSortDir] = useState<SortDir>('desc')

  function handleSort(key: SortKey | null) {
    if (!key) return
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const sorted = useMemo(() => {
    return [...coins].sort((a, b) =>
      sortDir === 'asc' ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey]
    )
  }, [coins, sortKey, sortDir])

  return (
    <div className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm overflow-hidden shadow-xl shadow-black/20">
      <Table>
        <TableHeader>
          <TableRow className="border-zinc-800 hover:bg-transparent">
            {HEADERS.map(({ label, sortKey: sk }, i) => {
              const active = sk !== null && sk === sortKey
              const rightAligned = i > 0
              return (
                <TableHead
                  key={label}
                  onClick={() => handleSort(sk)}
                  className={[
                    'text-xs font-medium uppercase tracking-wider py-3 select-none',
                    sk ? 'cursor-pointer hover:text-zinc-200 transition-colors' : '',
                    active ? 'text-zinc-100' : 'text-zinc-400',
                  ].join(' ')}
                >
                  <div className={`flex items-center gap-1 ${rightAligned ? 'justify-end' : 'justify-start'}`}>
                    {rightAligned && sk && (
                      <span className={`text-[10px] leading-none ${active ? 'visible' : 'invisible'}`}>
                        {sortDir === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                    {label}
                  </div>
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i} className="border-zinc-800">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-9 w-9 rounded-full bg-zinc-800 shrink-0" />
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-16 bg-zinc-800" />
                      <Skeleton className="h-3 w-24 bg-zinc-800/60" />
                    </div>
                  </div>
                </TableCell>
                {HEADERS.slice(1).map(({ label }) => (
                  <TableCell key={label} className="text-right">
                    <Skeleton className="h-5 w-20 bg-zinc-800 ml-auto" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : coins.length === 0 ? (
            <TableRow className="border-zinc-800">
              <TableCell colSpan={HEADERS.length} className="text-center py-16">
                <p className="text-zinc-400 font-medium">No coins found</p>
                <p className="text-zinc-600 text-sm mt-1">This address has no tracked balances in the database</p>
              </TableCell>
            </TableRow>
          ) : (
            sorted.map((coin, idx) => (
              <CoinRow key={coin.coin_type} coin={coin} />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
