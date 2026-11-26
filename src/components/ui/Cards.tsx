import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, FileText } from 'lucide-react';
import { Button } from './Button';

export interface ResourceCardProps {
  category: string;
  year: string;
  readTime: string;
  title: string;
  summary: string;
  institution?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  category,
  year,
  readTime,
  title,
  summary,
  institution,
  actionLabel = 'Read Publication',
  actionTo,
  onAction,
}) => {
  const actionClasses =
    'group inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-forest-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-xs';

  return (
    <article className="bg-sand border border-ochre/35 rounded-lg p-6 sm:p-7 flex flex-col justify-between gap-5 transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/75 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(26,58,42,0.16)]">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-sans text-slate-warm">
          <span className="font-semibold text-forest">{category}</span>
          <span aria-hidden="true" className="text-ochre">·</span>
          <span className="tabular-nums">{year}</span>
          <span aria-hidden="true" className="text-ochre">·</span>
          <span>{readTime}</span>
        </div>

        <h3 className="font-serif text-2xl font-semibold text-forest leading-snug text-balance">
          {title}
        </h3>

        <p className="font-sans text-sm text-charcoal/85 leading-relaxed">
          {summary}
        </p>
      </div>

      <div className="pt-4 border-t border-ochre/25 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-warm truncate">
          <FileText className="w-3.5 h-3.5 text-ochre shrink-0" />
          <span className="truncate">{institution ?? 'Policy Archive'}</span>
        </div>

        {actionTo ? (
          <Link to={actionTo} className={actionClasses}>
            <span className="group-hover:underline underline-offset-4 decoration-ochre">{actionLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        ) : (
          <button type="button" onClick={onAction} className={actionClasses}>
            <span className="group-hover:underline underline-offset-4 decoration-ochre">{actionLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        )}
      </div>
    </article>
  );
};

export interface BookCardProps {
  editionLabel: string;
  title: string;
  subtitle: string;
  price: string;
  coverUrl?: string;
  meta: string[];
  primaryLabel?: string;
  secondaryLabel?: string;
  primaryTo?: string;
  secondaryTo?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
}

export const BookCard: React.FC<BookCardProps> = ({
  editionLabel,
  title,
  subtitle,
  price,
  coverUrl,
  meta,
  primaryLabel = 'Order Edition',
  secondaryLabel = 'Read Excerpt',
  primaryTo,
  secondaryTo,
  onPrimaryAction,
  onSecondaryAction,
}) => {
  return (
    <article className="bg-paper border border-ochre/45 rounded-lg p-6 sm:p-7 flex flex-col sm:flex-row gap-6 items-stretch transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ochre/80 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(164,86,48,0.18)]">
      <div className="w-full sm:w-36 shrink-0 rounded-md bg-sand border border-ochre/25 flex items-center justify-center p-3 overflow-hidden">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={title}
            referrerPolicy="no-referrer"
            className="w-full h-44 sm:h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-2 py-8 px-3">
            <BookOpen className="w-6 h-6 text-terracotta" />
            <span className="font-serif text-sm font-semibold text-charcoal leading-tight">
              {title}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col justify-between gap-5 min-w-0">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-sans font-semibold text-terracotta">
              {editionLabel}
            </span>
            <span className="font-serif text-xl font-semibold text-charcoal tabular-nums">
              {price}
            </span>
          </div>

          <h3 className="font-serif text-2xl font-semibold text-charcoal leading-snug text-balance">
            {title}
          </h3>

          <p className="font-sans text-sm text-slate-warm leading-relaxed">
            {subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-slate-warm">
            {meta.map((item, idx) => (
              <React.Fragment key={item}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-ochre">·</span>
                )}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-ochre/25">
          <Button
            tone="terracotta"
            variant="primary"
            size="sm"
            to={primaryTo}
            onClick={onPrimaryAction}
          >
            {primaryLabel}
          </Button>
          {(secondaryTo || onSecondaryAction) && (
            <Button
              tone="terracotta"
              variant="outline"
              size="sm"
              to={secondaryTo}
              onClick={onSecondaryAction}
            >
              {secondaryLabel}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
