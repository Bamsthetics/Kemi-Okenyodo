import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import {
  CONSULTATION_ENGAGEMENT_TYPES,
  ConsultationEngagementType,
  ConsultationRecord,
  PRACTICE_AREAS,
  getStoredConsultations,
  normalizeConsultationRow,
  saveStoredConsultations,
} from '../data/consultationsData';
import { isJsonResponse } from '../utils/apiClient';
import { HeroItem, HeroStagger, Reveal } from '../components/MotionPrimitives';

interface ConsultationFormState {
  full_name: string;
  organization: string;
  work_email: string;
  engagement_type: ConsultationEngagementType;
  timeline_region: string;
  mandate_overview: string;
}

const INITIAL_FORM_STATE: ConsultationFormState = {
  full_name: '',
  organization: '',
  work_email: '',
  engagement_type: CONSULTATION_ENGAGEMENT_TYPES[0],
  timeline_region: '',
  mandate_overview: '',
};

export const ConsultPage: React.FC = () => {
  const [form, setForm] = useState<ConsultationFormState>(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<ConsultationRecord | null>(null);
  const [receiptSent, setReceiptSent] = useState(false);
  const [savedInPreview, setSavedInPreview] = useState(false);

  const handleSelectPracticeArea = (title: ConsultationEngagementType) => {
    setForm((prev) => ({ ...prev, engagement_type: title }));
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const payload = {
      full_name: form.full_name.trim(),
      organization: form.organization.trim(),
      work_email: form.work_email.trim().toLowerCase(),
      engagement_type: form.engagement_type,
      timeline_region: form.timeline_region.trim(),
      mandate_overview: form.mandate_overview.trim(),
    };

    if (!payload.full_name || payload.full_name.length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!payload.organization || payload.organization.length < 2) {
      setErrorMessage('Please enter your organization or institution.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.work_email)) {
      setErrorMessage('Please enter a valid work email address.');
      return;
    }
    if (!payload.timeline_region || payload.timeline_region.length < 2) {
      setErrorMessage('Please specify a proposed timeline and region.');
      return;
    }
    if (!payload.mandate_overview || payload.mandate_overview.length < 15) {
      setErrorMessage(
        'Please share a brief overview of the mandate or speaking brief (at least 15 characters).'
      );
      return;
    }

    const persistPreviewFallback = () => {
      const localRecord: ConsultationRecord = {
        id: Date.now(),
        ...payload,
        status: 'New',
        created_at: new Date().toISOString(),
      };
      const existing = getStoredConsultations();
      saveStoredConsultations([localRecord, ...existing]);
      setSubmittedRecord(localRecord);
      setReceiptSent(false);
      setSavedInPreview(true);
    };

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const isJson = await isJsonResponse(res);
      if (res.status === 404 || !isJson) {
        persistPreviewFallback();
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        consultation?: Record<string, unknown>;
        receipt_sent?: boolean;
      };

      if (!res.ok || !data.ok) {
        setErrorMessage(
          data.error || 'Unable to submit your consultation inquiry right now. Please try again.'
        );
        return;
      }

      const record = data.consultation
        ? normalizeConsultationRow(data.consultation)
        : {
            id: Date.now(),
            ...payload,
            status: 'New' as const,
            created_at: new Date().toISOString(),
          };

      setSubmittedRecord(record);
      setReceiptSent(Boolean(data.receipt_sent));
      setSavedInPreview(false);
    } catch {
      persistPreviewFallback();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setReceiptSent(false);
    setSavedInPreview(false);
    setErrorMessage(null);
    setForm(INITIAL_FORM_STATE);
  };

  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans overflow-x-clip">
      <Navbar />

      <main className="flex-1 overflow-x-clip">
        {/* Warm Editorial Masthead */}
        <section className="bg-[#F9F6EF] border-b border-ochre/25 pt-5 pb-10 sm:pt-8 sm:pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <HeroStagger className="max-w-3xl space-y-4">
              <HeroItem>
                <p className="text-[11px] sm:text-xs font-sans font-semibold uppercase tracking-[0.16em] text-terracotta">
                  Executive Advisory &amp; Speaking Desk
                </p>
              </HeroItem>
              <HeroItem>
                <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-forest leading-[1.08] tracking-tight text-balance">
                  Consult with 'Kemi Okenyodo
                </h1>
              </HeroItem>
              <HeroItem>
                <p className="font-sans text-sm sm:text-base lg:text-lg text-slate-warm leading-relaxed">
                  Engage Oluwakemi (&apos;Kemi) Okenyodo for strategic security and justice sector reform, Women, Peace &amp; Security (WPS) frameworks, election security risk assessments, and executive keynotes across Nigeria, West Africa, and international policy forums.
                </p>
              </HeroItem>
            </HeroStagger>
          </div>
        </section>

        {/* Practice Areas + Structured Intake Form */}
        <section className="py-10 sm:py-16 bg-paper">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
              {/* Left Rail: Core Practice Areas & Direct Advisory Desk */}
              <Reveal className="lg:col-span-5 space-y-8">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-xs font-sans font-semibold uppercase tracking-[0.14em] text-forest">
                      Core Practice Areas
                    </p>
                    <p className="text-xs sm:text-sm text-slate-warm">
                      Select an engagement focus below to pre-fill your mandate brief.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {PRACTICE_AREAS.map((area) => {
                      const isSelected = form.engagement_type === area.title;
                      return (
                        <button
                          key={area.title}
                          type="button"
                          onClick={() => handleSelectPracticeArea(area.title)}
                          className={`w-full text-left p-4 sm:p-5 rounded-lg border transition-[background-color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 cursor-pointer ${
                            isSelected
                              ? 'bg-sand border-forest/55 shadow-[0_8px_20px_-14px_rgba(26,58,42,0.22)]'
                              : 'bg-paper border-ochre/30 hover:bg-sand/50 hover:border-ochre/65'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="font-serif text-sm font-semibold text-terracotta tabular-nums">
                              {area.index}
                            </span>
                            {isSelected && (
                              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                                Selected
                              </span>
                            )}
                          </div>
                          <h2 className="mt-1.5 font-serif text-lg sm:text-xl font-semibold text-forest leading-snug">
                            {area.title}
                          </h2>
                          <p className="mt-2 text-xs sm:text-sm text-slate-warm leading-relaxed">
                            {area.summary}
                          </p>
                          <p className="mt-3 pt-2.5 border-t border-ochre/20 text-[11px] font-medium text-forest/80">
                            {area.typicalScope}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Direct Advisory Desk Contact */}
                <div className="bg-sand/55 border border-ochre/30 rounded-lg p-6 space-y-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
                    Direct Office &amp; Diplomatic Desk
                  </p>
                  <div className="space-y-2.5 text-sm text-charcoal">
                    <a
                      href="mailto:contact@kemiokenyodo.com"
                      className="flex items-center gap-2.5 text-forest hover:text-terracotta transition-colors font-medium"
                    >
                      <Mail className="w-4 h-4 text-ochre shrink-0" />
                      <span>contact@kemiokenyodo.com</span>
                    </a>
                    <a
                      href="tel:+2348091257245"
                      className="flex items-center gap-2.5 text-forest hover:text-terracotta transition-colors font-medium tabular-nums"
                    >
                      <Phone className="w-4 h-4 text-ochre shrink-0" />
                      <span>+234 809 125 7245</span>
                    </a>
                    <div className="flex items-center gap-2.5 text-slate-warm">
                      <MapPin className="w-4 h-4 text-ochre shrink-0" />
                      <span>Abuja, Nigeria · Regional &amp; Global Advisory</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-warm leading-relaxed pt-2 border-t border-ochre/20">
                    Institutional, diplomatic, and speaking briefs are reviewed directly by the advisory office with an expected response window of 2–3 business days.
                  </p>
                </div>
              </Reveal>

              {/* Right Column: Executive Consultation Brief Form */}
              <Reveal delay={0.08} className="lg:col-span-7">
                {submittedRecord ? (
                  <div className="bg-sand/65 border border-ochre/40 rounded-xl p-7 sm:p-10 space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-lg bg-forest text-paper flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6 text-ochre" />
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
                          Inquiry Logged
                        </p>
                        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-tight">
                          Thank you, {submittedRecord.full_name}
                        </h2>
                        <p className="text-sm text-slate-warm leading-relaxed">
                          Your executive consultation request for{' '}
                          <span className="font-semibold text-forest">
                            {submittedRecord.organization}
                          </span>{' '}
                          has been received by 'Kemi Okenyodo&apos;s advisory desk.
                          {receiptSent
                            ? ` A confirmation receipt has been sent to ${submittedRecord.work_email}.`
                            : savedInPreview
                            ? ' Saved in local preview storage for immediate review in the Admin Consultations tab.'
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div className="bg-paper border border-ochre/25 rounded-lg p-5 space-y-3 text-sm">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-warm">
                            Engagement Category
                          </p>
                          <p className="mt-1 font-medium text-forest">
                            {submittedRecord.engagement_type}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-warm">
                            Proposed Timeline / Region
                          </p>
                          <p className="mt-1 font-medium text-forest">
                            {submittedRecord.timeline_region}
                          </p>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-ochre/20">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-warm">
                          Mandate Overview
                        </p>
                        <p className="mt-1 text-slate-warm leading-relaxed whitespace-pre-line">
                          {submittedRecord.mandate_overview}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <Button
                        type="button"
                        tone="forest"
                        variant="primary"
                        size="md"
                        onClick={handleReset}
                      >
                        Submit Another Inquiry
                      </Button>
                      <Button
                        tone="forest"
                        variant="outline"
                        size="md"
                        to="/resources"
                        rightIcon={<ArrowRight className="w-4 h-4" />}
                      >
                        Explore Publications Library
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-sand/65 border border-ochre/35 rounded-xl p-6 sm:p-8 lg:p-9 space-y-6">
                    <div className="space-y-1.5 border-b border-ochre/25 pb-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta">
                        Executive Consultation Brief
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-tight">
                        Submit an Engagement Inquiry
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-warm leading-relaxed">
                        Provide key details of your institutional mandate, speaking invitation, or advisory timeline.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="consult-full-name"
                            className="block text-xs font-semibold uppercase tracking-[0.1em] text-forest mb-1.5"
                          >
                            Full Name <span className="text-terracotta">*</span>
                          </label>
                          <input
                            id="consult-full-name"
                            type="text"
                            required
                            maxLength={140}
                            value={form.full_name}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, full_name: e.target.value }))
                            }
                            placeholder="Dr. Amina Bello"
                            className="w-full px-3.5 py-2.5 bg-paper border border-forest/20 rounded-md text-sm text-charcoal placeholder:text-slate-warm/55 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="consult-organization"
                            className="block text-xs font-semibold uppercase tracking-[0.1em] text-forest mb-1.5"
                          >
                            Organization / Institution <span className="text-terracotta">*</span>
                          </label>
                          <input
                            id="consult-organization"
                            type="text"
                            required
                            maxLength={180}
                            value={form.organization}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, organization: e.target.value }))
                            }
                            placeholder="UNDP / British High Commission / Ministry"
                            className="w-full px-3.5 py-2.5 bg-paper border border-forest/20 rounded-md text-sm text-charcoal placeholder:text-slate-warm/55 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="consult-work-email"
                            className="block text-xs font-semibold uppercase tracking-[0.1em] text-forest mb-1.5"
                          >
                            Work Email <span className="text-terracotta">*</span>
                          </label>
                          <input
                            id="consult-work-email"
                            type="email"
                            required
                            maxLength={180}
                            value={form.work_email}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, work_email: e.target.value }))
                            }
                            placeholder="name@organization.org"
                            className="w-full px-3.5 py-2.5 bg-paper border border-forest/20 rounded-md text-sm text-charcoal placeholder:text-slate-warm/55 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="consult-timeline"
                            className="block text-xs font-semibold uppercase tracking-[0.1em] text-forest mb-1.5"
                          >
                            Proposed Timeline / Region <span className="text-terracotta">*</span>
                          </label>
                          <input
                            id="consult-timeline"
                            type="text"
                            required
                            maxLength={180}
                            value={form.timeline_region}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, timeline_region: e.target.value }))
                            }
                            placeholder="e.g. Q3 2026 · Abuja / West Africa / Virtual"
                            className="w-full px-3.5 py-2.5 bg-paper border border-forest/20 rounded-md text-sm text-charcoal placeholder:text-slate-warm/55 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="consult-engagement-type"
                          className="block text-xs font-semibold uppercase tracking-[0.1em] text-forest mb-1.5"
                        >
                          Engagement Type <span className="text-terracotta">*</span>
                        </label>
                        <select
                          id="consult-engagement-type"
                          value={form.engagement_type}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              engagement_type: e.target.value as ConsultationEngagementType,
                            }))
                          }
                          className="w-full px-3.5 py-2.5 bg-paper border border-forest/20 rounded-md text-sm text-charcoal focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30"
                        >
                          {CONSULTATION_ENGAGEMENT_TYPES.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="consult-mandate"
                          className="block text-xs font-semibold uppercase tracking-[0.1em] text-forest mb-1.5"
                        >
                          Brief Mandate Overview <span className="text-terracotta">*</span>
                        </label>
                        <textarea
                          id="consult-mandate"
                          required
                          rows={5}
                          maxLength={4000}
                          value={form.mandate_overview}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, mandate_overview: e.target.value }))
                          }
                          placeholder="Outline the scope of work, objectives, key institutional stakeholders, or speaking theme..."
                          className="w-full px-3.5 py-2.5 bg-paper border border-forest/20 rounded-md text-sm text-charcoal placeholder:text-slate-warm/55 focus:outline-none focus:border-forest focus:ring-1 focus:ring-forest/30 resize-y"
                        />
                      </div>

                      {errorMessage && (
                        <div
                          role="alert"
                          className="px-4 py-3 rounded-md bg-terracotta/10 border border-terracotta/30 text-xs sm:text-sm font-medium text-terracotta"
                        >
                          {errorMessage}
                        </div>
                      )}

                      <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <p className="text-xs text-slate-warm">
                          A copy of your brief is confirmed automatically by email.
                        </p>
                        <Button
                          type="submit"
                          tone="forest"
                          variant="primary"
                          size="lg"
                          disabled={isSubmitting}
                          className="w-full sm:w-auto"
                          leftIcon={
                            isSubmitting ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Send className="w-4 h-4" />
                            )
                          }
                        >
                          {isSubmitting ? 'Submitting Brief…' : 'Submit Consultation Request'}
                        </Button>
                      </div>
                    </form>

                    <div className="pt-4 border-t border-ochre/20 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-warm">
                      <span>Looking for published research or policy briefs?</span>
                      <Link
                        to="/resources"
                        className="font-semibold text-forest hover:text-terracotta transition-colors"
                      >
                        Browse Library →
                      </Link>
                    </div>
                  </div>
                )}
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
