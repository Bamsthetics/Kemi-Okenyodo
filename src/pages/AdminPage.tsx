import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  KeyRound,
  Lock,
  LogOut,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import {
  AdminTransaction,
  CurrencyCode,
  INITIAL_TRANSACTIONS,
} from '../data/adminData';

const ADMIN_SESSION_KEY = 'kemi_admin_unlocked';
const DEMO_PASSCODE = 'kemi-admin-2026';

export const AdminPage: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [transactions, setTransactions] = useState<AdminTransaction[]>(INITIAL_TRANSACTIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState<'ALL' | CurrencyCode>('ALL');
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setActionFeedback(msg);
    setTimeout(() => {
      setActionFeedback((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === DEMO_PASSCODE) {
      try {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      } catch {}
      setIsAuthenticated(true);
      setAuthError(null);
      setPasswordInput('');
    } else {
      setAuthError('Incorrect access passcode. Use the demo passcode below to sign in.');
    }
  };

  const handleLogout = () => {
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {}
    setIsAuthenticated(false);
    setPasswordInput('');
    setAuthError(null);
  };

  // KPI Metrics computed live
  const metrics = useMemo(() => {
    const ngnTotal = transactions
      .filter((t) => t.currency === 'NGN')
      .reduce((acc, t) => acc + t.amount, 0);
    const usdTotal = transactions
      .filter((t) => t.currency === 'USD')
      .reduce((acc, t) => acc + t.amount, 0);
    const totalCopies = transactions.reduce((acc, t) => acc + t.copies, 0);
    const uniqueEmails = new Set(transactions.map((t) => t.buyerEmail.toLowerCase())).size;

    return { ngnTotal, usdTotal, totalCopies, uniqueEmails };
  }, [transactions]);

  // Filtered Transactions
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesCurrency = currencyFilter === 'ALL' || tx.currency === currencyFilter;
      if (!matchesCurrency) return false;
      if (!q) return true;
      return (
        tx.buyerEmail.toLowerCase().includes(q) ||
        tx.buyerName.toLowerCase().includes(q) ||
        tx.paystackRef.toLowerCase().includes(q) ||
        tx.edition.toLowerCase().includes(q) ||
        tx.currency.toLowerCase().includes(q)
      );
    });
  }, [transactions, searchQuery, currencyFilter]);

  // Unique Buyer Email Directory
  const buyerDirectory = useMemo(() => {
    const map = new Map<
      string,
      {
        email: string;
        name: string;
        orders: number;
        totalCopies: number;
        currencies: Set<CurrencyCode>;
        lastDate: string;
      }
    >();

    for (const tx of transactions) {
      const key = tx.buyerEmail.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.orders += 1;
        existing.totalCopies += tx.copies;
        existing.currencies.add(tx.currency);
        if (tx.date > existing.lastDate) existing.lastDate = tx.date;
      } else {
        map.set(key, {
          email: tx.buyerEmail,
          name: tx.buyerName,
          orders: 1,
          totalCopies: tx.copies,
          currencies: new Set([tx.currency]),
          lastDate: tx.date,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => (a.lastDate < b.lastDate ? 1 : -1));
  }, [transactions]);

  const formatAmount = (amount: number, currency: CurrencyCode) => {
    if (currency === 'NGN') {
      return `₦${amount.toLocaleString('en-NG')}`;
    }
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleCopyRef = (ref: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(ref).catch(() => {});
    }
    setCopiedRef(ref);
    setTimeout(() => setCopiedRef((prev) => (prev === ref ? null : prev)), 1800);
  };

  const handleResetDownloads = (txId: string) => {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? { ...tx, downloadsUsed: 0, status: 'Verified' }
          : tx
      )
    );
    showFeedback('Download counter reset to 0 for selected transaction.');
  };

  const handleExportEmailsCsv = () => {
    const escapeCsv = (val: string | number) => {
      const str = String(val);
      if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = ['Buyer Name', 'Buyer Email', 'Orders', 'Total Copies', 'Currencies', 'Last Purchase Date'];
    const rows = buyerDirectory.map((b) => [
      escapeCsv(b.name),
      escapeCsv(b.email),
      escapeCsv(b.orders),
      escapeCsv(b.totalCopies),
      escapeCsv(Array.from(b.currencies).join(' / ')),
      escapeCsv(b.lastDate),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `kemi-okenyodo-buyer-emails-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showFeedback(`Exported ${buyerDirectory.length} buyer emails to CSV.`);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans">
        <Navbar />

        <main className="flex-1 py-16 sm:py-24 flex items-center justify-center px-4">
          <div className="w-full max-w-md bg-sand border border-ochre/40 rounded-xl p-7 sm:p-9 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-sans font-semibold text-forest">
                <Lock className="w-4 h-4 text-ochre" />
                <span>Restricted Access · Admin Portal</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                Sign In to Dashboard
              </h1>
              <p className="text-sm text-slate-warm leading-relaxed">
                Enter the administrator passcode to review Paystack book orders, NGN/USD revenue, download limits, and captured buyer emails.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="admin-passcode" className="block text-xs font-semibold text-charcoal">
                  Admin Passcode
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-warm absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-passcode"
                    type="password"
                    required
                    autoFocus
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="Enter admin passcode..."
                    className="w-full pl-10 pr-3 py-2.5 text-sm bg-paper border border-ochre/50 rounded-md text-charcoal placeholder:text-slate-warm/65 focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
                  />
                </div>
                {authError && (
                  <p role="alert" className="text-xs text-terracotta font-medium pt-0.5">
                    {authError}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                tone="forest"
                variant="primary"
                size="md"
                className="w-full"
              >
                Unlock Admin Dashboard
              </Button>
            </form>

            <div className="pt-4 border-t border-ochre/25 flex items-center justify-between gap-3 text-xs text-slate-warm">
              <span>
                Demo passcode: <code className="font-mono font-semibold text-charcoal">{DEMO_PASSCODE}</code>
              </span>
              <button
                type="button"
                onClick={() => {
                  setPasswordInput(DEMO_PASSCODE);
                  setAuthError(null);
                }}
                className="font-semibold text-forest hover:text-forest-hover underline underline-offset-4 decoration-ochre/60 cursor-pointer whitespace-nowrap"
              >
                Fill Passcode
              </button>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Top Breadcrumb & Controls Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-ochre/25">
            <div className="space-y-1.5">
              <p className="text-xs font-sans font-semibold text-forest flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-ochre" />
                <span>Admin Portal / Sales &amp; Fulfillment</span>
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                Book Orders &amp; Buyer Directory
              </h1>
              <p className="text-sm text-slate-warm">
                Monitor Paystack orders for <em className="font-serif text-base text-charcoal">Built With Them</em>, track digital download usage, and export buyer emails.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                tone="forest"
                variant="primary"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={handleExportEmailsCsv}
              >
                Export Emails to CSV
              </Button>
              <Button
                tone="forest"
                variant="outline"
                size="sm"
                leftIcon={<LogOut className="w-3.5 h-3.5" />}
                onClick={handleLogout}
              >
                Sign Out
              </Button>
            </div>
          </div>

          {/* Live Feedback Banner */}
          {actionFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="bg-sand border border-forest/30 text-forest rounded-md px-4 py-3 flex items-center justify-between gap-3 text-sm"
            >
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{actionFeedback}</span>
              </div>
              <button
                type="button"
                onClick={() => setActionFeedback(null)}
                aria-label="Dismiss message"
                className="text-slate-warm hover:text-charcoal cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* KPI Summary Cards (4-column grid, tabular numerals) */}
          <section aria-label="Key Performance Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-sand border border-ochre/35 rounded-lg p-6 space-y-2">
              <div className="text-xs font-sans font-semibold text-slate-warm">
                Total Revenue (NGN)
              </div>
              <div className="font-serif text-3xl sm:text-4xl font-semibold text-forest tabular-nums">
                ₦{metrics.ngnTotal.toLocaleString('en-NG')}
              </div>
              <div className="text-xs font-sans text-slate-warm tabular-nums">
                {transactions.filter((t) => t.currency === 'NGN').length} verified Naira transactions
              </div>
            </div>

            <div className="bg-sand border border-ochre/35 rounded-lg p-6 space-y-2">
              <div className="text-xs font-sans font-semibold text-slate-warm">
                Total Revenue (USD)
              </div>
              <div className="font-serif text-3xl sm:text-4xl font-semibold text-forest tabular-nums">
                ${metrics.usdTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-xs font-sans text-slate-warm tabular-nums">
                {transactions.filter((t) => t.currency === 'USD').length} verified international orders
              </div>
            </div>

            <div className="bg-sand border border-ochre/35 rounded-lg p-6 space-y-2">
              <div className="text-xs font-sans font-semibold text-slate-warm">
                Total Digital Copies Sold
              </div>
              <div className="font-serif text-3xl sm:text-4xl font-semibold text-terracotta tabular-nums">
                {metrics.totalCopies}
              </div>
              <div className="text-xs font-sans text-slate-warm">
                Individual &amp; institutional licenses
              </div>
            </div>

            <div className="bg-sand border border-ochre/35 rounded-lg p-6 space-y-2">
              <div className="text-xs font-sans font-semibold text-slate-warm">
                Captured Buyer Emails
              </div>
              <div className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal tabular-nums">
                {metrics.uniqueEmails}
              </div>
              <div className="text-xs font-sans text-slate-warm">
                Ready for CSV export
              </div>
            </div>
          </section>

          {/* Searchable Transactions Table */}
          <section className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                  Transactions Ledger
                </h2>
                <p className="text-xs sm:text-sm text-slate-warm">
                  Search by buyer email, edition, currency, or Paystack reference ID.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Currency Filter */}
                <div className="inline-flex items-center gap-1 p-1 bg-sand border border-ochre/30 rounded-md self-start sm:self-auto">
                  {(['ALL', 'NGN', 'USD'] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setCurrencyFilter(curr)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-xs transition-colors cursor-pointer whitespace-nowrap ${
                        currencyFilter === curr
                          ? 'bg-forest text-paper'
                          : 'text-slate-warm hover:text-forest'
                      }`}
                    >
                      {curr === 'ALL' ? 'All Currencies' : curr}
                    </button>
                  ))}
                </div>

                {/* Search Box */}
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-warm absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search email or PSK ref..."
                    aria-label="Search transactions"
                    className="w-full pl-9 pr-8 py-2 text-sm bg-paper border border-ochre/45 rounded-md text-charcoal placeholder:text-slate-warm/65 focus:outline-none focus:ring-2 focus:ring-forest focus:border-forest"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-warm hover:text-charcoal cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-paper border border-ochre/35 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="bg-sand/85 border-b border-ochre/30 text-xs font-sans font-semibold text-forest">
                      <th className="py-3.5 px-4">Buyer Email</th>
                      <th className="py-3.5 px-4">Edition</th>
                      <th className="py-3.5 px-4 text-right">Amount</th>
                      <th className="py-3.5 px-4">Currency</th>
                      <th className="py-3.5 px-4">Paystack Reference ID</th>
                      <th className="py-3.5 px-4">Download Limit Status</th>
                      <th className="py-3.5 px-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ochre/20 text-sm font-sans">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 px-4 text-center text-slate-warm">
                          No transactions match your current search filter.
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((tx) => {
                        const isAtLimit = tx.downloadsUsed >= tx.downloadLimit;
                        return (
                          <tr
                            key={tx.id}
                            className="hover:bg-sand/45 transition-colors"
                          >
                            <td className="py-3.5 px-4">
                              <div className="font-medium text-charcoal">{tx.buyerEmail}</div>
                              <div className="text-xs text-slate-warm">{tx.buyerName}</div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="text-charcoal">{tx.edition}</div>
                              <div className="text-xs text-slate-warm tabular-nums">
                                {tx.copies} {tx.copies === 1 ? 'copy' : 'copies'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono font-semibold text-charcoal tabular-nums">
                              {formatAmount(tx.amount, tx.currency)}
                            </td>
                            <td className="py-3.5 px-4 font-mono text-xs font-semibold text-forest">
                              {tx.currency}
                            </td>
                            <td className="py-3.5 px-4">
                              <button
                                type="button"
                                onClick={() => handleCopyRef(tx.paystackRef)}
                                className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-warm hover:text-forest transition-colors cursor-pointer"
                                title="Copy Paystack reference"
                              >
                                <span>{tx.paystackRef}</span>
                                {copiedRef === tx.paystackRef ? (
                                  <Check className="w-3.5 h-3.5 text-forest" />
                                ) : (
                                  <Copy className="w-3 h-3 text-ochre" />
                                )}
                              </button>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`font-mono text-xs font-semibold tabular-nums ${
                                    isAtLimit ? 'text-terracotta' : 'text-forest'
                                  }`}
                                >
                                  {tx.downloadsUsed} / {tx.downloadLimit} used
                                  {isAtLimit ? ' · Limit Reached' : ''}
                                </span>
                                {tx.downloadsUsed > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => handleResetDownloads(tx.id)}
                                    title="Reset download count to 0"
                                    className="inline-flex items-center gap-1 text-[11px] font-sans font-semibold text-slate-warm hover:text-forest underline underline-offset-2 cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" />
                                    <span>Reset</span>
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-xs text-slate-warm tabular-nums whitespace-nowrap">
                              {tx.date}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Buyer Email List Section */}
          <section className="pt-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                  Captured Buyer Email List
                </h2>
                <p className="text-xs sm:text-sm text-slate-warm">
                  {buyerDirectory.length} verified buyers from completed Paystack transactions.
                </p>
              </div>

              <Button
                tone="forest"
                variant="primary"
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={handleExportEmailsCsv}
              >
                Export Emails to CSV
              </Button>
            </div>

            <div className="bg-sand/55 border border-ochre/35 rounded-lg p-5 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {buyerDirectory.map((buyer) => (
                  <div
                    key={buyer.email}
                    className="bg-paper border border-ochre/30 rounded-md px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-charcoal truncate">
                        {buyer.email}
                      </div>
                      <div className="text-xs text-slate-warm flex items-center gap-1.5 tabular-nums">
                        <span className="truncate">{buyer.name}</span>
                        <span aria-hidden="true" className="text-ochre">·</span>
                        <span>{buyer.totalCopies} {buyer.totalCopies === 1 ? 'copy' : 'copies'}</span>
                        <span aria-hidden="true" className="text-ochre">·</span>
                        <span>{buyer.lastDate}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(buyer.email).catch(() => {});
                        }
                        showFeedback(`Copied ${buyer.email}`);
                      }}
                      aria-label={`Copy ${buyer.email}`}
                      className="p-1.5 text-slate-warm hover:text-forest transition-colors shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};
