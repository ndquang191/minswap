export interface CoinBalance {
  coinType: string
  totalBalance: string
}

export interface PortfolioCoin {
  coin_type: string
  symbol: string
  decimals: number
  icon_url: string
  amount: number
  usd_value: number
  price: number
  pnl_today: number
  price_change_1d: number
  price_change_7d: number
  price_change_30d: number
}

export interface PortfolioResponse {
  coins: PortfolioCoin[]
  total_usd: number
}
