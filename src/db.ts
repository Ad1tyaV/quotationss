import { Platform } from "react-native";

import type { QuoteRecord, QuoteSeed } from "./types";

type DbModule = {
  createTables: () => Promise<void>;
  listLibraryQuotes: () => Promise<QuoteRecord[]>;
  replaceLibraryQuotes: (quotes: QuoteSeed[]) => Promise<void>;
  listUserQuotes: () => Promise<QuoteRecord[]>;
  addUserQuote: (input: { text: string; author: string | null }) => Promise<QuoteRecord>;
  deleteQuote: (id: string, source: "library" | "user") => Promise<void>;
  setMeta: (key: string, value: string) => Promise<void>;
  getMeta: (key: string) => Promise<string | null>;
};

const dbModule: DbModule = Platform.OS === "web" ? require("./db.web") : require("./db.native");

export const createTables = () => dbModule.createTables();
export const listLibraryQuotes = () => dbModule.listLibraryQuotes();
export const replaceLibraryQuotes = (quotes: QuoteSeed[]) => dbModule.replaceLibraryQuotes(quotes);
export const listUserQuotes = () => dbModule.listUserQuotes();
export const addUserQuote = (input: { text: string; author: string | null }) =>
  dbModule.addUserQuote(input);
export const deleteQuote = (id: string, source: "library" | "user") =>
  dbModule.deleteQuote(id, source);
export const setMeta = (key: string, value: string) => dbModule.setMeta(key, value);
export const getMeta = (key: string) => dbModule.getMeta(key);
