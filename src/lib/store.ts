import fs from "node:fs";
import path from "node:path";
import { attachDatabasePool } from "@vercel/functions";
import { Pool, type QueryResult } from "pg";
import { vendors } from "./seed";
import type { Store } from "./types";

const localFile = path.join(process.cwd(), "data", "store.json");

let pool: Pool | undefined;
let schemaReady: Promise<void> | undefined;

function databaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return undefined;
  return url.replace("sslmode=require", "sslmode=verify-full");
}

function emptyStore(): Store {
  return {
    projects: [],
    vendors,
    rfqs: [],
    quotes: [],
    bookings: [],
  };
}

function normalize(store: Store): Store {
  if (!store.vendors?.length) store.vendors = vendors;
  return store;
}

function asStore(value: unknown): Store {
  const parsed = typeof value === "string" ? (JSON.parse(value) as Store) : (value as Store);
  return normalize(parsed);
}

function readFileStore(): Store {
  if (!fs.existsSync(localFile)) return emptyStore();
  return asStore(JSON.parse(fs.readFileSync(localFile, "utf8")) as Store);
}

function writeFileStore(store: Store) {
  fs.mkdirSync(path.dirname(localFile), { recursive: true });
  fs.writeFileSync(localFile, JSON.stringify(normalize(store), null, 2), "utf8");
}

function getPool(): Pool {
  const url = databaseUrl();
  if (!url) throw new Error("DATABASE_URL tanımlı değil.");
  if (!pool) {
    pool = new Pool({ connectionString: url, max: 3 });
    attachDatabasePool(pool);
  }
  return pool;
}

function ensureSchema(): Promise<void> {
  schemaReady ??= getPool()
    .query(
      `CREATE TABLE IF NOT EXISTS app_store (
         id smallint PRIMARY KEY,
         document jsonb NOT NULL,
         CONSTRAINT app_store_singleton CHECK (id = 1)
       )`,
    )
    .then(() => undefined)
    .catch((error: unknown) => {
      schemaReady = undefined;
      throw error;
    });
  return schemaReady;
}

async function documentFrom(result: QueryResult): Promise<Store | undefined> {
  const value = result.rows[0]?.document;
  return value === undefined ? undefined : asStore(value);
}

async function seedRow(): Promise<Store> {
  const seed = readFileStore();
  const inserted = await getPool().query(
    `INSERT INTO app_store (id, document)
     VALUES (1, $1::jsonb)
     ON CONFLICT (id) DO NOTHING
     RETURNING document`,
    [JSON.stringify(seed)],
  );
  const created = await documentFrom(inserted);
  if (created) return created;
  const existing = await getPool().query("SELECT document FROM app_store WHERE id = 1");
  const found = await documentFrom(existing);
  if (!found) throw new Error("Kayıt tablosu okunamadı.");
  return found;
}

export async function readStore(): Promise<Store> {
  if (!databaseUrl()) return readFileStore();
  await ensureSchema();
  const existing = await getPool().query("SELECT document FROM app_store WHERE id = 1");
  const found = await documentFrom(existing);
  if (found) return found;
  return seedRow();
}

export async function writeStore(store: Store): Promise<void> {
  const next = normalize(store);
  if (!databaseUrl()) {
    if (process.env.VERCEL === "1") {
      throw new Error("DATABASE_URL tanımlı değil. Vercel diski kayıt tutmuyor.");
    }
    writeFileStore(next);
    return;
  }
  await ensureSchema();
  await getPool().query(
    `INSERT INTO app_store (id, document)
     VALUES (1, $1::jsonb)
     ON CONFLICT (id) DO UPDATE SET document = EXCLUDED.document`,
    [JSON.stringify(next)],
  );
}

export async function updateStore(mutate: (store: Store) => void): Promise<Store> {
  if (!databaseUrl()) {
    if (process.env.VERCEL === "1") {
      throw new Error("DATABASE_URL tanımlı değil. Vercel diski kayıt tutmuyor.");
    }
    const store = readFileStore();
    mutate(store);
    writeFileStore(store);
    return store;
  }

  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query("SELECT document FROM app_store WHERE id = 1 FOR UPDATE");
    const store = (await documentFrom(existing)) ?? readFileStore();
    mutate(store);
    const next = normalize(store);
    await client.query(
      `INSERT INTO app_store (id, document)
       VALUES (1, $1::jsonb)
       ON CONFLICT (id) DO UPDATE SET document = EXCLUDED.document`,
      [JSON.stringify(next)],
    );
    await client.query("COMMIT");
    return next;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
