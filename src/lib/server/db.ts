import postgres, { type Sql } from 'postgres';

const globalForDb = globalThis as typeof globalThis & {
  __mainfokusSql?: Sql;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

/**
 * Lazily returns a singleton postgres.js client configured for pooled Postgres
 * (prepare: false) or local PostgreSQL (ssl disabled).
 */
export function getDb(): Sql {
  if (globalForDb.__mainfokusSql) {
    return globalForDb.__mainfokusSql;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not configured.');
  }

  const isLocalHost =
    databaseUrl.includes('localhost') ||
    databaseUrl.includes('127.0.0.1') ||
    databaseUrl.includes('@db:');

  const sql = postgres(databaseUrl, {
    prepare: false,
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    ssl: isLocalHost ? false : 'require',
  });

  globalForDb.__mainfokusSql = sql;
  return sql;
}

export function getPostgresErrorCode(error: unknown): string | null {
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    typeof (error as { code: unknown }).code === 'string'
  ) {
    return (error as { code: string }).code;
  }
  return null;
}
