import { useEffect, useState } from "react";
import { CurrencyCode } from "../config/pricing";
import { CMS_UPDATE_EVENT, getLiveBookPricing } from "../utils/cmsStore";
import { fetchLiveSiteSettings } from "../utils/apiClient";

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
  const [pricingMap, setPricingMap] = useState(() => getLiveBookPricing());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncPricing = () => setPricingMap(getLiveBookPricing());
    window.addEventListener(CMS_UPDATE_EVENT, syncPricing);
    window.addEventListener("storage", syncPricing);

    void fetchLiveSiteSettings().then((settings) => {
      if (settings) {
        setPricingMap(getLiveBookPricing(settings));
      }
    });

    return () => {
      window.removeEventListener(CMS_UPDATE_EVENT, syncPricing);
      window.removeEventListener("storage", syncPricing);
    };
  }, []);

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
    price: pricingMap[currency],
    loading,
  };
}
