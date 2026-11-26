import React from 'react';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Library,
  Scale,
  Shield,
  Users,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';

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
    organization: 'Partners West Africa Nigeria (PWAN — Rule of Law and Empowerment Initiative)',
    description:
      'Leads pioneering citizen-centered governance, judicial accountability, election security threat assessments, and women’s security leadership initiatives across Nigeria and the West African sub-region.',
  },
  {
    period: '2003 — 2015',
    role: 'Former Executive Director (13-Year Tenure)',
    organization: 'CLEEN Foundation',
    description:
      'Steered institutional growth and national research programs promoting public safety, empirical crime victimization surveys, police accountability, and accessible criminal justice administration.',
  },
  {
    period: 'Justice Sector Reform',
    role: 'Team Lead, Police Accountability',
    organization: 'DFID-Funded Justice for All (J4A) Programme',
    description:
      'Directed strategic police accountability reforms, bridging statutory oversight mechanisms, internal police professionalism, and community safety partnerships across priority states.',
  },
  {
    period: 'Legislative Advocacy',
    role: 'Key Advocate, Nigeria Police Act Reforms',
    organization: 'Civil Society & Statutory Reform Coalitions',
    description:
      'Championed multi-year legislative advocacy and technical drafting coalitions that culminated in the modernization of Nigeria’s statutory policing framework and strengthened human rights safeguards.',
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
    href: 'https://www.linkedin.com',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com',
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
  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans">
      <Navbar />

      <main className="flex-1">
        {/* Warm Sand Editorial Hero (matching Executive Biography background) */}
        <section className="relative bg-sand/45 text-charcoal overflow-hidden border-b border-ochre/25">
          {/* Subtle editorial radial warmth */}
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_75%_65%_at_80%_30%,rgba(26,58,42,0.06),transparent_70%)]" />
          <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_55%_60%_at_12%_88%,rgba(197,139,100,0.1),transparent_65%)]" />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 lg:pt-16 pb-0">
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
                    Official Website · Governance, Rule of Law &amp; Public Safety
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

              {/* Right Column: Background-Free Editorial Portrait Cutout (5 cols) */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end self-end">
                <img
                  src="/images/kemi-okenyodo-hero.png"
                  alt="Oluwakemi ('Kemi) Okenyodo"
                  className="hero-portrait-fade w-full max-w-[300px] sm:max-w-[370px] lg:max-w-[430px] h-auto object-contain object-bottom block select-none"
                />
              </div>
            </div>
          </div>

          {/* Horizontally Scrolling Public Organizations & Institutions Marquee */}
          <div
            aria-label="Organizations and institutions Kemi Okenyodo has worked with publicly"
            className="relative z-10 border-t border-ochre/25 bg-sand/75 py-5"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-3 flex items-center justify-between">
              <span className="text-[11px] font-sans font-semibold text-slate-warm">
                Institutions, Programs &amp; Coalitions
              </span>
            </div>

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
                <p className="text-xs font-sans font-semibold text-terracotta">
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
                  Prior to founding PWAN, Kemi built a distinguished 13-year tenure at the{' '}
                  <strong className="font-semibold text-charcoal">CLEEN Foundation (2003–2015)</strong>, where she rose to serve as Executive Director, and led police accountability reforms as Team Lead on the DFID-funded{' '}
                  <strong className="font-semibold text-charcoal">Justice for All</strong> program. Her sustained advocacy was instrumental in shaping Nigeria’s landmark{' '}
                  <strong className="font-semibold text-charcoal">Police Act reforms</strong>.
                </p>
              </div>
            </div>

            {/* Career Highlights & Leadership Timeline */}
            <div className="space-y-6 pt-10 border-t border-ochre/30">
              <div className="space-y-1.5">
                <p className="text-xs font-sans font-semibold text-ochre">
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
                      <div className="text-xs font-mono font-semibold text-terracotta tabular-nums">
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

        {/* Core Focus Areas (3-Column Grid) */}
        <section className="py-16 sm:py-24 bg-paper border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-sans font-semibold text-terracotta">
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

        {/* Academic Credentials */}
        <section className="py-16 sm:py-20 bg-sand/40 border-b border-ochre/25">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-sans font-semibold text-forest">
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
                  className="bg-paper border border-ochre/35 rounded-lg p-6 space-y-2.5"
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

            {/* Closing Editorial CTA */}
            <div className="pt-6 border-t border-ochre/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <h3 className="font-serif text-2xl font-semibold text-charcoal">
                  Explore Published Research or Order the New Book
                </h3>
                <p className="text-sm text-slate-warm">
                  Access twelve open-access papers and reports, or explore{' '}
                  <em className="font-serif text-base text-charcoal">Built With Them</em>.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Button
                  tone="forest"
                  variant="primary"
                  size="sm"
                  to="/resources"
                  leftIcon={<Library className="w-3.5 h-3.5" />}
                >
                  View 12 Publications
                </Button>
                <Button
                  tone="terracotta"
                  variant="primary"
                  size="sm"
                  to="/builtwiththem"
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Built With Them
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
