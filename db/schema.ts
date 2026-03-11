import { pgTable, text, integer, doublePrecision, timestamp, primaryKey } from 'drizzle-orm/pg-core'

export const coin = pgTable('coin', {
  coinIdent: text('coin_ident').primaryKey(),
  decimals: integer('decimals').notNull(),
  symbol: text('symbol').notNull(),
  iconUrl: text('icon_url').notNull(),
})

export const coinPriceHistory = pgTable('coin_price_history', {
  coinIdent: text('coin_ident').notNull(),
  price: doublePrecision('price').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
}, (t) => [primaryKey({ columns: [t.coinIdent, t.createdAt] })])
