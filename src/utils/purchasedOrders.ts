export const PURCHASED_ORDERS_STORAGE_KEY = 'kemi_purchased_orders';
export const PURCHASED_ORDERS_UPDATE_EVENT = 'kemi-purchased-orders-updated';

export interface PurchasedOrderRecord {
  reference: string;
  item_slug: string;
  item_title: string;
  download_url: string;
  buyer_email: string;
}

export function isSafeDownloadUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('/api/download?') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}

function normalizeSlug(slug: string | null | undefined): string {
  return String(slug || '')
    .trim()
    .toLowerCase();
}

export function getPurchasedOrders(): PurchasedOrderRecord[] {
  try {
    const raw = localStorage.getItem(PURCHASED_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is PurchasedOrderRecord =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof item.reference === 'string' &&
        item.reference.trim().length > 0 &&
        typeof item.item_slug === 'string' &&
        typeof item.item_title === 'string' &&
        typeof item.download_url === 'string' &&
        isSafeDownloadUrl(item.download_url) &&
        typeof item.buyer_email === 'string'
    );
  } catch {
    return [];
  }
}

export function getPurchasedOrderForSlug(slug: string): PurchasedOrderRecord | null {
  const target = normalizeSlug(slug);
  if (!target) return null;
  const orders = getPurchasedOrders();
  return (
    orders.find((order) => {
      const orderSlug = normalizeSlug(order.item_slug);
      if (orderSlug === target) return true;
      if (
        (target === 'built-with-them' || target === 'builtwiththem') &&
        (orderSlug === 'built-with-them' ||
          orderSlug === 'builtwiththem' ||
          orderSlug.startsWith('built-with-them'))
      ) {
        return true;
      }
      return false;
    }) || null
  );
}

export function savePurchasedOrder(order: PurchasedOrderRecord): void {
  if (!order.reference?.trim() || !isSafeDownloadUrl(order.download_url)) {
    return;
  }

  try {
    const existing = getPurchasedOrders();
    const cleaned: PurchasedOrderRecord = {
      reference: order.reference.trim(),
      item_slug: normalizeSlug(order.item_slug) || 'built-with-them',
      item_title: order.item_title.trim() || 'Built With Them',
      download_url: order.download_url.trim(),
      buyer_email: order.buyer_email.trim().toLowerCase(),
    };

    const next = [
      cleaned,
      ...existing.filter((item) => item.reference !== cleaned.reference),
    ].slice(0, 25);

    localStorage.setItem(PURCHASED_ORDERS_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(PURCHASED_ORDERS_UPDATE_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}
