import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, "app.db");

declare global {
  // eslint-disable-next-line no-var
  var __subscriptionDb: Database.Database | undefined;
}

const db = global.__subscriptionDb ?? new Database(dbPath);
if (process.env.NODE_ENV !== "production") global.__subscriptionDb = db;

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'JPY',
    billing_cycle TEXT NOT NULL CHECK(billing_cycle IN ('monthly','yearly')),
    category TEXT,
    next_billing_date TEXT,
    memo TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subscription_id INTEGER NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS purchases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subscription_id INTEGER REFERENCES subscriptions(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    category TEXT,
    amount REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'JPY',
    purchased_date TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'one_time' CHECK(kind IN ('subscription','one_time')),
    memo TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_purchases_date ON purchases(purchased_date);
`);

const columns = db.prepare("PRAGMA table_info(subscriptions)").all() as { name: string }[];
if (!columns.some((c) => c.name === "cancel_url")) {
  db.exec("ALTER TABLE subscriptions ADD COLUMN cancel_url TEXT");
}

export default db;
