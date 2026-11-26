import React, { useState } from 'react';
import { X, BookOpen, Download, ArrowRight } from 'lucide-react';
import { SAMPLE_CHAPTER_TEXT } from '../data/bookContent';
import { BookFormat } from '../types/book';
import { Button } from './ui/Button';

interface ExcerptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPreOrder: (format?: BookFormat) => void;
}

export const ExcerptModal: React.FC<ExcerptModalProps> = ({
  isOpen,
  onClose,
  onOpenPreOrder,
}) => {
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [readerTheme, setReaderTheme] = useState<'paper' | 'sand' | 'forest'>('paper');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const themeStyles = {
    paper: 'bg-paper text-charcoal border-ochre/35',
    sand: 'bg-sand text-charcoal border-ochre/45',
    forest: 'bg-forest text-paper border-ochre/35',
  };

  const textSizes = {
    sm: 'text-base leading-relaxed',
    base: 'text-lg sm:text-xl leading-relaxed',
    lg: 'text-xl sm:text-2xl leading-loose',
  };

  const handleDownloadSample = () => {
    const element = document.createElement('a');
    const file = new Blob(
      [
        `BUILT WITH THEM by Kemi Okenyodo\nOfficial Chapter 1 Preview Excerpt\n\n${SAMPLE_CHAPTER_TEXT.chapterTitle}\n${SAMPLE_CHAPTER_TEXT.epigraph}\n\n` +
          SAMPLE_CHAPTER_TEXT.content.join('\n\n') +
          `\n\n---\nOrder the complete book at: Built With Them Official Launch`,
      ],
      { type: 'text/plain' }
    );
    element.href = URL.createObjectURL(file);
    element.download = 'Built_With_Them_Chapter1_Preview.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const isDarkTheme = readerTheme === 'forest';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-3xl rounded-xl shadow-2xl border transition-colors flex flex-col max-h-[92vh] overflow-hidden ${themeStyles[readerTheme]}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Sticky Reader Header */}
        <div
          className={`p-4 sm:px-6 flex items-center justify-between border-b shrink-0 ${
            isDarkTheme
              ? 'border-paper/15 bg-[#142D21]'
              : readerTheme === 'sand'
              ? 'border-ochre/30 bg-[#EFE8DA]'
              : 'border-ochre/25 bg-sand/60'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className={`w-4 h-4 shrink-0 ${isDarkTheme ? 'text-ochre' : 'text-terracotta'}`} />
            <span className="font-serif text-sm sm:text-base font-semibold truncate">
              {SAMPLE_CHAPTER_TEXT.chapterTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Theme switcher */}
            <div
              className={`flex items-center rounded-md border p-0.5 text-xs ${
                isDarkTheme ? 'border-paper/20' : 'border-ochre/35'
              }`}
            >
              {(['paper', 'sand', 'forest'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setReaderTheme(mode)}
                  className={`px-2 py-1 rounded-xs transition-colors capitalize cursor-pointer ${
                    readerTheme === mode
                      ? isDarkTheme
                        ? 'bg-ochre text-forest font-semibold'
                        : 'bg-forest text-paper font-semibold'
                      : isDarkTheme
                      ? 'text-paper/75 hover:text-paper'
                      : 'text-slate-warm hover:text-charcoal'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Font size toggles */}
            <div
              className={`hidden sm:flex items-center rounded-md border p-0.5 text-xs ${
                isDarkTheme ? 'border-paper/20' : 'border-ochre/35'
              }`}
            >
              {(
                [
                  { id: 'sm', label: 'A-' },
                  { id: 'base', label: 'A' },
                  { id: 'lg', label: 'A+' },
                ] as const
              ).map((size) => (
                <button
                  key={size.id}
                  type="button"
                  onClick={() => setFontSize(size.id)}
                  className={`px-2 py-1 rounded-xs transition-colors cursor-pointer ${
                    fontSize === size.id
                      ? isDarkTheme
                        ? 'bg-paper/20 font-semibold text-paper'
                        : 'bg-ochre/25 font-semibold text-charcoal'
                      : isDarkTheme
                      ? 'text-paper/70 hover:text-paper'
                      : 'text-slate-warm hover:text-charcoal'
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                isDarkTheme ? 'text-paper/75 hover:text-paper' : 'text-slate-warm hover:text-charcoal'
              }`}
              aria-label="Close reader"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Reader Body */}
        <div className="p-6 sm:p-10 overflow-y-auto space-y-6 max-w-2xl mx-auto font-serif">
          <div
            className={`text-center space-y-2 border-b pb-6 font-sans ${
              isDarkTheme ? 'border-paper/15' : 'border-ochre/30'
            }`}
          >
            <span className={`text-xs font-semibold ${isDarkTheme ? 'text-ochre' : 'text-terracotta'}`}>
              {SAMPLE_CHAPTER_TEXT.part}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight">
              {SAMPLE_CHAPTER_TEXT.chapterTitle}
            </h1>
            <p className={`text-xs font-sans ${isDarkTheme ? 'text-paper/70' : 'text-slate-warm'}`}>
              Author: Kemi Okenyodo · Unabridged Opening Excerpt
            </p>
          </div>

          {/* Epigraph */}
          <blockquote
            className={`py-5 border-y my-6 ${
              isDarkTheme ? 'border-ochre/40' : 'border-ochre/50'
            }`}
          >
            <p className={`italic text-center text-lg sm:text-xl ${isDarkTheme ? 'text-ochre' : 'text-charcoal'}`}>
              {SAMPLE_CHAPTER_TEXT.epigraph}
            </p>
          </blockquote>

          {/* Chapter Paragraphs */}
          <div className={`space-y-5 font-serif ${textSizes[fontSize]}`}>
            {SAMPLE_CHAPTER_TEXT.content.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          {/* End of preview callout */}
          <div
            className={`my-10 p-6 rounded-xl border font-sans text-center space-y-3 ${
              isDarkTheme
                ? 'bg-[#142D21] border-ochre/35'
                : 'bg-sand border-ochre/40'
            }`}
          >
            <BookOpen className={`w-6 h-6 mx-auto ${isDarkTheme ? 'text-ochre' : 'text-terracotta'}`} />
            <h4 className="font-serif text-2xl font-semibold">
              Enjoyed this opening excerpt?
            </h4>
            <p className={`text-xs sm:text-sm max-w-md mx-auto leading-relaxed ${isDarkTheme ? 'text-paper/80' : 'text-slate-warm'}`}>
              Order the full book to uncover all six parts, including step-by-step facilitation frameworks, institutional charters, and frontline case studies.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                tone="terracotta"
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => {
                  onClose();
                  onOpenPreOrder('paperback');
                }}
              >
                Order Full Book
              </Button>

              <Button
                tone="forest"
                variant={isDarkTheme ? 'secondary' : 'outline'}
                size="sm"
                leftIcon={<Download className="w-3.5 h-3.5" />}
                onClick={handleDownloadSample}
              >
                {downloadSuccess ? 'Downloaded!' : 'Download Sample Text'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
