import { useEffect, useMemo, useState } from 'react';
import { Download, Pencil, Phone, Plus, Search, ShieldCheck, Trash2, Users } from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type { ClubMember, ClubMemberGroup, ClubMemberStatus } from '../types/club';
import {
  buildMembersCsvExport,
  buildMembersExportFilename,
} from '../utils/clubLogic';

interface BoardMembersTabProps {
  t: TranslationBundle['board'];
  joinGroups: TranslationBundle['join']['groups'];
  clubMembers: ClubMember[];
  isSuperAdmin: boolean;
  manageableGroups: ClubMemberGroup[];
  onSaveMember: (
    member: Omit<ClubMember, 'id' | 'addedBy' | 'createdAt' | 'updatedAt'>,
    existingId?: string,
  ) => Promise<void>;
  onDeleteMember: (member: ClubMember) => Promise<void>;
}

export function BoardMembersTab({
  t,
  joinGroups,
  clubMembers,
  isSuperAdmin,
  manageableGroups,
  onSaveMember,
  onDeleteMember,
}: BoardMembersTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [memberNumber, setMemberNumber] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [group, setGroup] = useState<ClubMemberGroup>(manageableGroups[0] ?? 'adults');
  const [status, setStatus] = useState<ClubMemberStatus>('active');
  const [joinedYear, setJoinedYear] = useState(String(new Date().getFullYear()));
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');

  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<ClubMemberGroup | 'all'>('all');
  const [exportMessage, setExportMessage] = useState('');

  useEffect(() => {
    if (manageableGroups.length > 0 && !manageableGroups.includes(group)) {
      setGroup(manageableGroups[0]);
    }
  }, [manageableGroups, group]);

  useEffect(() => {
    if (groupFilter !== 'all' && !manageableGroups.includes(groupFilter)) {
      setGroupFilter('all');
    }
  }, [groupFilter, manageableGroups]);

  const visibleMembers = useMemo(
    () => clubMembers.filter((m) => manageableGroups.includes(m.group)),
    [clubMembers, manageableGroups],
  );

  const effectiveGroupFilter: ClubMemberGroup | 'all' =
    manageableGroups.length === 1 ? manageableGroups[0] : groupFilter;

  const groupLabel = (g: ClubMemberGroup): string =>
    g === 'tambura' ? t.overview.groupTambura : joinGroups[g];

  const resetForm = () => {
    setEditingId(null);
    setMemberNumber('');
    setName('');
    setPhone('');
    setGroup(manageableGroups[0] ?? 'adults');
    setStatus('active');
    setJoinedYear(String(new Date().getFullYear()));
    setEmail('');
    setNote('');
    setShowForm(false);
  };

  const openAddForm = () => {
    if (manageableGroups.length === 0) return;
    if (showForm && editingId === null) {
      resetForm();
      return;
    }
    setEditingId(null);
    setMemberNumber('');
    setName('');
    setPhone('');
    setGroup(
      groupFilter !== 'all' && manageableGroups.includes(groupFilter)
        ? groupFilter
        : manageableGroups[0],
    );
    setStatus('active');
    setJoinedYear(String(new Date().getFullYear()));
    setEmail('');
    setNote('');
    setShowForm(true);
  };

  const openEditForm = (member: ClubMember) => {
    if (!manageableGroups.includes(member.group)) return;
    setEditingId(member.id);
    setMemberNumber(member.memberNumber ?? '');
    setName(member.name);
    setPhone(member.phone ?? '');
    setGroup(member.group);
    setStatus(member.status);
    setJoinedYear(member.joinedYear);
    setEmail(member.email);
    setNote(member.note);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !manageableGroups.includes(group)) return;
    setBusy(true);
    try {
      await onSaveMember(
        {
          memberNumber: memberNumber.trim(),
          name: name.trim(),
          group,
          status,
          joinedYear: joinedYear.trim(),
          phone: phone.trim(),
          email: email.trim(),
          note: note.trim(),
        },
        editingId ?? undefined,
      );
      resetForm();
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (member: ClubMember) => {
    if (!manageableGroups.includes(member.group)) return;
    await onSaveMember(
      {
        memberNumber: member.memberNumber ?? '',
        name: member.name,
        group: member.group,
        status: member.status === 'active' ? 'passive' : 'active',
        joinedYear: member.joinedYear,
        phone: member.phone ?? '',
        email: member.email,
        note: member.note,
      },
      member.id,
    );
  };

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleMembers
      .filter((m) => (effectiveGroupFilter === 'all' ? true : m.group === effectiveGroupFilter))
      .filter((m) => {
        if (!q) return true;
        return [
          m.memberNumber ?? '',
          m.name,
          m.phone ?? '',
          m.email,
          m.joinedYear,
          m.note,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' }));
  }, [visibleMembers, effectiveGroupFilter, search]);

  const countsByGroup = useMemo(() => {
    const counts: Record<ClubMemberGroup, number> = {
      children: 0,
      youth: 0,
      adults: 0,
      tambura: 0,
    };
    for (const member of visibleMembers) {
      if (member.group in counts) counts[member.group] += 1;
    }
    return counts;
  }, [visibleMembers]);

  const handleExportCsv = (targetGroup: ClubMemberGroup | 'all') => {
    if (manageableGroups.length === 0) return;
    if (targetGroup !== 'all' && !manageableGroups.includes(targetGroup)) return;
    const { csvContent, rowCount } = buildMembersCsvExport({
      members: visibleMembers,
      group: targetGroup,
      allowedGroups: manageableGroups,
      groupLabels: {
        children: joinGroups.children,
        youth: joinGroups.youth,
        adults: joinGroups.adults,
        tambura: t.overview.groupTambura,
      },
      statusLabels: {
        active: t.overview.memberActive,
        passive: t.overview.memberPassive,
      },
      headers: {
        memberNumber: t.overview.memberNumberLabel,
        name: t.overview.memberNamePlaceholder,
        group: t.overview.memberGroupLabel,
        status: t.overview.memberStatusLabel,
        joinedYear: t.overview.memberYearPlaceholder,
        phone: t.overview.phoneLabel,
        email: t.overview.memberEmailPlaceholder,
        note: t.overview.memberNotePlaceholder,
      },
    });
    if (rowCount === 0) return;

    const filename = buildMembersExportFilename(targetGroup);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportMessage(`${t.overview.exportDoneMsg} ${filename}`);
  };

  return (
    <div className="space-y-4">
      {/* Header & Scope Card */}
      <div className="p-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C]" aria-hidden="true" />
              <span>{t.overview.membersSectionTitle}</span>
            </h3>
            <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3]">
              {t.overview.membersSectionDesc}
            </p>
          </div>

          {manageableGroups.length > 0 && (
            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.overview.addMemberBtn}</span>
            </button>
          )}
        </div>

        {/* Scope Banner */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#9E1B24] dark:text-[#E0525C]" aria-hidden="true" />
            <span>{t.overview.allowedGroupsLabel}:</span>
          </span>
          {isSuperAdmin ? (
            <span className="px-2 py-0.5 font-semibold rounded border bg-[#14532D]/10 dark:bg-[#14532D]/30 text-[#14532D] dark:text-[#6EE7B7] border-[#14532D]/25 dark:border-[#6EE7B7]/30">
              {t.overview.allGroupsLabel}
            </span>
          ) : manageableGroups.length > 0 ? (
            manageableGroups.map((g) => (
              <span
                key={g}
                className="px-2 py-0.5 font-semibold rounded border bg-[#FAF8F5] dark:bg-[#25211D] text-[#1A1816] dark:text-[#F5F1EB] border-[#E4DDD3] dark:border-[#332D27]"
              >
                {groupLabel(g)}
              </span>
            ))
          ) : (
            <span className="text-[#B45309] dark:text-[#FBBF24]">
              {t.overview.noMemberWriteRightsHint}
            </span>
          )}
        </div>

        {/* Add / Edit Member Form */}
        {showForm && manageableGroups.length > 0 && (
          <form
            onSubmit={handleSubmit}
            className="p-4 bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg space-y-3"
          >
            <p className="text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
              {editingId ? t.overview.editMemberTitle : t.overview.addMemberBtn}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                required
                minLength={2}
                maxLength={120}
                placeholder={t.overview.memberNamePlaceholder}
                aria-label={t.overview.memberNamePlaceholder}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
              />
              <input
                maxLength={30}
                placeholder={t.overview.memberNumberPlaceholder}
                aria-label={t.overview.memberNumberPlaceholder}
                value={memberNumber}
                onChange={(e) => setMemberNumber(e.target.value)}
                className="px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg font-mono tabular-nums"
              />
              <input
                type="tel"
                maxLength={50}
                placeholder={t.overview.phonePlaceholder}
                aria-label={t.overview.phoneLabel}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg tabular-nums"
              />
              <select
                aria-label={t.overview.memberGroupLabel}
                value={group}
                onChange={(e) => setGroup(e.target.value as ClubMemberGroup)}
                className="px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
              >
                {manageableGroups.map((g) => (
                  <option key={g} value={g}>
                    {groupLabel(g)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <select
                aria-label={t.overview.memberStatusLabel}
                value={status}
                onChange={(e) => setStatus(e.target.value as ClubMemberStatus)}
                className="px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
              >
                <option value="active">{t.overview.memberActive}</option>
                <option value="passive">{t.overview.memberPassive}</option>
              </select>
              <input
                maxLength={10}
                placeholder={t.overview.memberYearPlaceholder}
                aria-label={t.overview.memberYearPlaceholder}
                value={joinedYear}
                onChange={(e) => setJoinedYear(e.target.value)}
                className="px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg tabular-nums"
              />
              <input
                type="email"
                maxLength={160}
                placeholder={t.overview.memberEmailPlaceholder}
                aria-label={t.overview.memberEmailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
              />
              <input
                maxLength={400}
                placeholder={t.overview.memberNotePlaceholder}
                aria-label={t.overview.memberNotePlaceholder}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="px-3 py-2 text-sm bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-1.5 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:bg-white dark:hover:bg-[#1D1A17] cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] disabled:opacity-60 cursor-pointer"
              >
                {t.save}
              </button>
            </div>
          </form>
        )}
      </div>

      {manageableGroups.length === 0 ? (
        <div className="p-6 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl text-sm text-[#5C554E] dark:text-[#B5ACA3]">
          {t.overview.noMemberWriteRightsHint}
        </div>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="w-4 h-4 text-[#5C554E] dark:text-[#B5ACA3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.overview.searchMembersPlaceholder}
                  aria-label={t.overview.searchMembersPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                />
              </div>

              <select
                aria-label={t.overview.memberGroupLabel}
                value={effectiveGroupFilter}
                onChange={(e) => setGroupFilter(e.target.value as ClubMemberGroup | 'all')}
                className="px-3 py-2 text-xs font-semibold bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
              >
                {manageableGroups.length > 1 && (
                  <option value="all">{t.overview.filterAllGroups}</option>
                )}
                {manageableGroups.map((g) => (
                  <option key={g} value={g}>
                    {groupLabel(g)}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums whitespace-nowrap">
              {filteredMembers.length} / {visibleMembers.length} {t.overview.membersColLabel}
            </p>
          </div>

          {/* Per-Group CSV Export Bar */}
          <div className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] inline-flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-[#9E1B24] dark:text-[#E0525C]" aria-hidden="true" />
                <span>{t.overview.exportHeading}</span>
              </p>
              {exportMessage && (
                <p className="text-[11px] font-semibold text-[#14532D] dark:text-[#6EE7B7]">
                  {exportMessage}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {manageableGroups.map((g) => {
                const count = countsByGroup[g];
                return (
                  <button
                    key={g}
                    type="button"
                    disabled={count === 0}
                    onClick={() => handleExportCsv(g)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:border-[#9E1B24] dark:hover:border-[#E0525C] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer tabular-nums"
                  >
                    <Download className="w-3 h-3 text-[#9E1B24] dark:text-[#E0525C]" aria-hidden="true" />
                    <span>
                      {groupLabel(g)} ({count})
                    </span>
                  </button>
                );
              })}
              {manageableGroups.length > 1 && (
                <button
                  type="button"
                  disabled={visibleMembers.length === 0}
                  onClick={() => handleExportCsv('all')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 border border-[#9E1B24]/30 dark:border-[#E0525C]/40 text-[#9E1B24] dark:text-[#FCA5A5] rounded-lg hover:bg-[#9E1B24]/20 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer tabular-nums"
                >
                  <Download className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {t.overview.exportAllBtn} ({visibleMembers.length})
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Member List / Table */}
          {visibleMembers.length === 0 ? (
            <div className="p-6 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl text-sm text-[#5C554E] dark:text-[#B5ACA3]">
              {t.overview.membersEmpty}
            </div>
          ) : filteredMembers.length === 0 ? (
            <div className="p-6 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl text-sm text-[#5C554E] dark:text-[#B5ACA3]">
              {t.overview.noMemberGroupMatches}
            </div>
          ) : (
        <div className="bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl overflow-hidden">
          {/* Desktop Structured Table */}
          <div className="hidden md:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4DDD3] dark:border-[#332D27] bg-[#FAF8F5] dark:bg-[#141210] text-[11px] font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3]">
                  <th className="py-3 px-4">
                    {t.overview.memberNumberLabel} / {t.overview.phoneLabel}
                  </th>
                  <th className="py-3 px-4">{t.overview.memberNamePlaceholder}</th>
                  <th className="py-3 px-4">{t.overview.memberGroupLabel}</th>
                  <th className="py-3 px-4">{t.overview.contactColLabel}</th>
                  <th className="py-3 px-4">{t.overview.memberStatusLabel}</th>
                  <th className="py-3 px-4 text-right">{t.overview.actionsColLabel}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DDD3] dark:divide-[#332D27] text-sm">
                {filteredMembers.map((member) => {
                  const isActive = member.status === 'active';
                  const canEditRow = manageableGroups.includes(member.group);
                  return (
                    <tr
                      key={member.id}
                      className="hover:bg-[#FAF8F5]/70 dark:hover:bg-[#141210]/60 transition-colors"
                    >
                      <td className="py-3 px-4 align-top tabular-nums">
                        <div className="space-y-0.5">
                          <p className="text-xs font-mono font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                            {member.memberNumber ? `#${member.memberNumber}` : '—'}
                          </p>
                          <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] inline-flex items-center gap-1">
                            {member.phone ? (
                              <>
                                <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                                <span>{member.phone}</span>
                              </>
                            ) : (
                              <span>—</span>
                            )}
                          </p>
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        <p className="font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                          {member.name}
                        </p>
                        {member.joinedYear && (
                          <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
                            {member.joinedYear}
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-4 align-top text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
                        {groupLabel(member.group)}
                      </td>

                      <td className="py-3 px-4 align-top text-xs text-[#5C554E] dark:text-[#B5ACA3]">
                        <div className="space-y-0.5">
                          {member.email && <p className="break-all">{member.email}</p>}
                          {member.note && <p className="italic">{member.note}</p>}
                          {!member.email && !member.note && <span>—</span>}
                        </div>
                      </td>

                      <td className="py-3 px-4 align-top">
                        {canEditRow ? (
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(member)}
                            aria-label={`${member.name} – ${isActive ? t.overview.memberActive : t.overview.memberPassive}`}
                            className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                              isActive
                                ? 'bg-[#14532D]/10 dark:bg-[#14532D]/35 text-[#14532D] dark:text-[#6EE7B7] border-[#14532D]/30 dark:border-[#6EE7B7]/35'
                                : 'bg-[#FAF8F5] dark:bg-[#141210] text-[#5C554E] dark:text-[#B5ACA3] border-[#E4DDD3] dark:border-[#332D27]'
                            }`}
                          >
                            {isActive ? t.overview.memberActive : t.overview.memberPassive}
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
                            {isActive ? t.overview.memberActive : t.overview.memberPassive}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 align-top text-right">
                        {canEditRow ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`${t.edit} ${member.name}`}
                              onClick={() => openEditForm(member)}
                              className="p-1.5 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`${t.delete} ${member.name}`}
                              onClick={() => void onDeleteMember(member)}
                              className="p-1.5 border border-[#E4DDD3] dark:border-[#332D27] text-[#9E1B24] dark:text-[#E0525C] rounded-lg hover:bg-[#9E1B24]/5 dark:hover:bg-[#9E1B24]/15 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#5C554E] dark:text-[#B5ACA3]">
                            {t.overview.readOnlyLabel}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <ul className="divide-y divide-[#E4DDD3] dark:divide-[#332D27] md:hidden">
            {filteredMembers.map((member) => {
              const isActive = member.status === 'active';
              const canEditRow = manageableGroups.includes(member.group);
              return (
                <li key={member.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
                        {member.memberNumber && (
                          <span className="font-mono font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                            #{member.memberNumber}
                          </span>
                        )}
                        <span>{groupLabel(member.group)}</span>
                        {member.joinedYear && <span>· {member.joinedYear}</span>}
                      </div>
                      <p className="text-sm font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                        {member.name}
                      </p>
                      {(member.phone || member.email || member.note) && (
                        <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] break-words">
                          {[member.phone, member.email, member.note].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {canEditRow ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleToggleStatus(member)}
                            className={`px-2 py-1 text-xs font-semibold rounded border cursor-pointer ${
                              isActive
                                ? 'bg-[#14532D]/10 dark:bg-[#14532D]/35 text-[#14532D] dark:text-[#6EE7B7] border-[#14532D]/30 dark:border-[#6EE7B7]/35'
                                : 'bg-[#FAF8F5] dark:bg-[#141210] text-[#5C554E] dark:text-[#B5ACA3] border-[#E4DDD3] dark:border-[#332D27]'
                            }`}
                          >
                            {isActive ? t.overview.memberActive : t.overview.memberPassive}
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.edit} ${member.name}`}
                            onClick={() => openEditForm(member)}
                            className="p-1.5 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.delete} ${member.name}`}
                            onClick={() => void onDeleteMember(member)}
                            className="p-1.5 border border-[#E4DDD3] dark:border-[#332D27] text-[#9E1B24] dark:text-[#E0525C] rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3]">
                          {isActive ? t.overview.memberActive : t.overview.memberPassive}
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
          )}
        </>
      )}
    </div>
  );
}
