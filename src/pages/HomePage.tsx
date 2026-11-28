import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  GraduationCap,
  Library,
  Mail,
  Mic,
  Newspaper,
  Phone,
  Scale,
  Shield,
  Users,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import { BOOK_ASSETS } from '../data/bookContent';
import {
  FEATURED_BOOK_SPOTLIGHT,
  MediaCategory,
  PRESS_ARTICLES,
} from '../data/pressData';

const HERO_STATS = [
  { value: '20+', label: 'Years in Reform' },
  { value: '40+', label: 'Civic Coalitions' },
  { value: '12', label: 'Published Works' },
];

const PUBLIC_PARTNER_ORGANIZATIONS = [
  { name: 'Partners West Africa Nigeria (PWAN)', style: 'serif' as const },
  { name: 'CLEEN Foundation', style: 'sans' as const },
  { name: 'DFID · Justice for All', style: 'serif' as const },
  { name: 'Africa Center for Strategic Studies', style: 'sans' as const },
  { name: 'Nigeria ID4D Project', style: 'serif' as const },
  { name: 'Nigeria Police Act Reform Coalition', style: 'sans' as const },
  { name: 'University of Lagos', style: 'serif' as const },
  { name: 'Walden University', style: 'sans' as const },
];

const CAREER_HIGHLIGHTS = [
  {
    period: '2016 — Present',
    role: 'Founder & Executive Director',
    organization: 'Partners West Africa – Nigeria (PWAN — Rule of Law and Empowerment Initiative)',
    description:
      'Leads pioneering citizen-centered governance, judicial accountability, election security threat assessments, and women’s security leadership initiatives across Nigeria and the West African sub-region.',
  },
  {
    period: 'Jan 2008 — Jul 2015',
    role: 'Executive Director (Feb 2013 – Jul 2015) · Deputy Executive Director (Jan 2008 – Jan 2013)',
    organization: 'CLEEN Foundation',
    description:
      'Steered institutional growth and national research programs across a 7+ year executive tenure promoting public safety, empirical crime victimization surveys, police accountability, and accessible criminal justice administration.',
  },
  {
    period: 'Aug 2015 — Mar 2020',
    role: 'Team Lead, Police Accountability',
    organization: 'Justice 4 All (J4A) Programme (DFID-Funded · Implemented by the British Council)',
    description:
      'Directed strategic police accountability reforms, bridging statutory oversight mechanisms, internal police professionalism, and community safety partnerships across priority states.',
  },
  {
    period: 'Mar 2020 — Jul 2023',
    role: 'Secretary General',
    organization: 'Africa Center for Strategic Studies Alumni Nigeria Chapter',
    description:
      'Coordinated strategic security governance dialogues, alumni policy engagement, and cross-sector leadership initiatives strengthening democratic accountability across Nigeria’s security landscape.',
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

const ACADEMIC_CREDENTIALS = [
  {
    degree: 'MPhil in Criminal Justice',
    institution: 'Walden University',
    focus:
      'Advanced doctoral-level scholarship in criminal justice systems, institutional accountability, and public safety policy.',
  },
  {
    degree: "Master's in Humanitarian and Refugee Studies",
    institution: 'University of Lagos',
    focus:
      'Specialized graduate training in displaced populations, human rights protection, and conflict-sensitive governance.',
  },
  {
    degree: 'Bachelor of Laws (LLB)',
    institution: 'University of Lagos',
    focus:
      'Foundational legal scholarship in constitutional law, statutory interpretation, and human rights jurisprudence.',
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

const MEDIA_CATEGORIES: MediaCategory[] = [
  'All',
  'Press & Interviews',
  'Op-Eds & Briefings',
  'Keynotes & Panels',
];

export const HomePage: React.FC = () => {
  const [activeMediaCategory, setActiveMediaCategory] = useState<MediaCategory>('All');

  const showFeaturedSpotlight =
    activeMediaCategory === 'All' || activeMediaCategory === 'Press & Interviews';

  const filteredArticles =
    activeMediaCategory === 'All'
      ? PRESS_ARTICLES
      : PRESS_ARTICLES.filter((item) => item.category === activeMediaCategory);

  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans">
      <Navbar />

      <main className="flex-1">
        {/* Warm Sand Editorial Hero (solid #F9F6EF matching Navbar default state & portrait bottom blend) */}
        <section className="relative bg-[#F9F6EF] text-charcoal overflow-hidden border-b border-ochre/25">
          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center lg:items-end">
              {/* Left Block: Vertical Social Rail + Editorial Hero Content (stays side-by-side on all screens) */}
              <div className="lg:col-span-7 flex items-start gap-3.5 sm:gap-6 lg:gap-8 pb-4 lg:pb-16">
                {/* Vertical Social Rail — stays beside hero text on mobile, tablet & desktop */}
                <div className="shrink-0 flex flex-col items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
                  <span className="w-px h-6 sm:h-10 bg-ochre/50" aria-hidden="true" />
                  {SOCIAL_LINKS.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow Kemi Okenyodo on ${social.name}`}
                      title={social.name}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-forest/25 bg-paper text-forest hover:bg-forest hover:border-forest hover:text-paper flex items-center justify-center transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_6px_14px_-4px_rgba(26,58,42,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                    >
                      {social.icon}
                    </a>
                  ))}
                  <span className="w-px h-6 sm:h-10 bg-ochre/50" aria-hidden="true" />
                </div>

                {/* Editorial Content + CTA Buttons + Stats */}
                <div className="flex-1 min-w-0 space-y-5 sm:space-y-6">
                  <p className="text-[11px] sm:text-xs font-sans font-semibold text-forest uppercase tracking-[0.14em]">
                    Official Website · Governance · Rule of Law &amp; Public Safety
                  </p>

                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-[4.25rem] font-semibold text-forest leading-[1.06] tracking-tight text-balance">
                    Kemi Okenyodo
                  </h1>

                  <p className="font-sans text-sm sm:text-base lg:text-lg text-slate-warm leading-relaxed max-w-xl">
                    Lawyer, governance reformer, and author dedicated to participatory public safety, institutional accountability, and advancing the leadership of women in justice and security sectors.
                  </p>

                  {/* Primary (Deep Forest Green) & Accent (Terracotta Brown) Buttons */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button
                      tone="forest"
                      variant="primary"
                      size="md"
                      to="/resources"
                      leftIcon={<Library className="w-4 h-4" />}
                    >
                      Browse Resources Library
                    </Button>
                    <Button
                      tone="terracotta"
                      variant="primary"
                      size="md"
                      to="/builtwiththem"
                      rightIcon={<ArrowRight className="w-4 h-4" />}
                    >
                      Explore Built With Them
                    </Button>
                  </div>

                  {/* Stats Directly Under Buttons */}
                  <div className="pt-5 sm:pt-6 mt-2 border-t border-ochre/30 grid grid-cols-3 gap-4 sm:gap-6 max-w-lg">
                    {HERO_STATS.map((stat) => (
                      <div key={stat.label} className="space-y-1">
                        <div className="font-serif text-2xl sm:text-4xl font-semibold text-forest tabular-nums leading-none">
                          {stat.value}
                        </div>
                        <div className="text-[11px] sm:text-sm font-sans text-slate-warm leading-snug">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Background-Free Editorial Portrait Cutout with solid hero-color bottom blend */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end self-end">
                <div className="relative w-full max-w-[300px] sm:max-w-[370px] lg:max-w-[430px]">
                  <img
                    src="/images/kemi-okenyodo-hero.png"
                    alt="Oluwakemi ('Kemi) Okenyodo"
                    className="w-full h-auto object-contain object-bottom block select-none"
                  />
                  {/* Crisp, exact-color hero background blend at the bottom edge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 -bottom-px h-[22%] bg-[linear-gradient(to_top,#F9F6EF_0%,#F9F6EF_16%,rgba(249,246,239,0)_100%)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Horizontally Scrolling Public Organizations & Institutions Marquee */}
          <div
            aria-label="Organizations and institutions Kemi Okenyodo has worked with publicly"
            className="relative z-10 border-t border-ochre/25 bg-sand/75 py-5"
          >
            <div className="marquee-wrapper relative overflow-hidden">
              {/* Soft edge fades matching Soft Sand */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-[#F6F2E9] to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-[#F6F2E9] to-transparent" />

              <div className="animate-marquee items-center">
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    aria-hidden={dupIdx === 1}
                    className="flex items-center shrink-0"
                  >
                    {PUBLIC_PARTNER_ORGANIZATIONS.map((org) => (
                      <div
                        key={`${dupIdx}-${org.name}`}
                        className="flex items-center shrink-0"
                      >
                        <span
                          className={`px-6 sm:px-8 whitespace-nowrap text-forest/85 hover:text-forest transition-colors ${
                            org.style === 'serif'
                              ? 'font-serif text-lg sm:text-xl font-semibold tracking-normal'
                              : 'font-sans text-xs sm:text-sm font-semibold tracking-wider uppercase'
                          }`}
                        >
                          {org.name}
                        </span>
                        <span aria-hidden="true" className="text-ochre text-sm">
                          ·
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Two Feature Cards Band (Preserved) */}
        <section className="py-14 sm:py-18 bg-paper border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-sand border border-ochre/35 rounded-lg p-7 space-y-3 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/75 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(26,58,42,0.16)]">
                <div className="flex items-center gap-2 text-forest font-semibold text-xs">
                  <Library className="w-4 h-4 text-ochre" />
                  <span>Institutional Archive</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                  Resources Library
                </h2>
                <p className="text-sm text-slate-warm leading-relaxed">
                  Curated policy briefs, keynote addresses, and research frameworks on security sector reform, rule of law, and women’s leadership.
                </p>
                <div className="pt-2">
                  <Button
                    tone="forest"
                    variant="outline"
                    size="sm"
                    to="/resources"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Open Library
                  </Button>
                </div>
              </div>

              <div className="bg-sand border border-ochre/35 rounded-lg p-7 space-y-3 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/75 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(164,86,48,0.16)]">
                <div className="flex items-center gap-2 text-terracotta font-semibold text-xs">
                  <BookOpen className="w-4 h-4" />
                  <span>New Release</span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal">
                  Built With Them
                </h2>
                <p className="text-sm text-slate-warm leading-relaxed">
                  Explore book editions, read Chapter 1, watch the official trailer, and order digital or signed paperback copies.
                </p>
                <div className="pt-2">
                  <Button
                    tone="terracotta"
                    variant="outline"
                    size="sm"
                    to="/builtwiththem"
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Visit Book Page
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Executive Biography: Oluwakemi ('Kemi) Okenyodo */}
        <section id="biography" className="py-16 sm:py-24 bg-sand/45 border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-3">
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
                  <p className="font-serif italic text-xl text-charcoal leading-snug">
                    “Institutions endure when citizens are not treated as passive recipients of order, but as co-architects of justice.”
                  </p>
                </blockquote>
              </div>

              <div className="lg:col-span-7 space-y-4 font-sans text-sm sm:text-base text-charcoal/90 leading-relaxed">
                <p>
                  <strong className="font-semibold text-charcoal">Oluwakemi (’Kemi) Okenyodo</strong> is one of West Africa’s foremost voices in rule of law, police accountability, criminal justice reform, and democratic security governance. Trained as a lawyer and criminal justice scholar, she has spent over two decades working at the intersection of state institutions, legislative coalitions, and frontline communities to build safer, more accountable societies.
                </p>
                <p>
                  As Founder and Executive Director of{' '}
                  <strong className="font-semibold text-forest">Partners West Africa Nigeria (PWAN)</strong>—the Rule of Law and Empowerment Initiative—she directs multi-state programs strengthening judicial integrity, electoral security monitoring, citizen oversight of security agencies, and women’s leadership across Nigeria and West Africa.
                </p>
                <p>
                  Prior to founding PWAN in March 2016, Kemi served in senior executive leadership at the{' '}
                  <strong className="font-semibold text-charcoal">CLEEN Foundation (Jan 2008 – Jul 2015)</strong>—as Deputy Executive Director (2008–2013) and Executive Director (2013–2015)—and served as Team Lead for Police Accountability on the DFID-funded{' '}
                  <strong className="font-semibold text-charcoal">Justice 4 All (J4A) Programme (Aug 2015 – Mar 2020)</strong>, implemented by the British Council. She also served as Secretary General of the{' '}
                  <strong className="font-semibold text-charcoal">Africa Center for Strategic Studies Alumni Nigeria Chapter (Mar 2020 – Jul 2023)</strong>, while championing Nigeria’s landmark Police Act reforms.
                </p>
              </div>
            </div>

            {/* Career Highlights & Leadership Timeline */}
            <div className="space-y-6 pt-10 border-t border-ochre/30">
              <div className="space-y-1.5">
                <p className="text-xs font-sans font-semibold text-ochre uppercase tracking-[0.12em]">
                  Leadership Record
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                  Career Highlights &amp; Leadership
                </h3>
              </div>

              <div className="bg-paper border border-ochre/35 rounded-lg divide-y divide-ochre/25">
                {CAREER_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.role}
                    className="p-6 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
                  >
                    <div className="md:col-span-3 space-y-1">
                      <div className="text-[11px] font-sans font-semibold uppercase tracking-[0.08em] text-terracotta tabular-nums">
                        {item.period}
                      </div>
                      <div className="text-xs font-sans font-semibold text-forest">
                        {item.role}
                      </div>
                    </div>

                    <div className="md:col-span-9 space-y-1.5">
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
          </div>
        </section>

        {/* Academic Credentials (directly after Career Highlights) */}
        <section className="py-16 sm:py-20 bg-paper border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                  Scholarship &amp; Training
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                  Academic Credentials
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-sans text-slate-warm">
                <GraduationCap className="w-4 h-4 text-ochre shrink-0" />
                <span>Law · Humanitarian Studies · Criminal Justice</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ACADEMIC_CREDENTIALS.map((cred) => (
                <div
                  key={cred.degree}
                  className="bg-sand border border-ochre/35 rounded-lg p-6 space-y-2.5 transition-[border-color,transform] duration-200 hover:border-ochre/80 hover:-translate-y-0.5"
                >
                  <p className="text-xs font-sans font-semibold text-terracotta">
                    {cred.institution}
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-forest leading-snug">
                    {cred.degree}
                  </h3>
                  <p className="font-sans text-xs sm:text-sm text-slate-warm leading-relaxed pt-1">
                    {cred.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Built With Them — Deep Forest Green Editorial Book Banner */}
        <section className="relative py-[44px] sm:py-[60px] lg:py-[76px] bg-forest text-paper overflow-hidden border-b border-ochre/30">
          {/* Subtle warm editorial illumination */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_65%_70%_at_82%_50%,rgba(197,139,100,0.16),transparent_68%)]" />
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_50%_60%_at_12%_18%,rgba(44,94,67,0.5),transparent_70%)]" />

          <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column: Editorial Book Spotlight (7 cols) */}
              <div className="lg:col-span-7 space-y-5 sm:space-y-6">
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
                  >
                    Order the Book
                  </Button>
                </div>
              </div>

              {/* Right Column: Clean Book Cover Mockup Showcase (5 cols — right-aligned to match Navbar CTA rail) */}
              <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
                <div className="w-full max-w-[340px] sm:max-w-[400px] lg:max-w-[430px] flex flex-col items-center">
                  <Link
                    to="/builtwiththem"
                    aria-label="Explore Built With Them book page"
                    className="group relative w-full flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ochre rounded-xl"
                  >
                    <img
                      src={BOOK_ASSETS.mockups[0].url}
                      alt="Built With Them by Kemi Okenyodo — Isometric Book Edition"
                      referrerPolicy="no-referrer"
                      className="w-full h-auto object-contain rounded-lg select-none drop-shadow-[0_28px_40px_rgba(0,0,0,0.42)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.02]"
                    />
                  </Link>
                  <p className="mt-4 text-xs font-sans text-paper/65 text-center">
                    First Edition · Available in DRM-Free Digital &amp; Trade Paperback
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Focus Areas (3-Column Grid) */}
        <section className="py-16 sm:py-24 bg-paper border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                Areas of Practice
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                Core Focus Areas
              </h2>
              <p className="font-sans text-sm sm:text-base text-slate-warm leading-relaxed">
                Three interconnected pillars anchor Kemi Okenyodo’s institutional advisory work, research publications, and civic coalition building.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {FOCUS_AREAS.map((area) => {
                const Icon = area.icon;
                return (
                  <article
                    key={area.index}
                    className="bg-sand border border-ochre/35 rounded-lg p-6 sm:p-7 flex flex-col justify-between gap-5 transition-[border-color,transform] duration-200 hover:border-ochre/80 hover:-translate-y-0.5"
                  >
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
                );
              })}
            </div>
          </div>
        </section>

        {/* News & Media Section */}
        <section id="news-media" className="py-16 sm:py-24 bg-sand/45 border-b border-ochre/25">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Header + Single-Line Category Filter Controls */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-lg space-y-2">
                <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                  News &amp; Media
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
                  Selected Press &amp; Appearances
                </h2>
                <p className="font-sans text-sm sm:text-base text-slate-warm leading-relaxed">
                  Selected interviews, policy commentary, broadcast discussions, and keynote appearances across Nigeria and the international governance community.
                </p>
              </div>

              {/* Single-Line Filter Bar */}
              <div
                role="tablist"
                aria-label="Filter news and media by category"
                className="inline-flex flex-nowrap items-center gap-1 p-1 bg-paper border border-ochre/35 rounded-md self-start lg:self-end shrink-0 overflow-x-auto max-w-full"
              >
                {MEDIA_CATEGORIES.map((category) => {
                  const isActive = activeMediaCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveMediaCategory(category)}
                      className={`px-3 py-1.5 rounded-xs text-xs font-sans font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-forest text-paper'
                          : 'text-slate-warm hover:text-forest'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editorial News & Media Grid with Imagery */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              {/* Wide Featured Card (Top — Book Spotlight) */}
              {showFeaturedSpotlight && (
                <article className="group md:col-span-2 bg-paper border border-ochre/50 rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/85 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(26,58,42,0.14)]">
                  <Link
                    to={FEATURED_BOOK_SPOTLIGHT.to}
                    aria-label={FEATURED_BOOK_SPOTLIGHT.title}
                    className="block relative overflow-hidden bg-sand/70 md:col-span-5 aspect-[16/10] md:aspect-auto md:min-h-[260px] border-b md:border-b-0 md:border-r border-ochre/20"
                  >
                    <img
                      src={FEATURED_BOOK_SPOTLIGHT.image}
                      alt={FEATURED_BOOK_SPOTLIGHT.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-terracotta">
                          <BookOpen className="w-3.5 h-3.5 text-ochre shrink-0" />
                          <span>{FEATURED_BOOK_SPOTLIGHT.tag}</span>
                        </span>
                      </div>

                      <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-snug text-balance">
                        <Link
                          to={FEATURED_BOOK_SPOTLIGHT.to}
                          className="group-hover:text-terracotta transition-colors"
                        >
                          {FEATURED_BOOK_SPOTLIGHT.title}
                        </Link>
                      </h3>

                      <p className="font-sans text-sm text-slate-warm leading-relaxed">
                        {FEATURED_BOOK_SPOTLIGHT.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-ochre/20 flex items-center justify-between gap-4">
                      <Link
                        to={FEATURED_BOOK_SPOTLIGHT.to}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-forest group-hover:text-terracotta transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xs"
                      >
                        <span>{FEATURED_BOOK_SPOTLIGHT.actionLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {/* 4 Press, Programme, Policy Forum & Research Cards */}
              {filteredArticles.map((item) => (
                <article
                  key={item.id}
                  className="group bg-paper border border-ochre/35 rounded-lg overflow-hidden flex flex-col transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/85 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(26,58,42,0.14)]"
                >
                  {/* Editorial Image Frame */}
                  <Link
                    to={`/resources/${item.slug}`}
                    aria-label={item.title}
                    className="block relative overflow-hidden bg-sand/70 aspect-[16/9] w-full border-b border-ochre/20"
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  </Link>

                  {/* Editorial Body */}
                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      {/* Unboxed Metadata with Middots */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-terracotta">
                          {item.category === 'Keynotes & Panels' ? (
                            <Mic className="w-3.5 h-3.5 text-ochre shrink-0" />
                          ) : (
                            <Newspaper className="w-3.5 h-3.5 text-ochre shrink-0" />
                          )}
                          <span>{item.tag}</span>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans">
                        <span className="font-semibold text-forest">{item.outlet}</span>
                        <span aria-hidden="true" className="text-ochre">·</span>
                        <span className="uppercase tracking-[0.06em] text-slate-warm tabular-nums">
                          {item.date}
                        </span>
                      </div>

                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal leading-snug text-balance">
                        <Link
                          to={`/resources/${item.slug}`}
                          className="group-hover:text-terracotta transition-colors"
                        >
                          {item.title}
                        </Link>
                      </h3>

                      <p className="font-sans text-sm text-slate-warm leading-relaxed line-clamp-2">
                        {item.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-ochre/20 flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={`/resources/${item.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-forest group-hover:text-terracotta transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xs"
                      >
                        <span>Read Resource</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>

                      {item.externalUrl && (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-slate-warm group-hover:text-terracotta transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xs"
                        >
                          <span>{item.externalLabel || 'Original Source'}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-ochre group-hover:text-terracotta transition-colors shrink-0" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* View All Resources CTA */}
            <div className="pt-4 flex justify-center">
              <Button
                tone="forest"
                variant="primary"
                size="md"
                to="/resources"
                leftIcon={<Library className="w-4 h-4" />}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                View All Resources
              </Button>
            </div>
          </div>
        </section>

        {/* Dedicated Media Inquiries Section (pushed down with clear visual separation) */}
        <section className="py-16 sm:py-24 bg-paper border-b border-ochre/25">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-sand/55 border border-ochre/35 rounded-lg p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                  Press &amp; Speaking Desk
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-tight">
                  Media Inquiries
                </h2>
                <p className="font-sans text-sm sm:text-base text-slate-warm leading-relaxed">
                  For interview requests, panels, or institutional commentary, reach the press desk directly.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  tone="forest"
                  variant="primary"
                  size="md"
                  href="mailto:contact@kemiokenyodo.com"
                  leftIcon={<Mail className="w-4 h-4" />}
                >
                  Press Inquiries
                </Button>
                <Button
                  tone="forest"
                  variant="outline"
                  size="md"
                  href="tel:+2348091257245"
                  leftIcon={<Phone className="w-4 h-4" />}
                >
                  +234 809 125 7245
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
