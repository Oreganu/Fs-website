import { ArrowRight } from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type { BoardStatistics, InquiryGroup } from '../types/club';

interface BoardOverviewTabProps {
  t: TranslationBundle['board'];
  joinGroups: TranslationBundle['join']['groups'];
  stats: BoardStatistics;
  canViewMembers: boolean;
  canViewInquiries: boolean;
  canManageAccess: boolean;
  onOpenMembersTab?: () => void;
}

const INQUIRY_GROUPS: InquiryGroup[] = ['children', 'youth', 'adults', 'tambura', 'general'];

export function BoardOverviewTab({
  t,
  joinGroups,
  stats,
  canViewMembers,
  canViewInquiries,
  canManageAccess,
  onOpenMembersTab,
}: BoardOverviewTabProps) {
  const maxGroupCount = Math.max(
    1,
    ...INQUIRY_GROUPS.map((g) => {
      const mCount = canViewMembers && g !== 'general' ? stats.membersByGroup[g] : 0;
      const iCount = canViewInquiries ? stats.inquiriesByGroup[g] : 0;
      return Math.max(mCount, iCount);
    }),
  );

  const maxStatusCount = Math.max(
    1,
    stats.inquiriesByStatus.new,
    stats.inquiriesByStatus.contacted,
    stats.inquiriesByStatus.resolved,
  );

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl flex flex-col justify-between gap-2">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
              {t.overview.totalMembersTitle}
            </p>
            <p className="font-serif text-3xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
              {canViewMembers ? stats.activeMembers : '—'}
            </p>
            <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
              {t.overview.activeMembersSub}: {canViewMembers ? stats.totalMembers : '—'} ·{' '}
              {t.overview.passiveLabel}: {canViewMembers ? stats.passiveMembers : '—'}
            </p>
          </div>

          {canViewMembers && onOpenMembersTab && (
            <button
              type="button"
              onClick={onOpenMembersTab}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E1B24] dark:text-[#E0525C] hover:underline w-fit cursor-pointer"
            >
              <span>{t.overview.openMembersTabBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-1.5">
          <p className="text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
            {t.overview.boardTeamTitle}
          </p>
          <p className="font-serif text-3xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
            {canManageAccess ? stats.boardTeamCount : '—'}
          </p>
          <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3]">{t.overview.boardTeamSub}</p>
        </div>

        <div className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-1.5">
          <p className="text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
            {t.overview.registrationsTitle}
          </p>
          <p className="font-serif text-3xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
            {canViewInquiries ? stats.totalInquiries : '—'}
          </p>
          <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
            {t.overview.trialsSub}: {canViewInquiries ? stats.trialInquiries : '—'} ·{' '}
            {t.overview.contactsLabel}: {canViewInquiries ? stats.contactInquiries : '—'}
          </p>
        </div>

        <div className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-1.5">
          <p className="text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
            {t.overview.openInquiriesTitle}
          </p>
          <p className="font-serif text-3xl font-semibold text-[#9E1B24] dark:text-[#E0525C] tabular-nums">
            {canViewInquiries ? stats.openInquiries : '—'}
          </p>
          <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
            {t.overview.resolutionRateSub}: {canViewInquiries ? `${stats.resolutionRatePct}%` : '—'}
          </p>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Section Breakdown */}
        <div className="p-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
              {t.overview.byGroupHeading}
            </h3>
            {canViewMembers && onOpenMembersTab && (
              <button
                type="button"
                onClick={onOpenMembersTab}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E1B24] dark:text-[#E0525C] hover:underline cursor-pointer"
              >
                <span>{t.tabs.members}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="space-y-3">
            {INQUIRY_GROUPS.filter((g) => g !== 'general' || canViewInquiries).map((g) => {
              const memberCount = canViewMembers && g !== 'general' ? stats.membersByGroup[g] : 0;
              const inquiryCount = canViewInquiries ? stats.inquiriesByGroup[g] : 0;
              const memberPct = Math.round((memberCount / maxGroupCount) * 100);
              const inquiryPct = Math.round((inquiryCount / maxGroupCount) * 100);

              return (
                <div key={g} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-[#1A1816] dark:text-[#F5F1EB] truncate">
                      {joinGroups[g]}
                    </span>
                    <span className="text-[#5C554E] dark:text-[#B5ACA3] tabular-nums whitespace-nowrap shrink-0">
                      {canViewMembers && g !== 'general' && (
                        <>
                          <strong className="text-[#1A1816] dark:text-[#F5F1EB]">
                            {memberCount}
                          </strong>{' '}
                          {t.overview.membersColLabel}
                          {canViewInquiries ? ' · ' : ''}
                        </>
                      )}
                      {canViewInquiries && (
                        <>
                          <strong className="text-[#9E1B24] dark:text-[#E0525C]">
                            {inquiryCount}
                          </strong>{' '}
                          {t.overview.inquiriesColLabel}
                        </>
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {canViewMembers && g !== 'general' ? (
                      <div className="h-1.5 rounded-full bg-[#FAF8F5] dark:bg-[#141210] overflow-hidden border border-[#E4DDD3]/70 dark:border-[#332D27]/70">
                        <div
                          className="h-full bg-[#1A1816] dark:bg-[#D6CFC6] transition-all duration-200"
                          style={{ width: `${memberPct}%` }}
                        />
                      </div>
                    ) : (
                      <div className="h-1.5" />
                    )}
                    {canViewInquiries && (
                      <div className="h-1.5 rounded-full bg-[#FAF8F5] dark:bg-[#141210] overflow-hidden border border-[#E4DDD3]/70 dark:border-[#332D27]/70">
                        <div
                          className="h-full bg-[#9E1B24] dark:bg-[#E0525C] transition-all duration-200"
                          style={{ width: `${inquiryPct}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status, Languages & Content Summary */}
        <div className="p-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-5">
          {canViewInquiries && (
            <>
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                    {t.overview.statusBreakdownHeading}
                  </h3>
                  <span className="text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
                    {t.overview.repliedCountLabel}: {stats.repliedInquiries} /{' '}
                    {stats.totalInquiries}
                  </span>
                </div>

                <div className="space-y-2">
                  {(['new', 'contacted', 'resolved'] as const).map((statusKey) => {
                    const count = stats.inquiriesByStatus[statusKey];
                    const widthPct = Math.round((count / maxStatusCount) * 100);
                    const barColor =
                      statusKey === 'resolved'
                        ? 'bg-[#14532D] dark:bg-[#34D399]'
                        : statusKey === 'contacted'
                          ? 'bg-[#B45309] dark:bg-[#FBBF24]'
                          : 'bg-[#9E1B24] dark:bg-[#E0525C]';

                    return (
                      <div key={statusKey} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                            {t.statusLabels[statusKey]}
                          </span>
                          <span className="tabular-nums text-[#5C554E] dark:text-[#B5ACA3]">
                            {count}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#FAF8F5] dark:bg-[#141210] overflow-hidden border border-[#E4DDD3]/70 dark:border-[#332D27]/70">
                          <div
                            className={`h-full ${barColor} transition-all duration-200`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#E4DDD3] dark:border-[#332D27] pt-4 space-y-2">
                <p className="text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
                  {t.overview.languageBreakdownHeading}
                </p>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {(['de', 'hr', 'en'] as const).map((langKey) => (
                    <div
                      key={langKey}
                      className="py-2 px-3 bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg"
                    >
                      <p className="text-[11px] font-semibold uppercase text-[#5C554E] dark:text-[#B5ACA3]">
                        {langKey}
                      </p>
                      <p className="font-serif text-lg font-semibold text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
                        {stats.inquiriesByLanguage[langKey]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <div
            className={`${canViewInquiries ? 'border-t border-[#E4DDD3] dark:border-[#332D27] pt-4' : ''} space-y-2`}
          >
            <p className="text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
              {t.overview.contentSummaryHeading}
            </p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="py-2 px-3 bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg">
                <p className="text-[11px] text-[#5C554E] dark:text-[#B5ACA3]">
                  {t.overview.eventsPublished}
                </p>
                <p className="font-serif text-lg font-semibold text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
                  {stats.publishedEvents}/{stats.totalEvents}
                </p>
              </div>
              <div className="py-2 px-3 bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg">
                <p className="text-[11px] text-[#5C554E] dark:text-[#B5ACA3]">
                  {t.overview.newsPublished}
                </p>
                <p className="font-serif text-lg font-semibold text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
                  {stats.publishedNews}/{stats.totalNews}
                </p>
              </div>
              <div className="py-2 px-3 bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg">
                <p className="text-[11px] text-[#5C554E] dark:text-[#B5ACA3]">
                  {t.overview.galleryPublished}
                </p>
                <p className="font-serif text-lg font-semibold text-[#1A1816] dark:text-[#F5F1EB] tabular-nums">
                  {stats.publishedGallery}/{stats.totalGallery}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
