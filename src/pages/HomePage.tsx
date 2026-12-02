import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  GraduationCap,
  Landmark,
  Library,
  Mail,
  Scale,
  Shield,
  Users,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { InstitutionalMarquee } from '../components/InstitutionalMarquee';
import { MediaPressShowcase } from '../components/MediaPressShowcase';
import { Button } from '../components/ui/Button';
import {
  AnimatedCounter,
  EDITORIAL_EASE,
  HeroItem,
  HeroStagger,
  ParallaxFloat,
  Reveal,
  StaggerGroup,
  StaggerItem,
  WordWriteBlock,
  type WordWriteParagraph,
} from '../components/MotionPrimitives';
import { BOOK_ASSETS } from '../data/bookContent';
import {
  BIOGRAPHY_STATS,
  BOARD_LEADERSHIP,
  CAREER_SPAN_YEARS,
  EDUCATION_CREDENTIALS,
  SENIOR_ADVISORY_TIMELINE,
} from '../data/biographyData';

const BIOGRAPHY_QUOTE_PARAGRAPHS: WordWriteParagraph[] = [
  {
    id: 'bio-quote',
    className: 'font-serif italic text-lg sm:text-xl text-charcoal leading-snug',
    segments: [
      {
        text: '“Institutions endure when citizens are not treated as passive recipients of order, but as co-architects of justice.”',
      },
    ],
  },
];

const BIOGRAPHY_BODY_PARAGRAPHS: WordWriteParagraph[] = [
  {
    id: 'bio-p1',
    segments: [
      {
        text: 'Oluwakemi (’Kemi) Okenyodo',
        strong: true,
        className: 'font-semibold text-charcoal',
      },
      {
        text: ' is one of West Africa’s foremost voices in rule of law, police accountability, criminal justice reform, and democratic security governance. Trained as a lawyer and criminal justice scholar, she brings ',
      },
      {
        text: `${CAREER_SPAN_YEARS} years`,
        strong: true,
        className: 'font-semibold text-forest',
      },
      {
        text: ' of experience working at the intersection of state institutions, legislative coalitions, human rights bodies, and frontline communities across Nigeria and West Africa.',
      },
    ],
  },
  {
    id: 'bio-p2',
    segments: [
      {
        text: 'As Founder and Executive Director of ',
      },
      {
        text: 'Partners West Africa Nigeria (PWAN)',
        strong: true,
        className: 'font-semibold text-forest',
      },
      {
        text: '—the Rule of Law and Empowerment Initiative—she directs multi-state programs strengthening judicial integrity, electoral security monitoring, citizen oversight of security agencies, and women’s leadership across Nigeria and the West African sub-region.',
      },
    ],
  },
  {
    id: 'bio-p3',
    segments: [
      {
        text: 'Her senior advisory portfolio includes serving as Senior Gender Advisor for the ',
      },
      {
        text: 'UNDP Police Reform Program (2023–Present)',
        strong: true,
        className: 'font-semibold text-charcoal',
      },
      {
        text: ', Conflict Assessor for the ',
      },
      {
        text: 'PREVENT Program (2022–Present)',
        strong: true,
        className: 'font-semibold text-charcoal',
      },
      {
        text: ', National Consultant for ',
      },
      {
        text: 'HiiL / Dutch Ministry of Foreign Affairs (2024)',
        strong: true,
        className: 'font-semibold text-charcoal',
      },
      {
        text: ', and Expert Researcher for the ',
      },
      {
        text: 'British High Commission WPS Help Desk (2024)',
        strong: true,
        className: 'font-semibold text-charcoal',
      },
      {
        text: ', alongside executive leadership at the UK/CSSF Nigeria Policing Programme and the CLEEN Foundation.',
      },
    ],
  },
];

