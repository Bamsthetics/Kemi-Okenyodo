export const onRequestGet: PagesFunction = async (context) => {
  const cf = context.request.cf as { country?: string; continent?: string } | undefined;
  const country = cf?.country || "NG";
  const continent = cf?.continent || "AF";

  // "AF" = Africa on Cloudflare's edge network
  const isAfrica = continent === "AF";

  return new Response(
    JSON.stringify({
      country,
      continent,
      currency: isAfrica ? "NGN" : "USD",
      symbol: isAfrica ? "₦" : "$",
    }),
    {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    }
  );
};
