import { buildPortfolio } from '@/lib/portfolio'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const address = searchParams.get('address')
  const limitParam = searchParams.get('limit')

  if (!address) {
    return Response.json({ error: 'address is required' }, { status: 400 })
  }

  if (!/^0x[0-9a-fA-F]{64}$/.test(address)) {
    return Response.json({ error: 'invalid Sui address' }, { status: 400 })
  }

  const limit = limitParam ? Number(limitParam) : undefined
  if (limit !== undefined && (isNaN(limit) || limit <= 0)) {
    return Response.json({ error: 'limit must be a positive integer' }, { status: 400 })
  }

  try {
    const result = await buildPortfolio(address, limit)
    return Response.json(result)
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Internal server error'
    return Response.json({ error: message }, { status: 500 })
  }
}
