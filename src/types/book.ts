export type BookFormat = 'digital' | 'paperback';

export interface FormatOption {
  id: BookFormat;
  title: string;
  tagline: string;
  price: number;
  originalPrice: number;
  priceNgn?: number;
  badge?: string;
  amazonUrl?: string;
  features: string[];
  specs: {
    delivery: string;
    format: string;
    pages: string;
    extras: string;
  };
}

export interface Chapter {
  number: string;
  part: string;
  title: string;
  description: string;
  keyTakeaway: string;
  takeawayCitation: string;
  readTime: string;
  pageRange: string;
  excerptPullLine: string;
  excerptPullCitation: string;
  excerptBody: string;
  excerptBodyCitation: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  organization: string;
  location: string;
  avatarInitials: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  category: 'Orders' | 'Formats' | 'Content' | 'Shipping';
}

export interface PreOrderFormState {
  format: BookFormat;
  quantity: number;
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
  promoCode?: string;
  appliedDiscount: number;
  subscribeNewsletter: boolean;
}

export interface OrderConfirmation {
  orderId: string;
  createdAt: string;
  format: BookFormat;
  formatTitle: string;
  quantity: number;
  totalAmount: number;
  email: string;
  shippingAddress?: string;
  instantBonusUnlocked: boolean;
}
