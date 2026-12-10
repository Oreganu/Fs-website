import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/defaultContent';
import type { TranslationBundle } from '../data/translations';
import type { EventItem, Language, SiteSettings } from '../types/club';
import { formatDateForLanguage, getLocalizedField } from '../utils/clubLogic';

interface HeroSectionProps {
  t: TranslationBundle['hero'];
  language: Language;
  settings: SiteSettings;
  nextEvent: EventItem | null;
  onJoinClick: () => void;
}

export function HeroSection({
  t,
  language,
  settings,
  nextEvent,
  onJoinClick,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const nextEventTitle = nextEvent
    ? `${formatDateForLanguage(nextEvent.date, language)} · ${getLocalizedField(
        nextEvent as unknown as Record<string, unknown>,
        'title',
        language,
      )}`
    : t.statNextFallback;

  return (
    <section id="top" className="pt-8 pb-12 sm:pt-12 sm:pb-16">
      <div className="max-w-7xl mx-auto px-6">
        {/* Main Editorial Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B24] dark:text-[#E0525C]">
                {t.kicker}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl xl:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#1A1816] dark:text-[#F5F1EB] [text-wrap:balance]">
                {t.headline}
              </h1>
              <p className="text-base sm:text-lg text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed max-w-xl">
                {t.subtitle}
              </p>
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onJoinClick}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#9E1B24] text-white text-sm font-semibold rounded-lg hover:bg-[#82151D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24]"
              >
                <span>{t.primaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href="#events"
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-[#1A1816] dark:text-[#F5F1EB] bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:border-[#9E1B24]/40 dark:hover:border-[#E0525C]/50 hover:text-[#9E1B24] dark:hover:text-[#E0525C] transition-colors whitespace-nowrap shrink-0"
              >
                {t.secondaryCta}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] rounded-xl overflow-hidden border border-[#E4DDD3] dark:border-[#332D27] bg-[#F1EDE6] dark:bg-[#25211D]">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="FA Fra Filip Grabovac Bühnenauftritt in kroatischen Volkstrachten"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F1EDE6] to-[#E4DDD3] dark:from-[#25211D] dark:to-[#1D1A17]">
                  <span className="font-serif text-3xl font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                    FA Fra Filip Grabovac
                  </span>
                  <span className="text-sm text-[#5C554E] dark:text-[#B5ACA3] mt-2">
                    Folklore · Tracht · Tambura
                  </span>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Operational Utility Strip */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E4DDD3] dark:divide-[#332D27]">
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C554E] dark:text-[#B5ACA3] uppercase tracking-wider">
              {t.statFoundedLabel}
            </p>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
              {t.statFoundedValue}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C554E] dark:text-[#B5ACA3] uppercase tracking-wider">
              {t.statLocationLabel}
            </p>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] truncate">
              {settings.city}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C554E] dark:text-[#B5ACA3] uppercase tracking-wider">
              {t.statGroupsLabel}
            </p>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
              {t.statGroupsValue}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C554E] dark:text-[#B5ACA3] uppercase tracking-wider">
              {t.statNextLabel}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-[#9E1B24] dark:text-[#E0525C] line-clamp-2 leading-snug tabular-nums">
              {nextEventTitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
