import { useEffect, useState } from "react";
import { CurrencyCode } from "../config/pricing";
import {
  CMS_UPDATE_EVENT,
  getBuiltWithThemPublication,
  getLiveAmazonKdpUrl,
  getLiveBookPricing,
  getSiteSettings,
} from "../utils/cmsStore";
import {
  fetchLiveSiteSettings,
  fetchPublicResourceBySlug,
} from "../utils/apiClient";
import { useEarlyAccessDiscountActive } from "../utils/bookLaunch";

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
  const discountActive = useEarlyAccessDiscountActive();
  const [pricingMap, setPricingMap] = useState(() =>
    getLiveBookPricing(getSiteSettings(), getBuiltWithThemPublication())
  );
  const [amazonKdpUrl, setAmazonKdpUrl] = useState(() =>
    getLiveAmazonKdpUrl(getBuiltWithThemPublication(), getSiteSettings())
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const syncFromStore = () => {
      if (!active) return;
      const settings = getSiteSettings();
      const bookPub = getBuiltWithThemPublication();
      setPricingMap(getLiveBookPricing(settings, bookPub));
      setAmazonKdpUrl(getLiveAmazonKdpUrl(bookPub, settings));
    };

    syncFromStore();
    window.addEventListener(CMS_UPDATE_EVENT, syncFromStore);
    window.addEventListener("storage", syncFromStore);

    void Promise.all([
      fetchPublicResourceBySlug("built-with-them"),
      fetchLiveSiteSettings(),
    ]).then(([bookPub, liveSettings]) => {
      if (!active) return;
      const resolvedSettings = liveSettings ?? getSiteSettings();
      const resolvedBook = bookPub ?? getBuiltWithThemPublication();
      setPricingMap(getLiveBookPricing(resolvedSettings, resolvedBook));
      setAmazonKdpUrl(getLiveAmazonKdpUrl(resolvedBook, resolvedSettings));
    });

    return () => {
      active = false;
      window.removeEventListener(CMS_UPDATE_EVENT, syncFromStore);
      window.removeEventListener("storage", syncFromStore);
    };
  }, [discountActive]);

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
    amazonKdpUrl,
    loading,
  };
}
