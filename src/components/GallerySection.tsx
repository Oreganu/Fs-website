import { useEffect, useState } from 'react';
import { Expand, X } from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type { GalleryCategory, GalleryItem, Language } from '../types/club';
import { filterGalleryItems, getLocalizedField } from '../utils/clubLogic';

interface GallerySectionProps {
  t: TranslationBundle['gallery'];
  language: Language;
  items: GalleryItem[];
}

const GALLERY_FILTERS: (GalleryCategory | 'all')[] = ['all', 'stage', 'costumes', 'rehearsal'];

export function GallerySection({ t, language, items }: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory | 'all'>('all');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleItems = filterGalleryItems(items, activeCategory, false);

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem]);

  return (
    <section
      id="gallery"
      className="py-16 sm:py-20 bg-[#F1EDE6]/55 dark:bg-[#191614] border-y border-[#E4DDD3] dark:border-[#332D27]"
    >
      <div className="max-w-7xl mx-auto px-6 space-y-10">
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

          <div
            role="tablist"
            aria-label={t.title}
            className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg self-start"
          >
            {GALLERY_FILTERS.map((cat) => {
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
                      ? 'bg-[#9E1B24] text-white'
                      : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                  }`}
                >
                  {t.filters[cat]}
                </button>
              );
            })}
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="p-8 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl text-sm text-[#5C554E] dark:text-[#B5ACA3]">
            {t.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleItems.map((item, idx) => {
              const title = getLocalizedField(
                item as unknown as Record<string, unknown>,
                'title',
                language,
              );
              const caption = getLocalizedField(
                item as unknown as Record<string, unknown>,
                'caption',
                language,
              );
              const isLead = idx === 0 && visibleItems.length >= 4;
              const imgFailed = failedImages[item.id];

              return (
                <article
                  key={item.id}
                  className={`bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl overflow-hidden flex flex-col ${
                    isLead ? 'md:col-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    aria-label={`${t.openLightbox}: ${title}`}
                    className={`group relative w-full overflow-hidden bg-[#F1EDE6] dark:bg-[#25211D] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24] ${
                      isLead ? 'h-64 sm:h-80' : 'h-64 sm:h-80'
                    }`}
                  >
                    {!imgFailed ? (
                      <img
                        src={item.imageUrl}
                        alt={title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6 text-center">
                        <span className="font-serif text-xl text-[#9E1B24] dark:text-[#E0525C]">
                          {title}
                        </span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/95 dark:bg-[#1D1A17]/95 text-[#1A1816] dark:text-[#F5F1EB] text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      {t.openLightbox}
                    </span>
                  </button>

                  <div className="p-5 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] dark:text-[#B5ACA3]">
                      <span className="font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                        {t.filters[item.category]}
                      </span>
                      {item.region && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.region}</span>
                        </>
                      )}
                      {item.year && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.year}</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                      {title}
                    </h3>
                    {caption && (
                      <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                        {caption}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={getLocalizedField(
            selectedItem as unknown as Record<string, unknown>,
            'title',
            language,
          )}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#FAF8F5] dark:bg-[#141210] rounded-xl overflow-hidden border border-[#E4DDD3] dark:border-[#332D27] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-white dark:bg-[#1D1A17] border-b border-[#E4DDD3] dark:border-[#332D27]">
              <div className="flex items-center gap-2 text-xs text-[#5C554E] dark:text-[#B5ACA3] truncate">
                <span className="font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                  {t.filters[selectedItem.category]}
                </span>
                {selectedItem.region && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.regionLabel}: {selectedItem.region}
                    </span>
                  </>
                )}
                {selectedItem.year && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {t.yearLabel}: {selectedItem.year}
                    </span>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label={t.closeLightbox}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] hover:bg-[#F1EDE6] dark:hover:bg-[#25211D] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#1A1816] max-h-[65vh] flex items-center justify-center overflow-hidden">
              <img
                src={selectedItem.imageUrl}
                alt={getLocalizedField(
                  selectedItem as unknown as Record<string, unknown>,
                  'title',
                  language,
                )}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>

            <div className="p-6 bg-white dark:bg-[#1D1A17] space-y-1.5">
              <h3 className="font-serif text-2xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                {getLocalizedField(
                  selectedItem as unknown as Record<string, unknown>,
                  'title',
                  language,
                )}
              </h3>
              <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                {getLocalizedField(
                  selectedItem as unknown as Record<string, unknown>,
                  'caption',
                  language,
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
