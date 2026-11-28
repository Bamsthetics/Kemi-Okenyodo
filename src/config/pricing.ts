export type CurrencyCode = "NGN" | "USD";

export const BOOK_PRICING: Record<
  CurrencyCode,
  {
    symbol: string;
    digital: number;
    digitalFormatted: string;
    paperback: number;
    paperbackFormatted: string;
  }
> = {
  NGN: {
    symbol: "₦",
    digital: 10000, // Placeholder — update once Madam Kemi confirms
    digitalFormatted: "₦10,000",
    paperback: 20000, // Placeholder — update once Madam Kemi confirms
    paperbackFormatted: "₦20,000",
  },
  USD: {
    symbol: "$",
    digital: 14.99, // Placeholder — update once Madam Kemi confirms
    digitalFormatted: "$14.99",
    paperback: 24.99, // Placeholder — update once Madam Kemi confirms
    paperbackFormatted: "$24.99",
  },
};

export type BookPriceTier = (typeof BOOK_PRICING)[CurrencyCode];
