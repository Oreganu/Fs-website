import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DANCE_GROUPS, HERITAGE_IMAGE } from '../data/defaultContent';
import type { TranslationBundle } from '../data/translations';
import type { InquiryGroup, Language } from '../types/club';

interface AboutAndGroupsSectionProps {
  t: TranslationBundle['about'];
  language: Language;
  onSelectGroupForTrial: (group: InquiryGroup) => void;
}

export function AboutAndGroupsSection({
  t,
  language,
  onSelectGroupForTrial,
}: AboutAndGroupsSectionProps) {
  const [activeGroupId, setActiveGroupId] = useState<'children' | 'youth' | 'adults'>('youth');
  const [heritageImgError, setHeritageImgError] = useState(false);
  const [groupImgError, setGroupImgError] = useState(false);

  const activeGroup = DANCE_GROUPS.find((g) => g.id === activeGroupId) || DANCE_GROUPS[0];
  const suffix = language === 'de' ? 'De' : language === 'hr' ? 'Hr' : 'En';

  const groupName = activeGroup[`name${suffix}`];
  const groupAge = activeGroup[`ageRange${suffix}`];
  const groupSchedule = activeGroup[`schedule${suffix}`];
  const groupDesc = activeGroup[`description${suffix}`];
  const groupRepertoire = activeGroup[`repertoire${suffix}`];

  return (
    <section id="about" className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Editorial Heritage & Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E1B24] dark:text-[#E0525C]">
                {t.sectionKicker}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] leading-tight [text-wrap:balance]">
                {t.title}
              </h2>
            </div>

            <p className="text-lg text-[#1A1816]/90 dark:text-[#F5F1EB]/90 leading-relaxed font-medium max-w-2xl">
              {t.lead}
            </p>

            <div className="space-y-4 text-[15px] sm:text-base text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed max-w-2xl">
              <p className="first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:text-[#9E1B24] dark:first-letter:text-[#E0525C] first-letter:float-left first-letter:mr-3 first-letter:leading-none">
                {t.storyP1}
              </p>
              <p>{t.storyP2}</p>
            </div>

            {/* Namesake Editorial Block */}
            <div className="pt-4 border-t border-[#E4DDD3] dark:border-[#332D27]">
              <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                {t.namesakeTitle}
              </h3>
              <p className="mt-2 text-sm sm:text-[15px] text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed max-w-2xl">
                {t.namesakeText}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="space-y-2.5">
              <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#E4DDD3] dark:border-[#332D27] bg-[#F1EDE6] dark:bg-[#25211D]">
                {!heritageImgError ? (
                  <img
                    src={HERITAGE_IMAGE}
                    alt={t.figureCaption}
                    referrerPolicy="no-referrer"
                    onError={() => setHeritageImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-center bg-[#F1EDE6] dark:bg-[#25211D]">
                    <span className="font-serif text-2xl text-[#9E1B24] dark:text-[#E0525C]">
                      Fra Filip Grabovac · 1697–1749
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="text-xs font-serif italic text-[#5C554E] dark:text-[#B5ACA3]">
                {t.figureCaption}
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Interactive Dance Groups Section */}
        <div id="groups" className="pt-10 border-t border-[#E4DDD3] dark:border-[#332D27] space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] [text-wrap:balance]">
                {t.groupsTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#5C554E] dark:text-[#B5ACA3]">
                {t.groupsSubtitle}
              </p>
            </div>

            {/* Interactive Segmented Control */}
            <div
              role="tablist"
              aria-label={t.groupsTitle}
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F1EDE6] dark:bg-[#25211D] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg self-start"
            >
              {DANCE_GROUPS.map((group) => {
                const isSelected = group.id === activeGroupId;
                const shortTitle = group[`name${suffix}`].split(' (')[0];
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setActiveGroupId(group.id);
                      setGroupImgError(false);
                    }}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E1B24] ${
                      isSelected
                        ? 'bg-white dark:bg-[#1D1A17] text-[#9E1B24] dark:text-[#E0525C] shadow-xs'
                        : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                    }`}
                  >
                    {shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Group Detail Panel */}
          <div className="bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 bg-[#F1EDE6] dark:bg-[#25211D] min-h-[240px]">
              {!groupImgError ? (
                <img
                  src={activeGroup.imageUrl}
                  alt={groupName}
                  referrerPolicy="no-referrer"
                  onError={() => setGroupImgError(true)}
                  className="w-full h-full object-cover lg:h-full"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-center">
                  <span className="font-serif text-2xl text-[#9E1B24] dark:text-[#E0525C]">
                    {groupName}
                  </span>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C554E] dark:text-[#B5ACA3]">
                  <span className="font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                    {groupAge}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{groupSchedule}</span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                  {groupName}
                </h3>

                <p className="text-[15px] sm:text-base text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                  {groupDesc}
                </p>

                <div className="pt-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3] mb-2">
                    {t.repertoireLabel}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm text-[#1A1816] dark:text-[#F5F1EB]">
                    {groupRepertoire.map((rep) => (
                      <li
                        key={rep}
                        className="py-2 px-3 bg-[#FAF8F5] dark:bg-[#25211D] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg"
                      >
                        {rep}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E4DDD3] dark:border-[#332D27] flex items-center justify-between flex-wrap gap-4">
                <div className="text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
                  <span className="font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                    {t.scheduleLabel}:{' '}
                  </span>
                  {groupSchedule}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectGroupForTrial(activeGroup.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.bookGroupTrial}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
