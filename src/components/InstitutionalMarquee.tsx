import React from 'react';

interface PartnerLogoItem {
  id: string;
  label: string;
  logoUrl: string;
  sizeClass?: string;
}

const INSTITUTIONAL_PARTNERS: PartnerLogoItem[] = [
  {
    id: 'undp',
    label: 'UNDP — United Nations Development Programme',
    logoUrl: '/images/partners/undp.png',
    sizeClass: 'h-10 sm:h-11',
  },
  {
    id: 'british-high-commission',
    label: 'British High Commission',
    logoUrl: '/images/partners/british-high-commission.png',
    sizeClass: 'h-11 sm:h-13',
  },
  {
    id: 'european-union',
    label: 'European Union',
    logoUrl: '/images/partners/european-union.png',
    sizeClass: 'h-10 sm:h-12',
  },
  {
    id: 'world-bank',
    label: 'The World Bank',
    logoUrl: '/images/partners/world-bank.png',
    sizeClass: 'h-10 sm:h-12',
  },
  {
    id: 'pwan',
    label: 'Partners West Africa Nigeria (PWAN)',
    logoUrl: '/images/partners/pwan.png',
    sizeClass: 'h-8 sm:h-9',
  },
  {
    id: 'yaradua-foundation',
    label: "Shehu Musa Yar'Adua Foundation",
    logoUrl: '/images/partners/yaradua-foundation.png',
    sizeClass: 'h-11 sm:h-13',
  },
  {
    id: 'cleen-foundation',
    label: 'CLEEN Foundation',
    logoUrl: '/images/partners/cleen-foundation.png',
    sizeClass: 'h-9 sm:h-11',
  },
  {
    id: 'africa-center-strategic-studies',
    label: 'Africa Center for Strategic Studies',
    logoUrl: '/images/partners/africa-center.png',
    sizeClass: 'h-8 sm:h-9',
  },
];

export const InstitutionalMarquee: React.FC = () => {
  return (
    <div
      aria-label="Institutional partners and engagements"
      className="relative z-10 border-t border-ochre/25 bg-[#F6F2E9] py-5 sm:py-6"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4 flex items-center justify-between gap-4">
        <p className="text-[10px] sm:text-[11px] font-sans font-semibold uppercase tracking-[0.18em] text-slate-warm/85">
          Institutional Engagements &amp; Advisory Partners
        </p>
        <span className="hidden sm:block h-px flex-1 bg-ochre/25" aria-hidden="true" />
      </div>

      <div className="marquee-wrapper relative overflow-hidden">
        {/* Soft edge fades matching #F6F2E9 */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 z-10 bg-gradient-to-r from-[#F6F2E9] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 z-10 bg-gradient-to-l from-[#F6F2E9] to-transparent" />

        <div className="animate-marquee items-center">
          {[0, 1].map((dupIdx) => (
            <div
              key={dupIdx}
              aria-hidden={dupIdx === 1}
              className="flex items-center shrink-0"
            >
              {INSTITUTIONAL_PARTNERS.map((partner) => (
                <div
                  key={`${dupIdx}-${partner.id}`}
                  title={partner.label}
                  className="flex items-center shrink-0"
                >
                  <div className="px-7 sm:px-10 py-1 flex items-center justify-center select-none">
                    <img
                      src={partner.logoUrl}
                      alt={partner.label}
                      loading="lazy"
                      draggable={false}
                      className={`${partner.sizeClass ?? 'h-10 sm:h-12'} w-auto max-w-[180px] sm:max-w-[210px] object-contain opacity-90 hover:opacity-100 transition-opacity duration-200`}
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-6 w-px bg-ochre/30 shrink-0"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
