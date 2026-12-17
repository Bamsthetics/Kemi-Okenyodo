export type CurrencyCode = "NGN" | "USD";

export const EARLY_ACCESS_OFFER = {
  discountPercent: 20,
  endDateLabel: "Dec 17 (6:00 AM WAT)",
  endIso: "2026-12-17T06:00:00+01:00",
  standardRetail: {
    NGN: 20000,
    USD: 20,
  },
  earlyAccess: {
    NGN: 16000,
    USD: 16,
  },
  paperback: {
    NGN: 35,
    USD: 35,
  },
} as const;

export const BOOK_PRICING: Record<
  CurrencyCode,
  {
    symbol: string;
    digital: number;
    digitalFormatted: string;
    digitalStandard: number;
    digitalStandardFormatted: string;
    paperback: number;
    paperbackFormatted: string;
  }
> = {
  NGN: {
    symbol: "₦",
    digital: 16000,
    digitalFormatted: "₦16,000",
    digitalStandard: 20000,
    digitalStandardFormatted: "₦20,000",
    paperback: 35,
    paperbackFormatted: "$35",
  },
  USD: {
    symbol: "$",
    digital: 16,
    digitalFormatted: "$16",
    digitalStandard: 20,
    digitalStandardFormatted: "$20",
    paperback: 35,
    paperbackFormatted: "$35",
  },
};

export type BookPriceTier = (typeof BOOK_PRICING)[CurrencyCode];
