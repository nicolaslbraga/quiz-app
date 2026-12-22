import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

export interface Queryable {
  query<Row>(sql: string, params?: unknown[]): Promise<Row[]>;
  /** Runs a script with one or more statements, without params. */
  exec(sql: string): Promise<void>;
}

export interface Database extends Queryable {
  transaction<Result>(run: (tx: Queryable) => Promise<Result>): Promise<Result>;
  close(): Promise<void>;
}

const EMBEDDED_DATA_DIR = path.join(import.meta.dirname, '../.data');

/** Connects to PostgreSQL when there is a URL. Otherwise uses an embedded one, saved in api/.data. */
export async function openDatabase(url?: string): Promise<Database> {
  if (url) {
    return openPostgres(url);
  }

  await mkdir(EMBEDDED_DATA_DIR, { recursive: true });
  return openEmbedded(EMBEDDED_DATA_DIR);
}

/** Without a folder, the data lives only in memory. */
export async function openEmbedded(dataDir?: string): Promise<Database> {
  const db = await PGlite.create(dataDir);
  const wrap = (client: Pick<PGlite, 'query' | 'exec'>): Queryable => ({
    query: async <Row>(sql: string, params?: unknown[]) => (await client.query<Row>(sql, params)).rows,
    exec: async (sql) => {
      await client.exec(sql);
    },
  });

  return {
    ...wrap(db),
    transaction: (run) => db.transaction((tx) => run(wrap(tx))),
    close: () => db.close(),
  };
}

async function openPostgres(url: string): Promise<Database> {
  const pool = new pg.Pool({ connectionString: url });
  // An idle connection can drop. The pool opens another one, so this must not stop the server.
  pool.on('error', (error) => console.error('Idle database connection failed', error));

  const wrap = (client: pg.Pool | pg.PoolClient): Queryable => ({
    query: async <Row>(sql: string, params?: unknown[]) => (await client.query(sql, params)).rows as Row[],
    exec: async (sql) => {
      await client.query(sql);
    },
  });

  return {
    ...wrap(pool),
    transaction: async (run) => {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const result = await run(wrap(client));
        await client.query('COMMIT');
        return result;
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}
