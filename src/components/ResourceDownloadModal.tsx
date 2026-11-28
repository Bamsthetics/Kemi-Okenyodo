import React, { useEffect, useRef, useState } from 'react';
import { Download, FileText, Mail, X } from 'lucide-react';
import { Publication, getPublicationSlug } from '../data/publicationsData';
import { downloadPublicationPdf } from '../utils/pdfGenerator';

export const READER_EMAIL_STORAGE_KEY = 'kemi_reader_email';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getSavedReaderEmail(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(READER_EMAIL_STORAGE_KEY)?.trim();
    if (stored && EMAIL_PATTERN.test(stored)) {
      return stored;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveReaderEmail(email: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(READER_EMAIL_STORAGE_KEY, email.trim().toLowerCase());
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export async function recordResourceDownload(
  email: string,
  pub: Publication
): Promise<void> {
  try {
    await fetch('/api/resource-download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        slug: getPublicationSlug(pub),
      }),
    });
  } catch {
    // Do not block the reader's PDF download if offline or running locally without Pages Functions
  }
}

export function triggerPublicationDownload(pub: Publication): void {
  if (pub.pdfUrl) {
    const link = document.createElement('a');
    link.href = pub.pdfUrl;
    link.download = pub.pdfFileName || `${getPublicationSlug(pub)}.pdf`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } else {
    downloadPublicationPdf(pub);
  }
}

interface ResourceDownloadModalProps {
  publication: Publication | null;
  onClose: () => void;
  onUnlockedDownload: (pub: Publication, email: string) => void;
}

export const ResourceDownloadModal: React.FC<ResourceDownloadModalProps> = ({
  publication,
  onClose,
  onUnlockedDownload,
}) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!publication) return;
    setError(null);
    setSubmitting(false);

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [publication, onClose]);

  if (!publication) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();

    if (!EMAIL_PATTERN.test(cleaned)) {
      setError('Please enter a valid email address to download this PDF.');
      return;
    }

    setError(null);
    setSubmitting(true);

    saveReaderEmail(cleaned);
    await recordResourceDownload(cleaned, publication);

    setSubmitting(false);
    onUnlockedDownload(publication, cleaned);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-download-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17332A]/60 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#F7F4EE] border border-ochre/45 rounded-xl shadow-[0_24px_60px_-16px_rgba(23,51,42,0.45)] overflow-hidden">
        {/* Header Band */}
        <div className="bg-[#EFECE6] border-b border-ochre/30 px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-[#B55D35]">
              Free Library Access
            </p>
            <h2
              id="resource-download-modal-title"
              className="font-serif text-2xl font-semibold text-[#17332A] leading-snug"
            >
              Access Research Archive
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close download modal"
            className="p-1.5 rounded-md text-slate-warm hover:text-[#17332A] hover:bg-[#F7F4EE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#EFECE6]/75 border border-ochre/25">
            <FileText className="w-4 h-4 text-[#B55D35] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-serif text-sm font-semibold text-[#17332A] leading-snug line-clamp-2">
                {publication.title}
              </p>
              <p className="text-[11px] font-sans text-slate-warm mt-0.5">
                {publication.formatLabel} · {publication.year}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="reader-download-email"
              className="block text-xs font-sans font-semibold uppercase tracking-[0.1em] text-[#17332A]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-warm absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                id="reader-download-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="you@organization.org"
                autoComplete="email"
                className="w-full pl-10 pr-4 py-3 bg-paper border border-ochre/45 rounded-md text-sm font-sans text-charcoal placeholder:text-slate-warm/65 focus:outline-none focus:ring-2 focus:ring-[#17332A] focus:border-[#17332A]"
              />
            </div>
            {error && <p className="text-xs font-medium text-[#B55D35]">{error}</p>}
            <p className="text-xs font-sans text-slate-warm leading-relaxed">
              Enter your email once to download this publication and unlock instant access to all research briefs.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md text-sm font-sans font-semibold bg-[#17332A] hover:bg-forest-hover text-[#F7F4EE] transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{submitting ? 'Preparing PDF...' : 'Unlock & Download PDF'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
