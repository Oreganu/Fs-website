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
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B24]">
                {t.kicker}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl xl:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-[#1A1816] [text-wrap:balance]">
                {t.headline}
              </h1>
              <p className="text-base sm:text-lg text-[#5C554E] leading-relaxed max-w-xl">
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
                className="inline-flex items-center px-5 py-3 text-sm font-semibold text-[#1A1816] bg-white border border-[#E4DDD3] rounded-lg hover:border-[#9E1B24]/40 hover:text-[#9E1B24] transition-colors whitespace-nowrap shrink-0"
              >
                {t.secondaryCta}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] rounded-xl overflow-hidden border border-[#E4DDD3] bg-[#F1EDE6]">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="FA Fra Filip Grabovac Bühnenauftritt in kroatischen Volkstrachten"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F1EDE6] to-[#E4DDD3]">
                  <span className="font-serif text-3xl font-semibold text-[#9E1B24]">
                    FA Fra Filip Grabovac
                  </span>
                  <span className="text-sm text-[#5C554E] mt-2">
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
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-[#E4DDD3] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E4DDD3]">
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C554E] uppercase tracking-wider">
              {t.statFoundedLabel}
            </p>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#1A1816] tabular-nums">
              {t.statFoundedValue}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C554E] uppercase tracking-wider">
              {t.statLocationLabel}
            </p>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#1A1816] truncate">
              {settings.city}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C554E] uppercase tracking-wider">
              {t.statGroupsLabel}
            </p>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#1A1816]">
              {t.statGroupsValue}
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs font-medium text-[#5C554E] uppercase tracking-wider">
              {t.statNextLabel}
            </p>
            <p className="mt-1.5 text-sm font-semibold text-[#9E1B24] line-clamp-2 leading-snug tabular-nums">
              {nextEventTitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
