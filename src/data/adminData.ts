import { CurrencyCode } from '../config/pricing';

export type { CurrencyCode };

export type BookExperienceType = 'Digital Experience' | 'Paperback Experience';

export type TransactionStatus =
  | 'Paid'
  | 'Pending'
  | 'Failed'
  | 'Limit Reached'
  | 'Verified';

export interface AdminTransaction {
  id: string;
  itemTitle: string;
  channel?: 'paystack' | 'amazon_kdp' | 'external' | string;
  buyerName: string;
  buyerEmail: string;
  experience: BookExperienceType;
  copies: number;
  amount: number;
  currency: CurrencyCode;
  paystackRef: string;
  downloadsUsed: number;
  downloadLimit: number;
  shippingAddress?: string;
  date: string;
  status: TransactionStatus;
}

export function isCompletedTransaction(
  tx: Pick<AdminTransaction, 'status'>
): boolean {
  return (
    tx.status === 'Paid' ||
    tx.status === 'Verified' ||
    tx.status === 'Limit Reached'
  );
}

export const INITIAL_TRANSACTIONS: AdminTransaction[] = [
  {
    id: 'tx-01',
    itemTitle: 'Built With Them',
    channel: 'paystack',
    buyerName: 'Amina Bello',
    buyerEmail: 'a.bello@igss-abuja.org',
    experience: 'Digital Experience',
    copies: 1,
    amount: 10000,
    currency: 'NGN',
    paystackRef: 'PSK_BWT_92481041',
    downloadsUsed: 2,
    downloadLimit: 5,
    date: '2026-11-25',
    status: 'Verified',
  },
  {
    id: 'tx-02',
    itemTitle: 'Built With Them',
    channel: 'amazon_kdp',
    buyerName: 'Marcus Vance',
    buyerEmail: 'mvance@opensociety-law.org',
    experience: 'Paperback Experience',
    copies: 2,
    amount: 49.98,
    currency: 'USD',
    paystackRef: 'AMZ_KDP_92480912',
    downloadsUsed: 0,
    downloadLimit: 0,
    shippingAddress: '14 Rue de Lausanne, 1201 Geneva, Switzerland',
    date: '2026-11-25',
    status: 'Verified',
  },
  {
    id: 'tx-03',
    itemTitle: 'Built With Them',
    channel: 'paystack',
    buyerName: 'Funke Adeyemi',
    buyerEmail: 'funke.adeyemi@justicefirst.ng',
    experience: 'Digital Experience',
    copies: 1,
    amount: 10000,
    currency: 'NGN',
    paystackRef: 'PSK_BWT_92478834',
    downloadsUsed: 5,
    downloadLimit: 5,
    date: '2026-11-24',
    status: 'Limit Reached',
  },
  {
    id: 'tx-04',
    itemTitle: 'Built With Them',
    channel: 'paystack',
    buyerName: 'Chidi Okonkwo',
    buyerEmail: 'chidi.okonkwo@lagosbar.org',
    experience: 'Digital Experience',
    copies: 1,
    amount: 10000,
    currency: 'NGN',
    paystackRef: 'PSK_BWT_92476219',
    downloadsUsed: 1,
    downloadLimit: 5,
    date: '2026-11-24',
    status: 'Verified',
  },
  {
    id: 'tx-05',
    itemTitle: 'Built With Them',
    channel: 'paystack',
    buyerName: 'Dr. Helena Lindqvist',
    buyerEmail: 'h.lindqvist@nordicafrica.se',
    experience: 'Digital Experience',
    copies: 1,
    amount: 14.99,
    currency: 'USD',
    paystackRef: 'PSK_BWT_92474105',
    downloadsUsed: 2,
    downloadLimit: 5,
    date: '2026-11-23',
    status: 'Verified',
  },
  {
    id: 'tx-06',
    itemTitle: 'Built With Them',
    channel: 'paystack',
    buyerName: 'Ibrahim Musa',
    buyerEmail: 'imusa@kanocivicforum.ng',
    experience: 'Digital Experience',
    copies: 10,
    amount: 100000,
    currency: 'NGN',
    paystackRef: 'PSK_BWT_92471092',
    downloadsUsed: 4,
    downloadLimit: 5,
    date: '2026-11-22',
    status: 'Verified',
  },
  {
    id: 'tx-07',
    itemTitle: 'Built With Them',
    channel: 'amazon_kdp',
    buyerName: 'Ngozi Nwosu',
    buyerEmail: 'n.nwosu@womengovernance.org',
    experience: 'Paperback Experience',
    copies: 1,
    amount: 24.99,
    currency: 'USD',
    paystackRef: 'AMZ_KDP_92468854',
    downloadsUsed: 0,
    downloadLimit: 0,
    shippingAddress: '2847 Connecticut Ave NW, Washington, DC 20008, USA',
    date: '2026-11-21',
    status: 'Verified',
  },
  {
    id: 'tx-08',
    itemTitle: 'Built With Them',
    channel: 'amazon_kdp',
    buyerName: 'Tunde Bakare-Lawal',
    buyerEmail: 'tbakare@abujapolicy.ng',
    experience: 'Paperback Experience',
    copies: 2,
    amount: 40000,
    currency: 'NGN',
    paystackRef: 'AMZ_KDP_92465301',
    downloadsUsed: 0,
    downloadLimit: 0,
    shippingAddress: '18 Aminu Kano Crescent, Wuse II, Abuja, Nigeria',
    date: '2026-11-20',
    status: 'Verified',
  },
  {
    id: 'tx-09',
    itemTitle: 'Built With Them',
    channel: 'paystack',
    buyerName: 'Sarah Mensah',
    buyerEmail: 'smensah@accraruleoflaw.gh',
    experience: 'Digital Experience',
    copies: 1,
    amount: 10000,
    currency: 'NGN',
    paystackRef: 'PSK_BWT_92462189',
    downloadsUsed: 5,
    downloadLimit: 5,
    date: '2026-11-19',
    status: 'Limit Reached',
  },
  {
    id: 'tx-10',
    itemTitle: 'Built With Them',
    channel: 'paystack',
    buyerName: 'Zainab Abdullahi',
    buyerEmail: 'z.abdullahi@bornopeace.org',
    experience: 'Digital Experience',
    copies: 4,
    amount: 40000,
    currency: 'NGN',
    paystackRef: 'PSK_BWT_92459044',
    downloadsUsed: 3,
    downloadLimit: 5,
    date: '2026-11-18',
    status: 'Verified',
  },
  {
    id: 'tx-11',
    itemTitle: 'Built With Them',
    channel: 'paystack',
    buyerName: 'Prof. David Okafor',
    buyerEmail: 'd.okafor@unilag-law.edu.ng',
    experience: 'Digital Experience',
    copies: 15,
    amount: 150000,
    currency: 'NGN',
    paystackRef: 'PSK_BWT_92455712',
    downloadsUsed: 3,
    downloadLimit: 5,
    date: '2026-11-16',
    status: 'Verified',
  },
  {
    id: 'tx-12',
    itemTitle: 'Built With Them',
    channel: 'amazon_kdp',
    buyerName: 'Claire Beaumont',
    buyerEmail: 'c.beaumont@chatham-fellows.uk',
    experience: 'Paperback Experience',
    copies: 1,
    amount: 24.99,
    currency: 'USD',
    paystackRef: 'AMZ_KDP_92451980',
    downloadsUsed: 0,
    downloadLimit: 0,
    shippingAddress: '10 St James’s Square, London SW1Y 4LE, United Kingdom',
    date: '2026-11-15',
    status: 'Verified',
  },
];
