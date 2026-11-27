import React, { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Download,
  ExternalLink,
  Library,
  Mic,
  Newspaper,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Button } from '../components/ui/Button';
import { PRESS_ARTICLES, PressArticle } from '../data/pressData';
import { Publication } from '../data/publicationsData';
import { downloadPublicationPdf } from '../utils/pdfGenerator';

function toDownloadablePublication(article: PressArticle): Publication {
  return {
    id: article.id,
    title: article.title,
    category: 'Research Papers',
    year: article.date,
    author: "Oluwakemi ('Kemi) Okenyodo",
    institution: article.outlet,
    pages: article.readTime,
    formatLabel: article.tag,
    summary: article.summary,
    abstract: [article.summary, article.pullQuote],
    keyTakeaways: article.keyTakeaways,
    previewPages: article.sections.map((section, idx) => ({
      pageNumber: `Section 0${idx + 1}`,
      heading: section.heading,
      body: section.paragraphs.join(' '),
    })),
  };
}

export const ResourceReaderPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [downloaded, setDownloaded] = useState(false);

  const article = PRESS_ARTICLES.find((item) => item.slug === slug);

  if (!article) {
    return <Navigate to="/resources" replace />;
  }

  const relatedArticles = PRESS_ARTICLES.filter((item) => item.slug !== article.slug);

  const proseSizeClass = {
    sm: 'text-sm sm:text-base leading-relaxed',
    base: 'text-base sm:text-lg leading-relaxed',
    lg: 'text-lg sm:text-xl leading-loose',
  }[fontSize];

  const handleDownloadBrief = () => {
    downloadPublicationPdf(toDownloadablePublication(article));
    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2600);
  };

  return (
    <div className="min-h-screen bg-paper text-charcoal flex flex-col font-sans">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Article Header */}
        <section className="bg-sand/45 border-b border-ochre/25 py-10 sm:py-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            {/* Breadcrumb Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-sans text-slate-warm">
                <Link
                  to="/"
                  className="hover:text-forest transition-colors inline-flex items-center gap-1.5 font-medium"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-ochre" />
                  <span>Home</span>
                </Link>
                <span aria-hidden="true" className="text-ochre">/</span>
                <Link to="/resources" className="hover:text-forest transition-colors font-medium">
                  Resources
                </Link>
                <span aria-hidden="true" className="text-ochre">/</span>
                <span className="text-forest font-semibold">{article.category}</span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-sans text-slate-warm tabular-nums">
                <Clock className="w-3.5 h-3.5 text-ochre" />
                <span>{article.readTime}</span>
              </span>
            </div>

            {/* Metadata Line */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans">
              <span className="inline-flex items-center gap-1.5 font-semibold text-terracotta uppercase tracking-[0.08em]">
                {article.category === 'Keynotes & Panels' ? (
                  <Mic className="w-3.5 h-3.5 text-ochre shrink-0" />
                ) : (
                  <Newspaper className="w-3.5 h-3.5 text-ochre shrink-0" />
                )}
                <span>{article.tag}</span>
              </span>
              <span aria-hidden="true" className="text-ochre">·</span>
              <span className="font-semibold text-forest">{article.outlet}</span>
              <span aria-hidden="true" className="text-ochre">·</span>
              <span className="uppercase tracking-[0.06em] text-slate-warm tabular-nums">
                {article.date}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold text-forest leading-[1.12] tracking-tight text-balance">
              {article.title}
            </h1>

            <p className="font-sans text-base sm:text-lg text-slate-warm leading-relaxed max-w-3xl">
              {article.summary}
            </p>

            {/* Reading Action Controls */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-ochre/25">
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  tone="forest"
                  variant="primary"
                  size="sm"
                  onClick={handleDownloadBrief}
                  leftIcon={
                    downloaded ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />
                  }
                >
                  {downloaded ? 'Brief Downloaded' : 'Download Brief (PDF)'}
                </Button>

                {article.externalUrl && (
                  <Button
                    tone="forest"
                    variant="outline"
                    size="sm"
                    href={article.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
                  >
                    {article.externalLabel || 'Original Source'}
                  </Button>
                )}
              </div>

              {/* Font Size Reader Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <span className="text-[11px] font-sans uppercase tracking-[0.08em] text-slate-warm">
                  Text Size
                </span>
                <div className="inline-flex items-center rounded-md border border-ochre/35 bg-paper p-0.5 text-xs">
                  {(
                    [
                      { id: 'sm', label: 'A-' },
                      { id: 'base', label: 'A' },
                      { id: 'lg', label: 'A+' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFontSize(opt.id)}
                      className={`px-2.5 py-1 rounded-xs font-sans font-semibold transition-colors cursor-pointer ${
                        fontSize === opt.id
                          ? 'bg-forest text-paper'
                          : 'text-slate-warm hover:text-forest'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width Editorial Visual + Reading Body */}
        <article className="py-12 sm:py-16 bg-paper border-b border-ochre/25">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Hero Image */}
            <figure className="space-y-2.5">
              <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-ochre/35 bg-sand">
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="text-xs font-sans text-slate-warm flex flex-wrap items-center justify-between gap-2">
                <span>{article.outlet}</span>
                <span className="uppercase tracking-[0.06em] tabular-nums">{article.date}</span>
              </figcaption>
            </figure>

            {/* Editorial Reading Column */}
            <div className="max-w-3xl mx-auto space-y-10">
              {/* Pull Quote */}
              <blockquote className="py-6 border-y border-ochre/45">
                <p className="font-serif italic text-xl sm:text-2xl text-forest leading-snug">
                  “{article.pullQuote}”
                </p>
              </blockquote>

              {/* Structured Sections */}
              <div className="space-y-8">
                {article.sections.map((section) => (
                  <section key={section.heading} className="space-y-4">
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest leading-snug">
                      {section.heading}
                    </h2>
                    <div className={`space-y-4 font-sans text-charcoal/90 ${proseSizeClass}`}>
                      {section.paragraphs.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              {/* Key Takeaways Box */}
              <div className="bg-sand border border-ochre/35 rounded-lg p-6 sm:p-8 space-y-4">
                <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                  Key Takeaways
                </p>
                <ul className="space-y-3 text-sm sm:text-base font-sans text-charcoal/90 leading-relaxed">
                  {article.keyTakeaways.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="font-serif text-lg font-semibold text-terracotta leading-none mt-0.5 tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Citation & Attribution */}
              <div className="pt-6 border-t border-ochre/25 space-y-2">
                <p className="text-[11px] font-sans font-semibold text-forest uppercase tracking-[0.12em]">
                  Reference &amp; Attribution
                </p>
                <p className="text-xs sm:text-sm font-sans text-slate-warm leading-relaxed">
                  {article.citation}
                </p>
              </div>
            </div>
          </div>
        </article>

        {/* Continue Reading + Full Archive CTA */}
        <section className="py-14 sm:py-20 bg-sand/45">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-sans font-semibold text-terracotta uppercase tracking-[0.12em]">
                  Continue Reading
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                  More Selected Press &amp; Briefings
                </h2>
              </div>

              <Button
                tone="forest"
                variant="primary"
                size="sm"
                to="/resources"
                leftIcon={<Library className="w-3.5 h-3.5" />}
                rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              >
                View All Resources
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map((item) => (
                <article
                  key={item.slug}
                  className="group bg-paper border border-ochre/35 rounded-lg overflow-hidden flex flex-col transition-[border-color,transform,box-shadow] duration-200 hover:border-ochre/80 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(26,58,42,0.14)]"
                >
                  <Link
                    to={`/resources/${item.slug}`}
                    className="block aspect-[16/9] w-full overflow-hidden bg-sand border-b border-ochre/20"
                  >
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-[11px] font-sans font-semibold text-terracotta uppercase tracking-[0.06em]">
                        {item.outlet} · {item.date}
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-charcoal leading-snug group-hover:text-forest transition-colors">
                        <Link to={`/resources/${item.slug}`}>{item.title}</Link>
                      </h3>
                    </div>

                    <Link
                      to={`/resources/${item.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-forest hover:text-terracotta transition-colors"
                    >
                      <span>Read Resource</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
