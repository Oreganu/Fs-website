import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Mail,
  Reply,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type {
  ClubMemberGroup,
  InquiryFilterState,
  InquiryGroup,
  InquiryItem,
  InquirySortOption,
  InquiryStatus,
  InquiryType,
  Language,
  SiteSettings,
} from '../types/club';
import type { MailServiceStatus } from '../services/mailService';
import {
  buildDefaultReplyTemplate,
  buildInquiryReplyMailto,
  countInquiriesByOpenStatus,
  filterAndSortInquiries,
  formatDateForLanguage,
  getInquiryDeletionTimestamp,
  timestampToMillis,
} from '../utils/clubLogic';

interface BoardInquiriesTabProps {
  t: TranslationBundle['board'];
  joinGroups: TranslationBundle['join']['groups'];
  language: Language;
  settings: SiteSettings;
  inquiries: InquiryItem[];
  isSuperAdmin: boolean;
  allowedInquiryGroups: InquiryGroup[];
  manageableMemberGroups: ClubMemberGroup[];
  mailStatus: MailServiceStatus | null;
  onStatusChange: (id: string, status: InquiryStatus) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
  onSaveReply: (
    id: string,
    payload: { status: InquiryStatus; replySubject: string; replyMessage: string },
  ) => Promise<void>;
  onAdoptMember: (inq: InquiryItem) => Promise<void>;
}

const DEFAULT_FILTERS: InquiryFilterState = {
  search: '',
  status: 'all',
  type: 'all',
  group: 'all',
  sort: 'newest',
};

