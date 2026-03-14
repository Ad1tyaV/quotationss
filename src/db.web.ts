import type { QuoteRecord, QuoteSeed, QuoteSource } from "./types";

type Store = {
  libraryQuotes: QuoteRecord[];
  userQuotes: QuoteRecord[];
  meta: Record<string, string>;
};

const STORAGE_KEY = "quotations-web-db";

export async function createTables() {
  loadStore();
}

export async function listLibraryQuotes() {
  return [...loadStore().libraryQuotes].sort(sortByCategoryThenDate);
}

export async function replaceLibraryQuotes(quotes: QuoteSeed[]) {
  const store = loadStore();
  const now = new Date().toISOString();
  store.libraryQuotes = quotes.map((quote) => ({
    id: quote.id ?? buildLibraryId(quote, now),
    text: quote.quote.trim(),
    author: quote.author?.trim() || null,
    category: quote.category,
    source: "library",
    deliveredOn: now.slice(0, 10),
    createdAt: now,
  }));
  persistStore(store);
}

export async function listUserQuotes() {
  return [...loadStore().userQuotes].sort(sortByCreatedAt);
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
  const store = loadStore();
  store.userQuotes = upsertQuote(store.userQuotes, created, "user");
  persistStore(store);
  return created;
}

export async function deleteQuote(id: string, source: "library" | "user") {
  const store = loadStore();

  if (source === "library") {
    store.libraryQuotes = store.libraryQuotes.filter((quote) => quote.id !== id);
  } else {
    store.userQuotes = store.userQuotes.filter((quote) => quote.id !== id);
  }

  persistStore(store);
}

export async function setMeta(key: string, value: string) {
  const store = loadStore();
  store.meta[key] = value;
  persistStore(store);
}

export async function getMeta(key: string) {
  return loadStore().meta[key] ?? null;
}

function loadStore(): Store {
  if (typeof window === "undefined" || !window.localStorage) {
    return emptyStore();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    const store = emptyStore();
    persistStore(store);
    return store;
  }

  try {
    return JSON.parse(raw) as Store;
  } catch {
    const store = emptyStore();
    persistStore(store);
    return store;
  }
}

function persistStore(store: Store) {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function emptyStore(): Store {
  return {
    libraryQuotes: [],
    userQuotes: [],
    meta: {},
  };
}

function upsertQuote(list: QuoteRecord[], next: QuoteRecord, source: QuoteSource) {
  const filtered = list.filter((quote) => quote.id !== next.id || quote.source !== source);
  return [next, ...filtered];
}

function sortByCategoryThenDate(a: QuoteRecord, b: QuoteRecord) {
  return (a.category ?? "").localeCompare(b.category ?? "") || b.createdAt.localeCompare(a.createdAt);
}

function sortByCreatedAt(a: QuoteRecord, b: QuoteRecord) {
  return b.createdAt.localeCompare(a.createdAt);
}

function buildLibraryId(quote: QuoteSeed, now: string) {
  const slug = quote.quote
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return `${quote.category}-${slug || "quote"}-${now.slice(0, 10)}`;
}
