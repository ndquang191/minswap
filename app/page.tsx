'use client'

import { useState } from 'react'
import { AddressInput } from '@/components/address-input'
import { PortfolioSummary } from '@/components/portfolio-summary'
import { CoinTable } from '@/components/coin-table'
import { Particles } from '@/components/ui/particles'
import { AuroraText } from '@/components/ui/aurora-text'
import type { PortfolioResponse } from '@/types'

export default function HomePage() {
  const [data, setData] = useState<PortfolioResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(address: string) {
    setLoading(true)
    setError(null)
    setData(null)

    try {
      const res = await fetch(`/api/v1/portfolio/coins?address=${encodeURIComponent(address)}`)
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Unknown error')
      } else {
        setData(json)
      }
    } catch {
      setError('Network error — please try again')
    } finally {
      setLoading(false)
    }
  }

  const totalPnlToday = data?.coins.reduce((sum, c) => sum + c.pnl_today, 0) ?? 0

  return (
    <main className="relative flex flex-col items-center gap-8 px-4 py-16 min-h-screen overflow-hidden">
      {/* particles background */}
      <Particles
        className="fixed inset-0 -z-10 w-screen h-screen"
        quantity={120}
        color="#10b981"
        size={0.5}
        staticity={40}
        ease={60}
      />
      {/* subtle radial gradient */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_40%_at_50%_0%,rgba(16,185,129,0.07),transparent)]" />

      <div className="text-center mb-2 relative">
        <h1 className="font-bold tracking-tight text-white">
          <AuroraText
            className="text-6xl"
            colors={["#10b981", "#34d399", "#6ee7b7", "#059669"]}
          >
            Sui
          </AuroraText>
          <span className="ml-3 text-4xl">Portfolio Tracker</span>
        </h1>
        <p className="text-zinc-400 mt-2 text-sm">
          Enter a Sui wallet address to view coin balances and USD value
        </p>
      </div>

      <AddressInput onSubmit={handleSubmit} loading={loading} />

      {error && (
        <div className="w-full max-w-2xl rounded-lg bg-red-950/50 border border-red-800 px-4 py-3 text-red-300 text-sm">
          {error}
        </div>
      )}

      {(data || loading) && (
        <>
          <PortfolioSummary
            totalUsd={data?.total_usd ?? 0}
            coinCount={data?.coins.length ?? 0}
            totalPnlToday={totalPnlToday}
            loading={loading}
          />
          <div className="w-full max-w-6xl relative">
            <CoinTable coins={data?.coins ?? []} loading={loading} />
          </div>
        </>
      )}
    </main>
  )
}
