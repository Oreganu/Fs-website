import { useState } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type { EventCategory, EventItem, Language, NewsItem } from '../types/club';
import {
  filterAndSortEvents,
  filterAndSortNews,
  formatDateForLanguage,
  getLocalizedField,
} from '../utils/clubLogic';

interface EventsAndNewsSectionProps {
  t: TranslationBundle['events'];
  language: Language;
  events: EventItem[];
  news: NewsItem[];
  loading: boolean;
}

const EVENT_FILTERS: (EventCategory | 'all')[] = [
  'all',
  'performance',
  'festival',
  'rehearsal',
  'celebration',
];

export function EventsAndNewsSection({
  t,
  language,
  events,
  news,
  loading,
}: EventsAndNewsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<EventCategory | 'all'>('all');

  const visibleEvents = filterAndSortEvents(events, activeCategory, false);
  const visibleNews = filterAndSortNews(news, false);

  return (
    <section id="events" className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B24] dark:text-[#E0525C]">
              {t.sectionKicker}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] [text-wrap:balance]">
              {t.title}
            </h2>
            <p className="text-sm sm:text-base text-[#5C554E] dark:text-[#B5ACA3]">{t.subtitle}</p>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label={t.title}
            className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EDE6] dark:bg-[#25211D] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg self-start"
          >
            {EVENT_FILTERS.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-[#1D1A17] text-[#9E1B24] dark:text-[#E0525C] shadow-xs'
                      : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                  }`}
                >
                  {t.filters[cat]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Events List (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {loading ? (
              <div className="p-8 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl text-sm text-[#5C554E] dark:text-[#B5ACA3]">
                {t.loading}
              </div>
            ) : visibleEvents.length === 0 ? (
              <div className="p-8 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl text-sm text-[#5C554E] dark:text-[#B5ACA3]">
                {t.empty}
              </div>
            ) : (
              visibleEvents.map((ev) => {
                const title = getLocalizedField(
                  ev as unknown as Record<string, unknown>,
                  'title',
                  language,
                );
                const desc = getLocalizedField(
                  ev as unknown as Record<string, unknown>,
                  'description',
                  language,
                );
                return (
                  <article
                    key={ev.id}
                    className="p-6 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-2.5 hover:border-[#9E1B24]/35 dark:hover:border-[#E0525C]/45 transition-colors"
                  >
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5C554E] dark:text-[#B5ACA3]">
                      <span className="font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                        {t.filters[ev.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums font-medium text-[#1A1816] dark:text-[#F5F1EB]">
                        <Calendar
                          className="w-3.5 h-3.5 text-[#9E1B24] dark:text-[#E0525C]"
                          aria-hidden="true"
                        />
                        {formatDateForLanguage(ev.date, language)}
                        {ev.time ? ` · ${ev.time}` : ''}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin
                          className="w-3.5 h-3.5 text-[#5C554E] dark:text-[#B5ACA3]"
                          aria-hidden="true"
                        />
                        {ev.location}
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                      {title}
                    </h3>
                    {desc && (
                      <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                        {desc}
                      </p>
                    )}
                  </article>
                );
              })
            )}
          </div>

          {/* Ensemble News Column (5 cols) */}
          <aside className="lg:col-span-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-6 space-y-5">
            <div className="pb-3 border-b border-[#E4DDD3] dark:border-[#332D27]">
              <h3 className="font-serif text-2xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                {t.newsTitle}
              </h3>
            </div>

            {visibleNews.length === 0 ? (
              <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3]">{t.newsEmpty}</p>
            ) : (
              <div className="divide-y divide-[#E4DDD3] dark:divide-[#332D27]">
                {visibleNews.map((item) => {
                  const title = getLocalizedField(
                    item as unknown as Record<string, unknown>,
                    'title',
                    language,
                  );
                  const summary = getLocalizedField(
                    item as unknown as Record<string, unknown>,
                    'summary',
                    language,
                  );
                  return (
                    <article key={item.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-[#5C554E] dark:text-[#B5ACA3]">
                        <span className="font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                          {t.newsCategories[item.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={item.date} className="tabular-nums">
                          {formatDateForLanguage(item.date, language)}
                        </time>
                      </div>
                      <h4 className="font-serif text-lg font-semibold text-[#1A1816] dark:text-[#F5F1EB] leading-snug">
                        {title}
                      </h4>
                      {summary && (
                        <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                          {summary}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