const FOCUS_AREAS = [
  {
    index: '01',
    title: 'Rule of Law & Judicial Accountability',
    description:
      'Advancing citizen court monitoring, effective domestication of the Administration of Criminal Justice Act (ACJA), and transparent institutional checks that make justice accessible to everyday citizens.',
    icon: Scale,
  },
  {
    index: '02',
    title: 'Citizen Security & Police Reform',
    description:
      'Building democratic policing accountability, strengthening civilian oversight commissions, and establishing statutory guardrails for community and non-state security provisioning.',
    icon: Shield,
  },
  {
    index: '03',
    title: "Women's Leadership & Gender-Based Violence Prevention",
    description:
      'Elevating women’s representation within justice and security institutions, combating violence against women in elections, and designing survivor-centered protection frameworks.',
    icon: Users,
  },
];

const SOCIAL_LINKS = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/kemiokenyodo/',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/kemi.okenyodo',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/kemiokenyodo/',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
];

export const HomePage: React.FC = () => {
  const [showFullBioCv, setShowFullBioCv] = useState(false);

  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans overflow-x-clip">
      <Navbar />

      <main className="flex-1 overflow-x-clip">
        {/* Warm Sand Editorial Hero */}
        <section className="relative bg-[#F9F6EF] text-charcoal overflow-hidden border-b border-ochre/25">
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-6 lg:pt-8 pb-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center lg:items-end">
              {/* Left Block: Vertical Social Rail + Editorial Hero Content */}
              <div className="lg:col-span-7 flex items-start gap-3 sm:gap-6 lg:gap-8 pb-2 sm:pb-4 lg:pb-16">
                {/* Vertical Social Rail */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.15, ease: EDITORIAL_EASE }}
                  className="shrink-0 flex flex-col items-center gap-2 sm:gap-3 pt-1 sm:pt-2"
                >
                  <span className="w-px h-5 sm:h-10 bg-ochre/50" aria-hidden="true" />
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow Kemi Okenyodo on ${social.name}`}
                      title={social.name}
                      className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-forest/25 bg-paper text-forest hover:bg-forest hover:border-forest hover:text-paper flex items-center justify-center transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_6px_14px_-4px_rgba(26,58,42,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                    >
                      {social.icon}
                    </a>
                  ))}
                  <span className="w-px h-5 sm:h-10 bg-ochre/50" aria-hidden="true" />
                </motion.div>

                {/* Editorial Content + CTA Buttons + Animated Stats */}
                <HeroStagger className="flex-1 min-w-0 space-y-4 sm:space-y-6">
                  <HeroItem>
                    <p className="text-[10px] sm:text-xs font-sans font-semibold text-forest uppercase tracking-[0.12em] sm:tracking-[0.14em] leading-relaxed">
                      Official Website · Governance · Rule of Law &amp; Public Safety
                    </p>
                  </HeroItem>

                  <HeroItem>
                    <h1 className="font-serif text-[2.25rem] sm:text-5xl lg:text-[4.25rem] font-semibold text-forest leading-[1.06] tracking-tight text-balance">
                      Kemi Okenyodo
                    </h1>
                  </HeroItem>

                  <HeroItem>
                    <p className="font-sans text-sm sm:text-base lg:text-lg text-slate-warm leading-relaxed max-w-xl">
                      Lawyer, governance reformer, and author dedicated to participatory public safety, institutional accountability, and advancing the leadership of women in justice and security sectors.
                    </p>
                  </HeroItem>

                  {/* Primary (Deep Forest Green) & Accent (Terracotta Brown) Buttons */}
                  <HeroItem>
                    <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                      <Button
                        tone="forest"
                        variant="primary"
                        size="md"
                        to="/consult"
                        rightIcon={<ArrowRight className="w-4 h-4" />}
                        className="w-full sm:w-auto"
                      >
                        Book a Consultation With Kemi
                      </Button>
                      <Button
                        tone="terracotta"
                        variant="primary"
                        size="md"
                        to="/builtwiththem"
                        rightIcon={<ArrowRight className="w-4 h-4" />}
                        className="w-full sm:w-auto"
                      >
                        Explore Built With Them
                      </Button>
                    </div>
                  </HeroItem>

                  {/* Animated Stats Directly Under Buttons */}
                  <HeroItem>
                    <div className="pt-5 sm:pt-6 mt-2 border-t border-ochre/30 grid grid-cols-3 gap-3 sm:gap-6 max-w-lg">
                      {BIOGRAPHY_STATS.map((stat) => (
                        <div key={stat.label} className="space-y-1 min-w-0">
                          <div className="font-serif text-2xl sm:text-4xl font-semibold text-forest tabular-nums leading-none">
                            <AnimatedCounter value={stat.value} />
                          </div>
                          <div className="text-[11px] sm:text-sm font-sans text-slate-warm leading-snug">
                            {stat.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </HeroItem>
                </HeroStagger>
              </div>

              {/* Right Column: Background-Free Editorial Portrait Cutout (cropped above hands/fingers, resting flush on border) */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, delay: 0.12, ease: EDITORIAL_EASE }}
                className="lg:col-span-5 flex justify-center lg:justify-end self-end"
              >
                <div className="relative w-full max-w-[270px] sm:max-w-[350px] lg:max-w-[430px] overflow-hidden">
                  <img
                    src="/images/kemi-okenyodo-hero.png"
                    alt="Oluwakemi ('Kemi) Okenyodo"
                    className="w-full h-auto object-contain object-top block select-none -mb-[14%]"
                  />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Monochrome Institutional Partner & Engagement Logo Marquee */}
          <InstitutionalMarquee />
        </section>

        {/* Two Feature Cards Band */}
        <section className="py-12 sm:py-16 lg:py-20 bg-paper border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              <StaggerItem>
                <Link
                  to="/resources"
                  className="group h-full flex flex-col justify-between bg-sand border border-ochre/35 rounded-lg p-6 sm:p-7 space-y-3 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/75 hover:-translate-y-1 hover:shadow-[0_12px_28px_-12px_rgba(26,58,42,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-forest font-semibold text-xs">
                      <Library className="w-4 h-4 text-ochre" />
                      <span>Institutional Archive</span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest group-hover:text-terracotta transition-colors">
                      Resources Library
                    </h2>
                    <p className="text-sm text-slate-warm leading-relaxed">
                      Curated policy briefs, keynote addresses, and research frameworks on security sector reform, rule of law, and women’s leadership.
                    </p>
                  </div>
                  <div className="pt-2">
                    <span className="inline-flex items-center justify-center gap-2 font-sans font-semibold tracking-[0.01em] whitespace-nowrap rounded-md px-4 py-2 text-xs border border-forest/45 text-forest group-hover:bg-forest group-hover:text-paper transition-colors">
                      <span>Open Library</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </StaggerItem>

              <StaggerItem>
                <Link
                  to="/builtwiththem"
                  className="group h-full flex flex-col justify-between bg-sand border border-ochre/35 rounded-lg p-6 sm:p-7 space-y-3 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/75 hover:-translate-y-1 hover:shadow-[0_12px_28px_-12px_rgba(164,86,48,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-terracotta font-semibold text-xs">
                      <BookOpen className="w-4 h-4" />
                      <span>New Release</span>
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal group-hover:text-terracotta transition-colors">
                      Built With Them
                    </h2>
                    <p className="text-sm text-slate-warm leading-relaxed">
                      Explore book editions, read Chapter 1, watch the official trailer, and order digital or signed paperback copies.
                    </p>
                  </div>
                  <div className="pt-2">
                    <span className="inline-flex items-center justify-center gap-2 font-sans font-semibold tracking-[0.01em] whitespace-nowrap rounded-md px-4 py-2 text-xs border border-terracotta/55 text-terracotta group-hover:bg-terracotta group-hover:text-white transition-colors">
                      <span>Visit Book Page</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            </StaggerGroup>
          </div>
        </section>

        {/* Executive Biography: Oluwakemi ('Kemi) Okenyodo */}
        <section id="biography" className="py-14 sm:py-20 lg:py-24 bg-sand/45 border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <Reveal className="lg:col-span-5 space-y-3">
                <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                  Executive Biography
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight text-balance">
                  Oluwakemi (’Kemi) Okenyodo
                </h2>
                <p className="text-sm font-sans text-slate-warm leading-relaxed">
                  Rule of Law Strategist · Security Sector Governance Expert · Founder, Partners West Africa Nigeria (PWAN)
                </p>

                <blockquote className="pt-5 mt-5 border-t border-ochre/40">
                  <WordWriteBlock
                    paragraphs={BIOGRAPHY_QUOTE_PARAGRAPHS}
                    wordsPerSecond={38}
                    startDelayMs={120}
                    showCaret
                  />
                </blockquote>
              </Reveal>

              <div className="lg:col-span-7 space-y-4 font-sans text-sm sm:text-base text-charcoal/90 leading-relaxed">
                <WordWriteBlock
                  paragraphs={BIOGRAPHY_BODY_PARAGRAPHS}
                  wordsPerSecond={68}
                  startDelayMs={60}
                  showCaret
                  className="space-y-4"
                />
                <Reveal delay={0.15} y={10} className="pt-2">
                  <Button
                    type="button"
                    tone="forest"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFullBioCv((prev) => !prev)}
                    aria-expanded={showFullBioCv}
                    aria-controls="full-biography-cv-panel"
                    rightIcon={
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${
                          showFullBioCv ? 'rotate-180' : ''
                        }`}
                      />
                    }
                  >
                    {showFullBioCv ? 'Hide Full Biography & CV' : 'Read Full Biography & CV'}
                  </Button>
                </Reveal>
              </div>
            </div>

            {/* Expandable Full Biography & CV Dropdown Content with Smooth Animation */}
            <AnimatePresence initial={false}>
              {showFullBioCv && (
                <motion.div
                  id="full-biography-cv-panel"
                  key="full-bio-cv"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                  className="overflow-hidden"
                >
                  <div className="space-y-12 sm:space-y-14 pt-2">
                    {/* Senior Advisory & Consultancy Timeline */}
                    <div className="space-y-6 pt-8 sm:pt-10 border-t border-ochre/30">
                      <div className="space-y-1.5">
                        <p className="text-xs font-sans font-semibold text-ochre uppercase tracking-[0.12em]">
                          Leadership &amp; Advisory Record
                        </p>
                        <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                          Senior Advisory &amp; Consultancy Timeline
                        </h3>
                      </div>

                      <div className="bg-paper border border-ochre/35 rounded-lg divide-y divide-ochre/25">
                        {SENIOR_ADVISORY_TIMELINE.map((item) => (
                          <div
                            key={item.id}
                            className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start transition-colors hover:bg-sand/25"
                          >
                            <div className="md:col-span-4 space-y-1">
                              <div className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-terracotta tabular-nums">
                                {item.period}
                              </div>
                              <div className="text-xs sm:text-sm font-sans font-semibold text-forest leading-snug">
                                {item.role}
                              </div>
                              <div className="text-xs font-sans text-slate-warm">
                                {item.scope}
                              </div>
                            </div>

                            <div className="md:col-span-8 space-y-1.5">
                              <h4 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal leading-snug">
                                {item.organization}
                              </h4>
                              <p className="font-sans text-sm text-slate-warm leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Boards & Institutional Leadership Grid */}
                    <div className="space-y-6 pt-8 sm:pt-10 border-t border-ochre/30">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="space-y-1.5">
                          <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                            Governance &amp; Oversight
                          </p>
                          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                            Boards &amp; Institutional Leadership
                          </h3>
                        </div>
                        <div className="inline-flex items-center gap-2 text-xs font-sans text-slate-warm shrink-0">
                          <Landmark className="w-4 h-4 text-ochre shrink-0" />
                          <span>NHRC · APCOF · RULAAC · API · AfP</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {BOARD_LEADERSHIP.map((board) => (
                          <article
                            key={board.id}
                            className="bg-paper border border-ochre/35 rounded-lg p-5 sm:p-6 space-y-2 transition-[border-color,transform,box-shadow] duration-200 hover:border-ochre/80 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(26,58,42,0.12)]"
                          >
                            <div className="flex items-center justify-between gap-2 text-xs font-sans">
                              <span className="font-semibold text-terracotta">{board.role}</span>
                              <span className="font-mono text-[11px] text-slate-warm">
                                {board.acronym}
                              </span>
                            </div>
                            <h4 className="font-serif text-xl font-semibold text-forest leading-snug">
                              {board.organization}
                            </h4>
                            <p className="font-sans text-xs sm:text-sm text-slate-warm leading-relaxed">
                              {board.mandate}
                            </p>
                          </article>
                        ))}
                      </div>
                    </div>

                    {/* Education & Executive Credentials */}
                    <div className="space-y-6 pt-8 sm:pt-10 border-t border-ochre/30">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        <div className="space-y-1.5">
                          <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                            Scholarship &amp; Executive Training
                          </p>
                          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-tight">
                            Education &amp; Executive Credentials
                          </h3>
                        </div>
                        <div className="inline-flex items-center gap-2 text-xs font-sans text-slate-warm">
                          <GraduationCap className="w-4 h-4 text-ochre shrink-0" />
                          <span>Law · Criminal Justice · Strategic Defence</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                        {EDUCATION_CREDENTIALS.map((cred) => (
                          <div
                            key={cred.id}
                            className={`bg-paper border border-ochre/35 rounded-lg p-5 sm:p-6 space-y-2.5 transition-[border-color,transform,box-shadow] duration-200 hover:border-ochre/80 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(26,58,42,0.12)] ${
                              cred.id === 'ndc-kaiptc' ? 'md:col-span-2' : ''
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans">
                              <span className="font-semibold text-terracotta">
                                {cred.institution}
                              </span>
                              <span aria-hidden="true" className="text-ochre">
                                ·
                              </span>
                              <span className="text-slate-warm tabular-nums">
                                {cred.yearOrDetail}
                              </span>
                            </div>
                            <h4 className="font-serif text-xl sm:text-2xl font-semibold text-forest leading-snug">
                              {cred.credential}
                            </h4>
                            <p className="font-sans text-xs sm:text-sm text-slate-warm leading-relaxed pt-1">
                              {cred.focus}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Core Focus Areas (3-Column Grid) */}
        <section className="py-14 sm:py-20 lg:py-24 bg-paper border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
            <Reveal className="max-w-2xl space-y-2">
              <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                Areas of Practice
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                Core Focus Areas
              </h2>
              <p className="font-sans text-sm sm:text-base text-slate-warm leading-relaxed">
                Three interconnected pillars anchor Kemi Okenyodo’s institutional advisory work, research publications, and civic coalition building.
              </p>
            </Reveal>

            <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
              {FOCUS_AREAS.map((area) => {
                const Icon = area.icon;
                return (
                  <StaggerItem key={area.index}>
                    <article className="h-full bg-sand border border-ochre/35 rounded-lg p-6 sm:p-7 flex flex-col justify-between gap-5 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/85 hover:-translate-y-1 hover:shadow-[0_12px_26px_-14px_rgba(26,58,42,0.16)]">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="font-serif text-xl font-semibold text-terracotta tabular-nums">
                            {area.index}
                          </span>
                          <Icon className="w-5 h-5 text-forest" />
                        </div>
                        <h3 className="font-serif text-2xl font-semibold text-forest leading-snug text-balance">
                          {area.title}
                        </h3>
                        <p className="font-sans text-sm text-charcoal/85 leading-relaxed">
                          {area.description}
                        </p>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </div>
        </section>

        {/* Built With Them — Deep Forest Green Editorial Book Banner */}
        <section className="relative py-12 sm:py-16 lg:py-[76px] bg-forest text-paper overflow-hidden border-b border-ochre/30">
          {/* Subtle warm editorial illumination */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_65%_70%_at_82%_50%,rgba(197,139,100,0.16),transparent_68%)]" />
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_50%_60%_at_12%_18%,rgba(44,94,67,0.5),transparent_70%)]" />

          <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
              {/* Left Column on Desktop (Second on Responsive): Editorial Book Spotlight (7 cols) */}
              <Reveal className="order-2 lg:order-1 lg:col-span-7 space-y-5 sm:space-y-6">
                <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-sans font-semibold text-ochre uppercase tracking-[0.14em]">
                  <span>New Release</span>
                  <span aria-hidden="true">·</span>
                  <span>Available to Order</span>
                </div>

                <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold text-paper leading-[1.08] tracking-tight text-balance">
                  Built With Them: A Life in Public Safety, Justice and the Leadership of Women
                </h2>

                <p className="font-sans text-sm sm:text-base text-paper/85 leading-relaxed max-w-xl">
                  In this groundbreaking work, ‘Kemi Okenyodo draws on over two decades in public safety, policing accountability, and governance across Nigeria and West Africa to show how lasting institutional change is only possible when built from the ground up.
                </p>

                <blockquote className="py-4 border-y border-ochre/35 max-w-xl">
                  <p className="font-serif italic text-lg sm:text-xl text-paper/95 leading-snug">
                    “Security cannot be sustainably delivered to people. It has to be built with them.”
                  </p>
                </blockquote>

                {/* Action */}
                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Button
                    tone="terracotta"
                    variant="primary"
                    size="lg"
                    to="/builtwiththem"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="w-full sm:w-auto"
                  >
                    Order the Book
                  </Button>
                </div>
              </Reveal>

              {/* Right Column on Desktop (First & Left-Aligned on Responsive): Clean Book Cover Mockup Showcase with Subtle Scroll Parallax */}
              <div className="order-1 lg:order-2 lg:col-span-5 flex flex-col items-start lg:items-end">
                <ParallaxFloat
                  offset={14}
                  className="w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[430px] flex flex-col items-start lg:items-center"
                >
                  <Link
                    to="/builtwiththem"
                    aria-label="Explore Built With Them book page"
                    className="group relative w-full flex items-center justify-start lg:justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre rounded-xl"
                  >
                    <img
                      src={BOOK_ASSETS.mockups[0].url}
                      alt="Built With Them by Kemi Okenyodo — Isometric Book Edition"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain rounded-lg select-none drop-shadow-[0_28px_40px_rgba(0,0,0,0.42)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.02]"
                    />
                  </Link>
                  <p className="mt-4 text-xs font-sans text-paper/65 text-left lg:text-center">
                    First Edition · Available in Digital &amp; Trade Paperback
                  </p>
                </ParallaxFloat>
              </div>
            </div>
          </div>
        </section>

        {/* Media, Press & Speaking Showcase */}
        <MediaPressShowcase
          sectionId="news-media"
          backgroundClassName="bg-sand/45"
        />

        {/* Dedicated Consultations & Media Inquiries Section */}
        <section className="py-14 sm:py-20 lg:py-24 bg-paper border-b border-ochre/25">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="bg-sand/55 border border-ochre/35 rounded-lg p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 transition-[border-color,box-shadow] duration-300 hover:border-ochre/65 hover:shadow-[0_14px_30px_-16px_rgba(26,58,42,0.14)]">
                <div className="space-y-2 max-w-xl">
                  <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                    Advisory, Speaking &amp; Press Desk
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-tight">
                    Consultations &amp; Media Inquiries
                  </h2>
                  <p className="font-sans text-sm sm:text-base text-slate-warm leading-relaxed">
                    For executive advisory mandates, speaking engagements, interviews, or institutional commentary, book a consultation or reach the press desk directly.
                  </p>
                </div>
                <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <Button
                    tone="forest"
                    variant="primary"
                    size="md"
                    to="/consult"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="w-full sm:w-auto"
                  >
                    Book a Consultation
                  </Button>
                  <Button
                    tone="terracotta"
                    variant="primary"
                    size="md"
                    href="mailto:contact@kemiokenyodo.com?subject=Speaking%20Engagement%20Inquiry%20-%20Oluwakemi%20Okenyodo"
                    leftIcon={<Mail className="w-4 h-4" />}
                    className="w-full sm:w-auto"
                  >
                    Speaking Engagement Inquiries
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
