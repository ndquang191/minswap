import { getDb } from '@/db'
import { coin } from '@/db/schema'
import { getAllBalances } from './sui'
import type { PortfolioCoin, PortfolioResponse } from '@/types'
import { sql, inArray } from 'drizzle-orm'

interface PriceRow extends Record<string, unknown> {
  coin_ident: string
  price: number
  bucket: string
}

type PriceMap = Record<string, Record<string, number>>

export async function buildPortfolio(address: string, limit?: number): Promise<PortfolioResponse> {
  const balances = await getAllBalances(address)

  if (balances.length === 0) return { coins: [], total_usd: 0 }

  const coinTypes = balances.map((b) => b.coinType)

  const db = getDb()

  // Fetch coin metadata for all coin types
  const coins = await db.select().from(coin).where(inArray(coin.coinIdent, coinTypes))

  if (coins.length === 0) return { coins: [], total_usd: 0 }

  const knownIdents = coins.map((c) => c.coinIdent)

  // Get latest price + prices closest to 1d/7d/30d ago using UNION of DISTINCT ON queries
  const identArray = sql`ARRAY[${sql.join(knownIdents.map((id) => sql`${id}`), sql`, `)}]`
  const priceRows = await db.execute<PriceRow>(sql`
    -- current: absolute latest price per coin
    (SELECT DISTINCT ON (coin_ident) coin_ident, price, 'current' AS bucket
     FROM coin_price_history WHERE coin_ident = ANY(${identArray})
     ORDER BY coin_ident, created_at DESC)
    UNION ALL
    -- 1d: latest price that is at least 23h old
    (SELECT DISTINCT ON (coin_ident) coin_ident, price, '1d' AS bucket
     FROM coin_price_history
     WHERE coin_ident = ANY(${identArray}) AND created_at <= NOW() - INTERVAL '23 hours'
     ORDER BY coin_ident, created_at DESC)
    UNION ALL
    -- 7d: latest price that is at least 6d 23h old
    (SELECT DISTINCT ON (coin_ident) coin_ident, price, '7d' AS bucket
     FROM coin_price_history
     WHERE coin_ident = ANY(${identArray}) AND created_at <= NOW() - INTERVAL '6 days 23 hours'
     ORDER BY coin_ident, created_at DESC)
    UNION ALL
    -- 30d: latest price that is at least 29d 23h old
    (SELECT DISTINCT ON (coin_ident) coin_ident, price, '30d' AS bucket
     FROM coin_price_history
     WHERE coin_ident = ANY(${identArray}) AND created_at <= NOW() - INTERVAL '29 days 23 hours'
     ORDER BY coin_ident, created_at DESC)
  `)

  // Build price map: { coinIdent: { current: price, '1d': price, ... } }
  const priceMap: PriceMap = {}
  for (const row of priceRows) {
    if (!priceMap[row.coin_ident]) priceMap[row.coin_ident] = {}
    priceMap[row.coin_ident][row.bucket] = row.price
  }

  // Build balance map
  const balanceMap = Object.fromEntries(balances.map((b) => [b.coinType, b.totalBalance]))

  const portfolioCoins: PortfolioCoin[] = []

  for (const c of coins) {
    const prices = priceMap[c.coinIdent]
    if (!prices?.current) continue // skip if no current price

    const rawBalance = balanceMap[c.coinIdent] ?? '0'
    const amount = Number(rawBalance) / Math.pow(10, c.decimals)
    const currentPrice = prices.current
    const price1d = prices['1d'] ?? currentPrice
    const price7d = prices['7d'] ?? currentPrice
    const price30d = prices['30d'] ?? currentPrice

    const usd_value = amount * currentPrice
    const pnl_today = (currentPrice - price1d) * amount
    const price_change_1d = price1d !== 0 ? ((currentPrice - price1d) / price1d) * 100 : 0
    const price_change_7d = price7d !== 0 ? ((currentPrice - price7d) / price7d) * 100 : 0
    const price_change_30d = price30d !== 0 ? ((currentPrice - price30d) / price30d) * 100 : 0

    portfolioCoins.push({
      coin_type: c.coinIdent,
      symbol: c.symbol,
      decimals: c.decimals,
      icon_url: c.iconUrl,
      amount,
      usd_value,
      price: currentPrice,
      pnl_today,
      price_change_1d,
      price_change_7d,
      price_change_30d,
    })
  }

  portfolioCoins.sort((a, b) => b.usd_value - a.usd_value)

  const result = limit ? portfolioCoins.slice(0, limit) : portfolioCoins
  const total_usd = result.reduce((sum, c) => sum + c.usd_value, 0)

  return { coins: result, total_usd }
}
