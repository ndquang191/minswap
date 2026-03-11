import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

type DrizzleDb = ReturnType<typeof drizzle<typeof schema>>

let _db: DrizzleDb | null = null

export function getDb(): DrizzleDb {
    if (!_db) {
        const client = postgres(process.env.DATABASE_URL!, { prepare: false })
        _db = drizzle(client, { schema })
    }
    return _db
}
