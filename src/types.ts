export type QuoteCategory = "random" | "funny" | "inspiring" | "romantic";

export type QuoteSource = "library" | "user";

export type QuoteSeed = {
  id?: string;
  quote: string;
  author: string | null;
  category: QuoteCategory;
};

export type QuoteRecord = {
  id: string;
  text: string;
  author: string | null;
  category: QuoteCategory | null;
  source: QuoteSource;
  deliveredOn: string;
  createdAt: string;
};
