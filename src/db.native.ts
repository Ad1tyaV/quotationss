import * as SQLite from "expo-sqlite";

import type { QuoteRecord, QuoteSeed } from "./types";

const db = SQLite.openDatabaseSync("quotations.db");

export async function createTables() {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS library_quotes (
      id TEXT PRIMARY KEY NOT NULL,
      text TEXT NOT NULL,
      author TEXT,
      category TEXT NOT NULL,
      source TEXT NOT NULL,
      delivered_on TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_quotes (
      id TEXT PRIMARY KEY NOT NULL,
      text TEXT NOT NULL,
      author TEXT,
      category TEXT,
      source TEXT NOT NULL,
      delivered_on TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
}

export async function listLibraryQuotes() {
  const rows = await db.getAllAsync<DbRow>(
    `SELECT * FROM library_quotes ORDER BY category ASC, created_at DESC`,
  );
  return rows.map(mapRow);
}

export async function replaceLibraryQuotes(quotes: QuoteSeed[]) {
  await db.execAsync("DELETE FROM library_quotes;");
  const now = new Date().toISOString();

  for (const quote of quotes) {
    await db.runAsync(
      `INSERT INTO library_quotes (id, text, author, category, source, delivered_on, created_at)
       VALUES (?, ?, ?, ?, 'library', ?, ?)`,
      [
        quote.id ?? buildLibraryId(quote, now),
        quote.quote.trim(),
        quote.author?.trim() || null,
        quote.category,
        now.slice(0, 10),
        now,
      ],
    );
  }
}

export async function listUserQuotes() {
  const rows = await db.getAllAsync<DbRow>(
    `SELECT * FROM user_quotes ORDER BY created_at DESC`,
  );
  return rows.map(mapRow);
}

export async function addUserQuote(input: { text: string; author: string | null }) {
  const timestamp = new Date().toISOString();
  const created: QuoteRecord = {
    id: `user-${timestamp}`,
    text: input.text.trim(),
    author: input.author?.trim() || null,
    category: null,
    source: "user",
    deliveredOn: timestamp.slice(0, 10),
    createdAt: timestamp,
  };

  await db.runAsync(
    `INSERT INTO user_quotes (id, text, author, category, source, delivered_on, created_at)
     VALUES (?, ?, ?, ?, 'user', ?, ?)`,
    [created.id, created.text, created.author, created.category, created.deliveredOn, created.createdAt],
  );

  return created;
}

export async function deleteQuote(id: string, source: "library" | "user") {
  const table = source === "library" ? "library_quotes" : "user_quotes";
  await db.runAsync(`DELETE FROM ${table} WHERE id = ?`, [id]);
}

export async function setMeta(key: string, value: string) {
  await db.runAsync(`INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)`, [key, value]);
}

export async function getMeta(key: string) {
  const row = await db.getFirstAsync<{ value: string }>(
    `SELECT value FROM app_meta WHERE key = ?`,
    [key],
  );
  return row?.value ?? null;
}

type DbRow = {
  id: string;
  text: string;
  author: string | null;
  category: QuoteRecord["category"];
  source: QuoteRecord["source"];
  delivered_on: string;
  created_at: string;
};

function mapRow(row: DbRow): QuoteRecord {
  return {
    id: row.id,
    text: row.text,
    author: row.author,
    category: row.category,
    source: row.source,
    deliveredOn: row.delivered_on,
    createdAt: row.created_at,
  };
}

function buildLibraryId(quote: QuoteSeed, now: string) {
  const slug = quote.quote
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return `${quote.category}-${slug || "quote"}-${now.slice(0, 10)}`;
}
