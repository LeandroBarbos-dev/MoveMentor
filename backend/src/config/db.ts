import { Pool } from 'pg';
import { env } from './env';

const isLocal =
  env.databaseUrl.includes('localhost') ||
  env.databaseUrl.includes('127.0.0.1');

export const pool = new Pool({
  connectionString: env.databaseUrl,
  ssl: env.databaseUrl && !isLocal ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('[DB] Unexpected PostgreSQL pool error:', err);
});

export async function testDatabaseConnection(): Promise<boolean> {
  if (!env.databaseUrl) {
    console.warn('[DB] DATABASE_URL não definida. Configure o arquivo backend/.env');
    return false;
  }
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
}
