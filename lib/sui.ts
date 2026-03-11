import type { CoinBalance } from '@/types'

const SUI_RPC = 'https://fullnode.mainnet.sui.io:443'

export async function getAllBalances(address: string): Promise<CoinBalance[]> {
  const res = await fetch(SUI_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'suix_getAllBalances',
      params: [address],
    }),
    next: { revalidate: 0 },
  })

  if (!res.ok) throw new Error(`Sui RPC HTTP error: ${res.status}`)

  const data = await res.json()
  if (data.error) throw new Error(`Sui RPC error: ${data.error.message ?? JSON.stringify(data.error)}`)

  return data.result as CoinBalance[]
}