export function BoardInquiriesTab({
  t,
  joinGroups,
  language,
  settings,
  inquiries,
  isSuperAdmin,
  allowedInquiryGroups,
  manageableMemberGroups,
  mailStatus,
  onStatusChange,
  onDeleteInquiry,
  onSaveReply,
  onAdoptMember,
}: BoardInquiriesTabProps) {
  const [filters, setFilters] = useState<InquiryFilterState>(DEFAULT_FILTERS);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replySubject, setReplySubject] = useState('');
  const [replyMessage, setReplyMessage] = useState('');
  const [replyStatus, setReplyStatus] = useState<InquiryStatus>('contacted');
  const [replyBusy, setReplyBusy] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (filters.group !== 'all' && !allowedInquiryGroups.includes(filters.group)) {
      setFilters((prev) => ({ ...prev, group: 'all' }));
    }
  }, [allowedInquiryGroups, filters.group]);

  const filteredInquiries = filterAndSortInquiries(inquiries, filters);
  const { newCount, contactedCount } = countInquiriesByOpenStatus(inquiries);

  const hasActiveFilter =
    filters.search.trim().length > 0 ||
    filters.status !== 'all' ||
    filters.type !== 'all' ||
    filters.group !== 'all' ||
    filters.sort !== 'newest';

  const openReplyComposer = (inq: InquiryItem) => {
    if (replyingId === inq.id) {
      setReplyingId(null);
      return;
    }
    const defaults = buildDefaultReplyTemplate(inq, settings, language);
    setReplySubject(inq.replySubject?.trim() || defaults.subject);
    setReplyMessage(inq.replyMessage?.trim() || defaults.body);
    setReplyStatus(inq.status === 'resolved' ? 'resolved' : 'contacted');
    setReplyingId(inq.id);
    setCopiedId(null);
  };

  const handleReplySubmit = async (e: React.FormEvent, inqId: string) => {
    e.preventDefault();
    if (!replySubject.trim() || !replyMessage.trim()) return;
    setReplyBusy(true);
    try {
      await onSaveReply(inqId, {
        status: replyStatus,
        replySubject: replySubject.trim(),
        replyMessage: replyMessage.trim(),
      });
      setReplyingId(null);
    } finally {
      setReplyBusy(false);
    }
  };

  const handleCopyReply = async (inqId: string) => {
    if (!replyMessage.trim() || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(`${replySubject.trim()}\n\n${replyMessage.trim()}`);
      setCopiedId(inqId);
    } catch {
      // ignore clipboard permission denial
    }
  };

  return (
    <div className="space-y-4">
      {/* Scope & Email Notification Status Banners */}
      <div className="px-4 py-3 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
              <ShieldCheck
                className="w-3.5 h-3.5 text-[#9E1B24] dark:text-[#E0525C]"
                aria-hidden="true"
              />
              <span>{t.overview.allowedGroupsLabel}:</span>
            </span>
            {isSuperAdmin ? (
              <span className="px-2 py-0.5 font-semibold rounded border bg-[#14532D]/10 dark:bg-[#14532D]/30 text-[#14532D] dark:text-[#6EE7B7] border-[#14532D]/25 dark:border-[#6EE7B7]/30">
                {t.overview.allGroupsLabel}
              </span>
            ) : allowedInquiryGroups.length > 0 ? (
              allowedInquiryGroups.map((g) => (
                <span
                  key={g}
                  className="px-2 py-0.5 font-semibold rounded border bg-[#FAF8F5] dark:bg-[#25211D] text-[#1A1816] dark:text-[#F5F1EB] border-[#E4DDD3] dark:border-[#332D27]"
                >
                  {g === 'tambura' ? t.overview.groupTambura : joinGroups[g]}
                </span>
              ))
            ) : (
              <span className="text-[#B45309] dark:text-[#FBBF24]">
                {t.inquiryTools.noAssignedGroupsHint}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 tabular-nums">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 font-semibold rounded border bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 text-[#9E1B24] dark:text-[#FCA5A5] border-[#9E1B24]/30 dark:border-[#E0525C]/40">
              <span>{t.inquiryTools.newCountLabel}:</span>
              <span>{newCount}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 font-semibold rounded border bg-[#B45309]/10 dark:bg-[#B45309]/25 text-[#B45309] dark:text-[#FBBF24] border-[#B45309]/30 dark:border-[#FBBF24]/35">
              <span>{t.inquiryTools.contactedCountLabel}:</span>
              <span>{contactedCount}</span>
            </span>
          </div>
        </div>

        {mailStatus !== null && (
          <p
            className={`pt-2 border-t border-[#E4DDD3] dark:border-[#332D27] leading-relaxed ${
              mailStatus.configured
                ? 'text-[#14532D] dark:text-[#6EE7B7]'
                : 'text-[#B45309] dark:text-[#FBBF24]'
            }`}
          >
            {mailStatus.configured
              ? t.inquiryTools.smtpActiveNotice
              : t.inquiryTools.smtpInactiveNotice}
          </p>
        )}
      </div>

      {/* Filter & Sort Toolbar */}
      <div className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              className="w-4 h-4 text-[#5C554E] dark:text-[#B5ACA3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder={t.inquiryTools.searchPlaceholder}
              aria-label={t.inquiryTools.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
            />
          </div>

          <select
            aria-label={t.inquiryTools.sortLabel}
            value={filters.sort}
            onChange={(e) =>
              setFilters({ ...filters, sort: e.target.value as InquirySortOption })
            }
            className="px-3 py-2 text-xs font-semibold bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
          >
            <option value="newest">{t.inquiryTools.sortNewest}</option>
            <option value="oldest">{t.inquiryTools.sortOldest}</option>
            <option value="nameAsc">{t.inquiryTools.sortNameAsc}</option>
            <option value="statusPriority">{t.inquiryTools.sortStatusPriority}</option>
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#9E1B24] dark:text-[#E0525C] border border-[#9E1B24]/30 dark:border-[#E0525C]/35 rounded-lg hover:bg-[#9E1B24]/5 dark:hover:bg-[#9E1B24]/15 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.inquiryTools.resetFilters}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={t.inquiryTools.allStatuses}
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value as InquiryStatus | 'all' })
              }
              className="px-2.5 py-1.5 text-xs font-semibold bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
            >
              <option value="all">{t.inquiryTools.allStatuses}</option>
              <option value="new">{t.statusLabels.new}</option>
              <option value="contacted">{t.statusLabels.contacted}</option>
              <option value="resolved">{t.statusLabels.resolved}</option>
            </select>

            <select
              aria-label={t.inquiryTools.allTypes}
              value={filters.type}
              onChange={(e) =>
                setFilters({ ...filters, type: e.target.value as InquiryType | 'all' })
              }
              className="px-2.5 py-1.5 text-xs font-semibold bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
            >
              <option value="all">{t.inquiryTools.allTypes}</option>
              <option value="trial">{t.inquiryTools.typeTrial}</option>
              <option value="contact">{t.inquiryTools.typeContact}</option>
            </select>

            <select
              aria-label={t.inquiryTools.allGroups}
              value={filters.group}
              onChange={(e) =>
                setFilters({ ...filters, group: e.target.value as InquiryGroup | 'all' })
              }
              className="px-2.5 py-1.5 text-xs font-semibold bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
            >
              <option value="all">{t.inquiryTools.allGroups}</option>
              {allowedInquiryGroups.map((g) => (
                <option key={g} value={g}>
                  {g === 'tambura' ? t.overview.groupTambura : joinGroups[g]}
                </option>
              ))}
            </select>
          </div>

          <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
            {filteredInquiries.length} / {inquiries.length} {t.inquiryTools.showingCount}
          </p>
        </div>
      </div>

      {/* Empty States or List */}
      {inquiries.length === 0 ? (
        <div className="p-6 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl text-sm text-[#5C554E] dark:text-[#B5ACA3]">
          {!isSuperAdmin && allowedInquiryGroups.length === 0
            ? t.inquiryTools.noAssignedGroupsHint
            : t.emptyInquiries}
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="p-6 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3]">{t.inquiryTools.noMatches}</p>
          <button
            type="button"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
          >
            {t.inquiryTools.resetFilters}
          </button>
        </div>
      ) : (
        filteredInquiries.map((inq) => {
          const isReplying = replyingId === inq.id;
          const hasReply = Boolean(inq.replyMessage && inq.replyMessage.trim().length > 0);
          const createdMs = timestampToMillis(inq.createdAt);
          const createdStr =
            createdMs > 0
              ? formatDateForLanguage(new Date(createdMs).toISOString().slice(0, 10), language)
              : '';
          const deleteMs = inq.status === 'resolved' ? getInquiryDeletionTimestamp(inq) : 0;
          const deleteDateStr =
            deleteMs > 0
              ? formatDateForLanguage(new Date(deleteMs).toISOString().slice(0, 10), language)
              : '';
          const mailtoHref = isReplying
            ? buildInquiryReplyMailto({
                recipientEmail: inq.email,
                subject: replySubject,
                body: replyMessage,
              })
            : null;

          return (
            <div
              key={inq.id}
              className="p-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] dark:text-[#B5ACA3]">
                    <span className="font-semibold text-[#9E1B24] dark:text-[#E0525C] uppercase">
                      {inq.type === 'trial'
                        ? t.inquiryTools.typeTrial
                        : t.inquiryTools.typeContact}
                    </span>
                    <span>·</span>
                    <span>{joinGroups[inq.group]}</span>
                    {inq.preferredDate && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums">{inq.preferredDate}</span>
                      </>
                    )}
                    {createdStr && (
                      <>
                        <span>·</span>
                        <span className="tabular-nums">{createdStr}</span>
                      </>
                    )}
                    <span>·</span>
                    <span className="uppercase">{inq.language}</span>
                    {hasReply && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-[#14532D] dark:text-[#6EE7B7]">
                          {t.inquiryTools.repliedBadge}
                        </span>
                      </>
                    )}
                    {inq.status === 'resolved' && deleteDateStr && (
                      <>
                        <span>·</span>
                        <span className="text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
                          {t.inquiryTools.retentionScheduledPrefix} {deleteDateStr}
                        </span>
                      </>
                    )}
                    {inq.status === 'resolved' && Boolean(inq.retentionWarningSentAt) && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-[#B45309] dark:text-[#FBBF24]">
                          {t.inquiryTools.retentionWarningSentBadge}
                        </span>
                      </>
                    )}
                  </div>
                  <h4 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                    {inq.name}
                  </h4>
                  <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3]">
                    {inq.email}
                    {inq.phone ? ` · ${inq.phone}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label={`Status für ${inq.name}`}
                    value={inq.status}
                    onChange={(e) => void onStatusChange(inq.id, e.target.value as InquiryStatus)}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                  >
                    <option value="new">{t.statusLabels.new}</option>
                    <option value="contacted">{t.statusLabels.contacted}</option>
                    <option value="resolved">{t.statusLabels.resolved}</option>
                  </select>

                  <button
                    type="button"
                    aria-expanded={isReplying}
                    onClick={() => openReplyComposer(inq)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] whitespace-nowrap cursor-pointer"
                  >
                    <Reply className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isReplying
                        ? t.cancel
                        : hasReply
                          ? t.inquiryTools.editReplyBtn
                          : t.inquiryTools.replyBtn}
                    </span>
                  </button>

                  {inq.type === 'trial' &&
                    manageableMemberGroups.includes(
                      inq.group === 'general' ? 'adults' : inq.group,
                    ) && (
                      <button
                        type="button"
                        onClick={() => void onAdoptMember(inq)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:border-[#9E1B24] dark:hover:border-[#E0525C] whitespace-nowrap cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.overview.adoptAsMemberBtn}</span>
                      </button>
                    )}

                  <button
                    type="button"
                    aria-label={`${t.delete} ${inq.name}`}
                    onClick={() => void onDeleteInquiry(inq.id)}
                    className="p-2 border border-[#E4DDD3] dark:border-[#332D27] text-[#9E1B24] dark:text-[#E0525C] rounded-lg hover:bg-[#9E1B24]/5 dark:hover:bg-[#9E1B24]/15 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-[#1A1816] dark:text-[#F5F1EB] bg-[#FAF8F5] dark:bg-[#141210] p-3.5 rounded-lg border border-[#E4DDD3] dark:border-[#332D27]">
                {inq.message}
              </p>

              {/* Stored Reply History */}
              {hasReply && !isReplying && (
                <div className="p-3.5 bg-[#14532D]/5 dark:bg-[#14532D]/20 border border-[#14532D]/20 dark:border-[#6EE7B7]/25 rounded-lg space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#14532D] dark:text-[#6EE7B7]">
                    <span>
                      {t.inquiryTools.repliedByPrefix}: {inq.repliedByEmail || 'Vorstand'}
                    </span>
                    {inq.replySubject && <span>{inq.replySubject}</span>}
                  </div>
                  <p className="text-xs sm:text-sm text-[#1A1816] dark:text-[#F5F1EB] whitespace-pre-wrap">
                    {inq.replyMessage}
                  </p>
                </div>
              )}

              {/* Inline Direct Reply Composer */}
              {isReplying && (
                <form
                  onSubmit={(e) => void handleReplySubmit(e, inq.id)}
                  className="p-4 bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                      {t.inquiryTools.replyComposerTitle}
                    </p>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor={`reply-status-${inq.id}`}
                        className="text-xs text-[#5C554E] dark:text-[#B5ACA3]"
                      >
                        {t.inquiryTools.replyStatusAfterLabel}:
                      </label>
                      <select
                        id={`reply-status-${inq.id}`}
                        value={replyStatus}
                        onChange={(e) => setReplyStatus(e.target.value as InquiryStatus)}
                        className="px-2.5 py-1 text-xs font-semibold bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                      >
                        <option value="contacted">{t.statusLabels.contacted}</option>
                        <option value="resolved">{t.statusLabels.resolved}</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={`reply-subject-${inq.id}`}
                      className="block text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]"
                    >
                      {t.inquiryTools.replySubjectLabel}
                    </label>
                    <input
                      id={`reply-subject-${inq.id}`}
                      required
                      maxLength={200}
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor={`reply-body-${inq.id}`}
                      className="block text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]"
                    >
                      {t.inquiryTools.replyBodyLabel}
                    </label>
                    <textarea
                      id={`reply-body-${inq.id}`}
                      required
                      rows={5}
                      maxLength={2500}
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyReply(inq.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:border-[#9E1B24] dark:hover:border-[#E0525C] cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.inquiryTools.replyCopyBtn}</span>
                      </button>
                      {copiedId === inq.id && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] dark:text-[#6EE7B7]">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.inquiryTools.replyCopiedMsg}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyingId(null)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:bg-white dark:hover:bg-[#1D1A17] cursor-pointer"
                      >
                        {t.cancel}
                      </button>
                      <button
                        type="submit"
                        disabled={replyBusy}
                        className="px-4 py-1.5 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:border-[#9E1B24] dark:hover:border-[#E0525C] disabled:opacity-60 cursor-pointer"
                      >
                        {t.inquiryTools.replySaveOnlyBtn}
                      </button>
                      {mailtoHref && (
                        <a
                          href={mailtoHref}
                          onClick={() => {
                            if (replySubject.trim() && replyMessage.trim()) {
                              void onSaveReply(inq.id, {
                                status: replyStatus,
                                replySubject: replySubject.trim(),
                                replyMessage: replyMessage.trim(),
                              }).then(() => setReplyingId(null));
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] whitespace-nowrap"
                        >
                          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.inquiryTools.replyOpenMailBtn}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </form>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
