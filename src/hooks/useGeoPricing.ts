import { useEffect, useState } from "react";
import { BOOK_PRICING, CurrencyCode } from "../config/pricing";

function detectFallbackCurrency(): CurrencyCode {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return timeZone.startsWith("Africa/") ? "NGN" : "USD";
  } catch {
    return "NGN";
  }
}

export function useGeoPricing() {
  const [currency, setCurrency] = useState<CurrencyCode>(() => detectFallbackCurrency());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/geo")
      .then((res) => {
        if (!res.ok) throw new Error("Geo endpoint unavailable");
        return res.json();
      })
      .then((data) => {
        if (data?.continent === "AF" || data?.currency === "NGN") {
          setCurrency("NGN");
        } else if (data?.currency === "USD" || data?.continent) {
          setCurrency("USD");
        }
      })
      .catch(() => {
        // Fallback using browser timezone when running locally without Cloudflare Pages Functions
        setCurrency(detectFallbackCurrency());
      })
      .finally(() => setLoading(false));
  }, []);

  return {
    currency,
    price: BOOK_PRICING[currency],
    loading,
  };
}
