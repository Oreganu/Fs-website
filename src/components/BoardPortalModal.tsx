import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Crown,
  Database,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import type { TranslationBundle } from '../data/translations';
import {
  COSTUME_IMAGE,
  HERITAGE_IMAGE,
  HERO_IMAGE,
  REHEARSAL_IMAGE,
  TAMBURA_IMAGE,
} from '../data/defaultContent';
import {
  addAdminMemberByUid,
  addBoardInvite,
  deleteAdminMember,
  deleteBoardInvite,
  deleteClubMemberAdmin,
  deleteEventAdmin,
  deleteGalleryAdmin,
  deleteInquiryAdmin,
  deleteNewsAdmin,
  fetchAdminMembers,
  fetchAllEventsAdmin,
  fetchAllGalleryAdmin,
  fetchAllNewsAdmin,
  fetchBoardInvites,
  fetchClubMembersAdmin,
  fetchInquiriesAdmin,
  markInquiryRetentionWarningSent,
  reorderGalleryAdmin,
  reorderNewsAdmin,
  replyToInquiryAdmin,
  saveClubMemberAdmin,
  saveEventAdmin,
  saveGalleryAdmin,
  saveNewsAdmin,
  saveSiteSettingsAdmin,
  seedInitialClubData,
  updateAdminMemberPermissions,
  updateBoardInvitePermissions,
  updateInquiryStatus,
} from '../services/firestoreService';
import {
  fetchMailServiceStatus,
  type MailServiceStatus,
  sendRetentionWarningEmail,
  syncMailRecipientDirectory,
} from '../services/mailService';
import type {
  AdminMember,
  BoardInvite,
  BoardPermissions,
  ClubMember,
  ClubMemberGroup,
  EventCategory,
  EventItem,
  GalleryItem,
  InquiryItem,
  InquiryStatus,
  Language,
  NewsCategory,
  NewsItem,
  SiteSettings,
} from '../types/club';
import {
  ALL_MEMBER_GROUPS,
  buildGroupRecipientDirectory,
  canDeleteAdminMember,
  canDeleteBoardInvite,
  canManageMemberGroup,
  canViewInquiryGroup,
  computeBoardStatistics,
  countInquiriesByOpenStatus,
  DEFAULT_INVITE_PERMISSIONS,
  evaluateInquiryRetention,
  filterAndSortNews,
  filterClubMembersByManageableGroups,
  filterGalleryItems,
  filterInquiriesByAuth,
  formatDateForLanguage,
  getAllowedInquiryGroups,
  getLocalizedField,
  getManageableMemberGroups,
  getNextSortOrder,
  getVisibleStatisticGroups,
  mapAuthErrorToMessage,
  normalizeMemberGroups,
  reorderItemsByDirection,
  sanitizeMemberGroupsForActor,
  sanitizePermissionsForActor,
  SUPER_ADMIN_EMAIL,
  validateEmailAuthInput,
} from '../utils/clubLogic';
import { BoardOverviewTab } from './BoardOverviewTab';
import { BoardMembersTab } from './BoardMembersTab';
import { BoardInquiriesTab } from './BoardInquiriesTab';
import { BoardGalleryForm } from './BoardGalleryForm';

interface BoardPortalModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationBundle['board'];
  joinTranslations: TranslationBundle['join'];
  language: Language;
  user: User | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  permissions: BoardPermissions;
  memberGroups: ClubMemberGroup[];
  settings: SiteSettings;
  onRefreshPublicData: () => Promise<void>;
  onRefreshAuthAdmin: () => Promise<boolean>;
}

const PERMISSION_KEYS: (keyof BoardPermissions)[] = [
  'manageEvents',
  'manageNews',
  'manageGallery',
  'manageInquiries',
  'manageMembers',
  'manageSettings',
  'manageAccess',
];

type AdminTab = 'overview' | 'members' | 'events' | 'news' | 'gallery' | 'inquiries' | 'settings';
type AuthMethodTab = 'google' | 'email';
type EmailAuthMode = 'login' | 'register' | 'reset';

const PRESET_IMAGES = [
  { label: 'Bühnenauftritt', url: HERO_IMAGE },
  { label: 'Tanzprobe Jugend', url: REHEARSAL_IMAGE },
  { label: 'Trachten-Stickerei', url: COSTUME_IMAGE },
  { label: 'Tambura-Orchester', url: TAMBURA_IMAGE },
  { label: 'Festumzug', url: HERITAGE_IMAGE },
];

export function BoardPortalModal({
  open,
  onClose,
  t,
  joinTranslations,
  language,
  user,
  isAdmin,
  isSuperAdmin,
  permissions,
  memberGroups,
  settings,
  onRefreshPublicData,
  onRefreshAuthAdmin,
}: BoardPortalModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [clubMembers, setClubMembers] = useState<ClubMember[]>([]);
  const [invites, setInvites] = useState<BoardInvite[]>([]);
  const [adminMembers, setAdminMembers] = useState<AdminMember[]>([]);
  const [mailStatus, setMailStatus] = useState<MailServiceStatus | null>(null);
  const retentionRunningRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [actionError, setActionError] = useState('');
  const [authError, setAuthError] = useState('');
  const [authStatusMsg, setAuthStatusMsg] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authMethod, setAuthMethod] = useState<AuthMethodTab>('google');
  const [emailMode, setEmailMode] = useState<EmailAuthMode>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');

  // Event editor state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [evForm, setEvForm] = useState<Omit<EventItem, 'id' | 'authorUid'>>({
    titleDe: '',
    titleHr: '',
    titleEn: '',
    descriptionDe: '',
    descriptionHr: '',
    descriptionEn: '',
    date: new Date().toISOString().slice(0, 10),
    time: '19:00',
    location: 'Mainz',
    category: 'performance',
    published: true,
  });

  // News editor state
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [reorderingNews, setReorderingNews] = useState(false);
  const [newsForm, setNewsForm] = useState<Omit<NewsItem, 'id' | 'authorUid'>>({
    titleDe: '',
    titleHr: '',
    titleEn: '',
    summaryDe: '',
    summaryHr: '',
    summaryEn: '',
    date: new Date().toISOString().slice(0, 10),
    category: 'announcement',
    published: true,
    sortOrder: 1,
  });

  // Gallery editor state
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [showGalleryForm, setShowGalleryForm] = useState(false);
  const [reorderingGallery, setReorderingGallery] = useState(false);
  const [galForm, setGalForm] = useState<Omit<GalleryItem, 'id' | 'authorUid'>>({
    titleDe: '',
    titleHr: '',
    titleEn: '',
    captionDe: '',
    captionHr: '',
    captionEn: '',
    category: 'stage',
    region: 'Slavonija',
    imageUrl: HERO_IMAGE,
    year: '2026',
    published: true,
    sortOrder: 1,
  });

  // Settings & invite state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [invitePerms, setInvitePerms] = useState<BoardPermissions>(() => ({
    ...DEFAULT_INVITE_PERMISSIONS,
  }));
  const [inviteMemberGroups, setInviteMemberGroups] = useState<ClubMemberGroup[]>([]);
  const [adminUidInput, setAdminUidInput] = useState('');
  const [adminUidName, setAdminUidName] = useState('');
  const [uidPerms, setUidPerms] = useState<BoardPermissions>(() => ({
    ...DEFAULT_INVITE_PERMISSIONS,
  }));
  const [uidMemberGroups, setUidMemberGroups] = useState<ClubMemberGroup[]>([]);
  const [seeding, setSeeding] = useState(false);

  const sortedNews = filterAndSortNews(news, true);
  const sortedGallery = filterGalleryItems(gallery, 'all', true);

  const authScope = { isSuperAdmin, permissions, memberGroups };
  const canViewMembers = isSuperAdmin || permissions.manageMembers;
  const manageableGroups = getManageableMemberGroups(authScope);
  const allowedInquiryGroups = getAllowedInquiryGroups(authScope);
  const visibleStatGroups = getVisibleStatisticGroups(authScope);
  const scopedInquiries = filterInquiriesByAuth(inquiries, authScope);
  const {
    newCount: newScopedInquiriesCount,
    contactedCount: contactedScopedInquiriesCount,
  } = countInquiriesByOpenStatus(scopedInquiries);
  const scopedMembers = filterClubMembersByManageableGroups(clubMembers, authScope);

  const hasAnyPermission =
    permissions.manageEvents ||
    permissions.manageNews ||
    permissions.manageGallery ||
    permissions.manageInquiries ||
    permissions.manageMembers ||
    permissions.manageSettings ||
    permissions.manageAccess;

  const allowedTabs: AdminTab[] = [];
  if (hasAnyPermission) allowedTabs.push('overview');
  if (canViewMembers) allowedTabs.push('members');
  if (permissions.manageEvents) allowedTabs.push('events');
  if (permissions.manageNews) allowedTabs.push('news');
  if (permissions.manageGallery) allowedTabs.push('gallery');
  if (permissions.manageInquiries) allowedTabs.push('inquiries');
  if (permissions.manageSettings || permissions.manageAccess) allowedTabs.push('settings');

  const boardStats = computeBoardStatistics({
    clubMembers: canViewMembers ? scopedMembers : [],
    boardInvites: invites,
    adminMembers,
    inquiries: scopedInquiries,
    events,
    news,
    gallery,
    authScope,
  });

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    if (isAdmin && allowedTabs.length > 0 && !allowedTabs.includes(activeTab)) {
      setActiveTab(allowedTabs[0]);
    }
  }, [isAdmin, activeTab, allowedTabs]);

  const runInquiryRetentionLifecycle = useCallback(
    async (rawInquiries: InquiryItem[]) => {
      if (retentionRunningRef.current || !permissions.manageInquiries) return;
      const scoped = filterInquiriesByAuth(rawInquiries, {
        isSuperAdmin,
        permissions,
        memberGroups,
      });
      const { needsWarning, readyToDelete } = evaluateInquiryRetention(scoped);
      if (needsWarning.length === 0 && readyToDelete.length === 0) return;

      retentionRunningRef.current = true;
      let changed = false;
      try {
        for (const candidate of needsWarning) {
          const mailRes = await sendRetentionWarningEmail({
            inquiryId: candidate.inquiry.id,
            group: candidate.inquiry.group,
            name: candidate.inquiry.name,
            email: candidate.inquiry.email,
            resolvedDate: new Date(candidate.resolvedAtMs).toISOString().slice(0, 10),
            scheduledDeleteDate: new Date(candidate.scheduledDeleteAtMs).toISOString().slice(0, 10),
            clubName: settings.clubName || 'FA Fra Filip Grabovac',
          });
          if (mailRes?.sent) {
            await markInquiryRetentionWarningSent(candidate.inquiry.id);
            changed = true;
          }
        }

        for (const candidate of readyToDelete) {
          await deleteInquiryAdmin(candidate.inquiry.id);
          changed = true;
        }

        if (changed) {
          const refreshed = await fetchInquiriesAdmin({
            isSuperAdmin,
            allowedGroups: memberGroups,
          });
          setInquiries(refreshed);
        }
      } catch {
        // non-fatal background retention pass
      } finally {
        retentionRunningRef.current = false;
      }
    },
    [isSuperAdmin, permissions, memberGroups, settings.clubName],
  );

  const loadAdminData = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    try {
      const [evList, newsList, galList, inqList, invList, memberList, clubMemberList, statusRes] =
        await Promise.all([
          permissions.manageEvents ? fetchAllEventsAdmin() : Promise.resolve([]),
          permissions.manageNews ? fetchAllNewsAdmin() : Promise.resolve([]),
          permissions.manageGallery ? fetchAllGalleryAdmin() : Promise.resolve([]),
          permissions.manageInquiries
            ? fetchInquiriesAdmin({ isSuperAdmin, allowedGroups: memberGroups })
            : Promise.resolve([]),
          permissions.manageAccess ? fetchBoardInvites() : Promise.resolve([]),
          permissions.manageAccess ? fetchAdminMembers() : Promise.resolve([]),
          canViewMembers
            ? fetchClubMembersAdmin({ isSuperAdmin, allowedGroups: memberGroups })
            : Promise.resolve([]),
          permissions.manageInquiries || permissions.manageAccess
            ? fetchMailServiceStatus()
            : Promise.resolve(null),
        ]);
      setEvents(evList);
      setNews(newsList);
      setGallery(galList);
      setInquiries(inqList);
      setInvites(invList);
      setAdminMembers(memberList);
      setClubMembers(clubMemberList);
      setMailStatus(statusRes);

      if (permissions.manageAccess) {
        await syncMailRecipientDirectory(
          buildGroupRecipientDirectory({
            boardInvites: invList,
            adminMembers: memberList,
          }),
        );
      }

      if (permissions.manageInquiries && inqList.length > 0) {
        void runInquiryRetentionLifecycle(inqList);
      }
    } finally {
      setLoading(false);
    }
  }, [
    user,
    isAdmin,
    isSuperAdmin,
    permissions,
    memberGroups,
    canViewMembers,
    runInquiryRetentionLifecycle,
  ]);

  useEffect(() => {
    if (open && user && isAdmin) {
      void loadAdminData();
    }
  }, [open, user, isAdmin, loadAdminData]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthStatusMsg('');
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(mapAuthErrorToMessage(error, language));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthStatusMsg('');
    const validationError = validateEmailAuthInput(authEmail, authPassword, emailMode, language);
    if (validationError) {
      setAuthError(validationError);
      return;
    }

    const cleanEmail = authEmail.trim();
    setAuthBusy(true);
    try {
      if (emailMode === 'login') {
        await signInWithEmailAndPassword(auth, cleanEmail, authPassword);
      } else if (emailMode === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, authPassword);
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // ignore if verification delivery fails on first try; user can resend in verification view
        }
        setAuthStatusMsg(t.emailVerifySent);
      } else {
        await sendPasswordResetEmail(auth, cleanEmail);
        setAuthStatusMsg(t.emailResetSent);
      }
    } catch (error) {
      setAuthError(mapAuthErrorToMessage(error, language));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    setAuthStatusMsg('');
    setAuthBusy(true);
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthStatusMsg(t.emailVerifySent);
    } catch (error) {
      setAuthError(mapAuthErrorToMessage(error, language));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCheckVerification = async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    setAuthStatusMsg('');
    setAuthBusy(true);
    try {
      await auth.currentUser.reload();
      await auth.currentUser.getIdToken(true);
      await onRefreshAuthAdmin();
    } catch (error) {
      setAuthError(mapAuthErrorToMessage(error, language));
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    setAuthStatusMsg('');
    await signOut(auth);
  };

  const handleSeedData = async () => {
    setSeeding(true);
    setFeedback('');
    setActionError('');
    try {
      const createdCount = await seedInitialClubData();
      await loadAdminData();
      await onRefreshPublicData();
      setFeedback(createdCount > 0 ? t.seedDone : t.seedAlreadyDone);
    } catch {
      setActionError(t.actionError);
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    try {
      await saveEventAdmin(evForm, editingEventId ?? undefined);
      setShowEventForm(false);
      setEditingEventId(null);
      await loadAdminData();
      await onRefreshPublicData();
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    try {
      await saveNewsAdmin(newsForm, editingNewsId ?? undefined);
      setShowNewsForm(false);
      setEditingNewsId(null);
      await loadAdminData();
      await onRefreshPublicData();
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleMoveNews = async (newsId: string, direction: 'up' | 'down') => {
    const { reordered, updates } = reorderItemsByDirection(sortedNews, newsId, direction);
    if (updates.length === 0) return;
    setActionError('');
    setFeedback('');
    setReorderingNews(true);
    setNews(reordered);
    try {
      await reorderNewsAdmin(updates);
      setFeedback(t.orderSaved);
      await loadAdminData();
      await onRefreshPublicData();
    } catch {
      setActionError(t.actionError);
      await loadAdminData();
    } finally {
      setReorderingNews(false);
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    try {
      await saveGalleryAdmin(galForm, editingGalleryId ?? undefined);
      setShowGalleryForm(false);
      setEditingGalleryId(null);
      await loadAdminData();
      await onRefreshPublicData();
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleMoveGallery = async (itemId: string, direction: 'up' | 'down') => {
    const { reordered, updates } = reorderItemsByDirection(sortedGallery, itemId, direction);
    if (updates.length === 0) return;
    setActionError('');
    setFeedback('');
    setReorderingGallery(true);
    setGallery(reordered);
    try {
      await reorderGalleryAdmin(updates);
      setFeedback(t.orderSaved);
      await loadAdminData();
      await onRefreshPublicData();
    } catch {
      setActionError(t.actionError);
      await loadAdminData();
    } finally {
      setReorderingGallery(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError('');
    try {
      await saveSiteSettingsAdmin(settingsForm);
      await onRefreshPublicData();
      setFeedback(t.settingsSaved);
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleAddInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setActionError('');
    setFeedback('');
    const cleanPerms = sanitizePermissionsForActor(invitePerms, isSuperAdmin);
    const cleanGroups = sanitizeMemberGroupsForActor(
      inviteMemberGroups,
      cleanPerms.manageMembers || cleanPerms.manageInquiries,
      isSuperAdmin,
    );
    try {
      await addBoardInvite(inviteEmail, inviteName, cleanPerms, cleanGroups);
      setInviteEmail('');
      setInviteName('');
      setInvitePerms({ ...DEFAULT_INVITE_PERMISSIONS });
      setInviteMemberGroups([]);
      await loadAdminData();
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleAddAdminUid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUidInput.trim()) return;
    setActionError('');
    setFeedback('');
    const cleanPerms = sanitizePermissionsForActor(uidPerms, isSuperAdmin);
    const cleanGroups = sanitizeMemberGroupsForActor(
      uidMemberGroups,
      cleanPerms.manageMembers || cleanPerms.manageInquiries,
      isSuperAdmin,
    );
    try {
      await addAdminMemberByUid(adminUidInput, adminUidName, cleanPerms, cleanGroups);
      setAdminUidInput('');
      setAdminUidName('');
      setUidPerms({ ...DEFAULT_INVITE_PERMISSIONS });
      setUidMemberGroups([]);
      await loadAdminData();
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleToggleInvitePermission = async (
    inv: BoardInvite,
    key: keyof BoardPermissions,
  ) => {
    if (!isSuperAdmin) return;
    setActionError('');
    setFeedback('');
    const currentPerms = inv.permissions ?? { ...DEFAULT_INVITE_PERMISSIONS };
    const nextPerms: BoardPermissions = {
      ...currentPerms,
      [key]: !currentPerms[key],
    };
    const nextGroups =
      nextPerms.manageMembers || nextPerms.manageInquiries
        ? normalizeMemberGroups(inv.memberGroups)
        : [];
    try {
      await updateBoardInvitePermissions(inv.id, nextPerms, nextGroups);
      setFeedback(t.permissionsUpdated);
      await loadAdminData();
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleToggleInviteMemberGroup = async (
    inv: BoardInvite,
    group: ClubMemberGroup,
  ) => {
    if (!isSuperAdmin) return;
    setActionError('');
    setFeedback('');
    const currentPerms = inv.permissions ?? { ...DEFAULT_INVITE_PERMISSIONS };
    const currentGroups = normalizeMemberGroups(inv.memberGroups);
    const nextGroups = currentGroups.includes(group)
      ? currentGroups.filter((g) => g !== group)
      : normalizeMemberGroups([...currentGroups, group]);
    try {
      await updateBoardInvitePermissions(inv.id, currentPerms, nextGroups);
      setFeedback(t.permissionsUpdated);
      await loadAdminData();
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleToggleUidPermission = async (
    member: AdminMember,
    key: keyof BoardPermissions,
  ) => {
    if (!isSuperAdmin) return;
    setActionError('');
    setFeedback('');
    const currentPerms = member.permissions ?? { ...DEFAULT_INVITE_PERMISSIONS };
    const nextPerms: BoardPermissions = {
      ...currentPerms,
      [key]: !currentPerms[key],
    };
    const nextGroups =
      nextPerms.manageMembers || nextPerms.manageInquiries
        ? normalizeMemberGroups(member.memberGroups)
        : [];
    try {
      await updateAdminMemberPermissions(member.id, nextPerms, nextGroups);
      setFeedback(t.permissionsUpdated);
      await loadAdminData();
    } catch {
      setActionError(t.actionError);
    }
  };

  const handleToggleUidMemberGroup = async (
    member: AdminMember,
    group: ClubMemberGroup,
  ) => {
    if (!isSuperAdmin) return;
    setActionError('');
    setFeedback('');
    const currentPerms = member.permissions ?? { ...DEFAULT_INVITE_PERMISSIONS };
    const currentGroups = normalizeMemberGroups(member.memberGroups);
    const nextGroups = currentGroups.includes(group)
      ? currentGroups.filter((g) => g !== group)
      : normalizeMemberGroups([...currentGroups, group]);
    try {
      await updateAdminMemberPermissions(member.id, currentPerms, nextGroups);
      setFeedback(t.permissionsUpdated);
      await loadAdminData();
    } catch {
      setActionError(t.actionError);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="max-w-5xl w-full bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col transition-colors duration-200">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-white dark:bg-[#1D1A17] border-b border-[#E4DDD3] dark:border-[#332D27] flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                {t.title}
              </h2>
              {user && isAdmin && (
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border ${
                    isSuperAdmin
                      ? 'bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 text-[#9E1B24] dark:text-[#FCA5A5] border-[#9E1B24]/30 dark:border-[#E0525C]/40'
                      : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E] dark:text-[#B5ACA3] border-[#E4DDD3] dark:border-[#332D27]'
                  }`}
                >
                  {isSuperAdmin ? (
                    <Crown className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Shield className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{isSuperAdmin ? t.roleSuperAdmin : t.roleBoard}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3]">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5C554E] dark:text-[#B5ACA3] bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:text-[#9E1B24] dark:hover:text-[#E0525C] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.signOutBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeBtn}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] hover:bg-[#F1EDE6] dark:hover:bg-[#25211D] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {!user ? (
            <div className="max-w-md mx-auto py-6 space-y-5">
              <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed text-center">
                {t.signInPrompt}
              </p>

              {/* Auth Method Switcher */}
              <div
                role="tablist"
                aria-label={t.title}
                className="grid grid-cols-2 gap-1 p-1 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMethod === 'google'}
                  onClick={() => {
                    setAuthMethod('google');
                    setAuthError('');
                    setAuthStatusMsg('');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    authMethod === 'google'
                      ? 'bg-[#9E1B24] text-white'
                      : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.methodGoogle}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMethod === 'email'}
                  onClick={() => {
                    setAuthMethod('email');
                    setAuthError('');
                    setAuthStatusMsg('');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    authMethod === 'email'
                      ? 'bg-[#9E1B24] text-white'
                      : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.methodEmail}</span>
                </button>
              </div>

              {authError && (
                <p
                  className="text-xs text-[#9E1B24] dark:text-[#FCA5A5] bg-[#9E1B24]/5 dark:bg-[#9E1B24]/20 border border-[#9E1B24]/25 dark:border-[#E0525C]/40 rounded-lg p-3 text-left"
                  role="alert"
                >
                  {authError}
                </p>
              )}

              {authStatusMsg && (
                <p className="text-xs text-[#14532D] dark:text-[#6EE7B7] bg-[#14532D]/5 dark:bg-[#14532D]/30 border border-[#14532D]/25 dark:border-[#6EE7B7]/30 rounded-lg p-3 text-left">
                  {authStatusMsg}
                </p>
              )}

              {authMethod === 'google' && (
                <div className="bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-6 text-center space-y-4">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleGoogleSignIn}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>{t.signInBtn}</span>
                  </button>
                </div>
              )}

              {authMethod === 'email' && (
                <form
                  onSubmit={handleEmailAuthSubmit}
                  className="bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E4DDD3] dark:border-[#332D27] pb-3">
                    {(['login', 'register', 'reset'] as EmailAuthMode[]).map((mode) => {
                      const label =
                        mode === 'login'
                          ? t.emailLoginTab
                          : mode === 'register'
                            ? t.emailRegisterTab
                            : t.emailResetTab;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => {
                            setEmailMode(mode);
                            setAuthError('');
                            setAuthStatusMsg('');
                          }}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            emailMode === mode
                              ? 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#9E1B24] dark:text-[#E0525C] border border-[#9E1B24]/30 dark:border-[#E0525C]/40'
                              : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="board-auth-email"
                      className="block text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]"
                    >
                      {t.emailLabel}
                    </label>
                    <input
                      id="board-auth-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="vorstand@fa-fra-filip-grabovac.de"
                      className="w-full px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] placeholder:text-[#5C554E]/70 dark:placeholder:text-[#B5ACA3]/60 rounded-lg"
                    />
                  </div>

                  {emailMode !== 'reset' && (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="board-auth-password"
                        className="block text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]"
                      >
                        {t.passwordLabel}
                      </label>
                      <input
                        id="board-auth-password"
                        type="password"
                        required
                        minLength={6}
                        autoComplete={
                          emailMode === 'register' ? 'new-password' : 'current-password'
                        }
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {emailMode === 'login'
                        ? t.emailLoginBtn
                        : emailMode === 'register'
                          ? t.emailRegisterBtn
                          : t.emailResetBtn}
                    </span>
                  </button>
                </form>
              )}
            </div>
          ) : !isAdmin ? (
            <div className="max-w-lg mx-auto py-8 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-6 space-y-4">
              {user.email && !user.emailVerified ? (
                <>
                  <h3 className="font-serif text-2xl font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                    {t.verifyTitle}
                  </h3>
                  <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                    {t.verifyBody}
                  </p>
                  <p className="text-xs font-mono text-[#1A1816] dark:text-[#F5F1EB] bg-[#FAF8F5] dark:bg-[#141210] px-3 py-2 rounded-lg border border-[#E4DDD3] dark:border-[#332D27] break-all">
                    {user.email}
                  </p>
                  {authError && (
                    <p
                      className="text-xs text-[#9E1B24] dark:text-[#FCA5A5] bg-[#9E1B24]/5 dark:bg-[#9E1B24]/20 border border-[#9E1B24]/25 dark:border-[#E0525C]/40 rounded-lg p-3"
                      role="alert"
                    >
                      {authError}
                    </p>
                  )}
                  {authStatusMsg && (
                    <p className="text-xs text-[#14532D] dark:text-[#6EE7B7] bg-[#14532D]/5 dark:bg-[#14532D]/30 border border-[#14532D]/25 dark:border-[#6EE7B7]/30 rounded-lg p-3">
                      {authStatusMsg}
                    </p>
                  )}
                  <div className="pt-1 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleCheckVerification}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.verifyCheckBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleResendVerification}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:border-[#9E1B24] dark:hover:border-[#E0525C] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.verifyResendBtn}</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-serif text-2xl font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                    {t.noAccessTitle}
                  </h3>
                  <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                    {t.noAccessBody}
                  </p>
                  <div className="space-y-2">
                    {user.email && (
                      <p className="text-xs font-mono text-[#1A1816] dark:text-[#F5F1EB] bg-[#FAF8F5] dark:bg-[#141210] px-3 py-2 rounded-lg border border-[#E4DDD3] dark:border-[#332D27] break-all">
                        {user.email}
                      </p>
                    )}
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3]">
                        UID
                      </p>
                      <p className="text-xs font-mono text-[#1A1816] dark:text-[#F5F1EB] bg-[#FAF8F5] dark:bg-[#141210] px-3 py-2 rounded-lg border border-[#E4DDD3] dark:border-[#332D27] break-all">
                        {user.uid}
                      </p>
                    </div>
                  </div>
                  {authError && (
                    <p
                      className="text-xs text-[#9E1B24] dark:text-[#FCA5A5] bg-[#9E1B24]/5 dark:bg-[#9E1B24]/20 border border-[#9E1B24]/25 dark:border-[#E0525C]/40 rounded-lg p-3"
                      role="alert"
                    >
                      {authError}
                    </p>
                  )}
                </>
              )}
            </div>
          ) : allowedTabs.length === 0 ? (
            <div className="max-w-lg mx-auto py-8 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-6 space-y-2">
              <h3 className="font-serif text-2xl font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                {t.permissionsHeading}
              </h3>
              <p className="text-sm text-[#5C554E] dark:text-[#B5ACA3] leading-relaxed">
                {t.noPermissionsAssigned}
              </p>
            </div>
          ) : (
            <>
              {/* Admin Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DDD3] dark:border-[#332D27] pb-4">
                <div
                  role="tablist"
                  className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg"
                >
                  {allowedTabs.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab}
                      onClick={() => {
                        setActiveTab(tab);
                        setFeedback('');
                        setActionError('');
                      }}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        activeTab === tab
                          ? 'bg-[#9E1B24] text-white'
                          : 'text-[#5C554E] dark:text-[#B5ACA3] hover:text-[#1A1816] dark:hover:text-[#F5F1EB]'
                      }`}
                    >
                      {t.tabs[tab]}
                      {tab === 'inquiries' &&
                      (newScopedInquiriesCount > 0 || contactedScopedInquiriesCount > 0) ? (
                        <span
                          className="ml-1.5 inline-flex items-center gap-1 tabular-nums"
                          aria-label={`${t.inquiryTools.newCountLabel}: ${newScopedInquiriesCount}, ${t.inquiryTools.contactedCountLabel}: ${contactedScopedInquiriesCount}`}
                        >
                          <span
                            title={t.statusLabels.new}
                            className={`px-1.5 py-0.5 text-[11px] font-bold rounded ${
                              activeTab === tab
                                ? 'bg-white text-[#9E1B24]'
                                : 'bg-[#9E1B24]/15 dark:bg-[#9E1B24]/30 text-[#9E1B24] dark:text-[#FCA5A5]'
                            }`}
                          >
                            {newScopedInquiriesCount}
                          </span>
                          <span
                            title={t.statusLabels.contacted}
                            className={`px-1.5 py-0.5 text-[11px] font-bold rounded ${
                              activeTab === tab
                                ? 'bg-white/20 text-white'
                                : 'bg-[#B45309]/15 dark:bg-[#B45309]/30 text-[#B45309] dark:text-[#FBBF24]'
                            }`}
                          >
                            {contactedScopedInquiriesCount}
                          </span>
                        </span>
                      ) : tab === 'members' && scopedMembers.length > 0 ? (
                        ` (${scopedMembers.length})`
                      ) : (
                        ''
                      )}
                    </button>
                  ))}
                </div>

                {feedback && (
                  <p className="text-xs font-semibold text-[#14532D] dark:text-[#6EE7B7] inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{feedback}</span>
                  </p>
                )}
              </div>

              {actionError && (
                <p
                  className="text-xs text-[#9E1B24] dark:text-[#FCA5A5] bg-[#9E1B24]/5 dark:bg-[#9E1B24]/20 border border-[#9E1B24]/25 dark:border-[#E0525C]/40 rounded-lg p-3"
                  role="alert"
                >
                  {actionError}
                </p>
              )}

              {loading && (
                <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3]">Daten werden geladen …</p>
              )}

              {/* OVERVIEW / STATISTICS TAB */}
              {activeTab === 'overview' && (
                <BoardOverviewTab
                  t={t}
                  joinGroups={joinTranslations.groups}
                  stats={boardStats}
                  isSuperAdmin={isSuperAdmin}
                  visibleGroups={visibleStatGroups}
                  manageableMemberGroups={manageableGroups}
                  allowedInquiryGroups={allowedInquiryGroups}
                  canViewMembers={canViewMembers}
                  canViewInquiries={permissions.manageInquiries}
                  canManageAccess={permissions.manageAccess}
                  canViewEvents={permissions.manageEvents}
                  canViewNews={permissions.manageNews}
                  canViewGallery={permissions.manageGallery}
                  onOpenMembersTab={canViewMembers ? () => setActiveTab('members') : undefined}
                />
              )}

              {/* MEMBERS TAB */}
              {activeTab === 'members' && canViewMembers && (
                <BoardMembersTab
                  t={t}
                  joinGroups={joinTranslations.groups}
                  clubMembers={scopedMembers}
                  isSuperAdmin={isSuperAdmin}
                  manageableGroups={manageableGroups}
                  onSaveMember={async (member, existingId) => {
                    setActionError('');
                    setFeedback('');
                    if (!canManageMemberGroup({ isSuperAdmin, permissions, memberGroups }, member.group)) {
                      setActionError(t.actionError);
                      return;
                    }
                    try {
                      await saveClubMemberAdmin(member, existingId);
                      setFeedback(existingId ? t.overview.memberUpdated : t.overview.memberAdded);
                      await loadAdminData();
                    } catch {
                      setActionError(t.actionError);
                    }
                  }}
                  onDeleteMember={async (member) => {
                    setActionError('');
                    setFeedback('');
                    if (!canManageMemberGroup({ isSuperAdmin, permissions, memberGroups }, member.group)) {
                      setActionError(t.actionError);
                      return;
                    }
                    try {
                      await deleteClubMemberAdmin(member.id);
                      await loadAdminData();
                    } catch {
                      setActionError(t.actionError);
                    }
                  }}
                />
              )}

              {/* EVENTS TAB */}
              {activeTab === 'events' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEventId(null);
                        setEvForm({
                          titleDe: '',
                          titleHr: '',
                          titleEn: '',
                          descriptionDe: '',
                          descriptionHr: '',
                          descriptionEn: '',
                          date: new Date().toISOString().slice(0, 10),
                          time: '19:00',
                          location: settings.city || 'Mainz',
                          category: 'performance',
                          published: true,
                        });
                        setShowEventForm(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>{t.addEvent}</span>
                    </button>
                  </div>

                  {showEventForm && (
                    <form
                      onSubmit={handleSaveEvent}
                      className="bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-5 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          required
                          placeholder="Titel (DE)"
                          value={evForm.titleDe}
                          onChange={(e) => setEvForm({ ...evForm, titleDe: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          placeholder="Naslov (HR)"
                          value={evForm.titleHr}
                          onChange={(e) => setEvForm({ ...evForm, titleHr: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          placeholder="Title (EN)"
                          value={evForm.titleEn}
                          onChange={(e) => setEvForm({ ...evForm, titleEn: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="date"
                          required
                          value={evForm.date}
                          onChange={(e) => setEvForm({ ...evForm, date: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg tabular-nums"
                        />
                        <input
                          placeholder="Uhrzeit (z. B. 18:30)"
                          value={evForm.time}
                          onChange={(e) => setEvForm({ ...evForm, time: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          required
                          placeholder="Ort"
                          value={evForm.location}
                          onChange={(e) => setEvForm({ ...evForm, location: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <select
                          value={evForm.category}
                          onChange={(e) =>
                            setEvForm({ ...evForm, category: e.target.value as EventCategory })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        >
                          <option value="performance">Auftritt / Nastup</option>
                          <option value="festival">Festival / Smotra</option>
                          <option value="rehearsal">Sonderprobe / Proba</option>
                          <option value="celebration">Vereinsfest / Proslava</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <textarea
                          rows={2}
                          placeholder="Beschreibung (DE)"
                          value={evForm.descriptionDe}
                          onChange={(e) =>
                            setEvForm({ ...evForm, descriptionDe: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Opis (HR)"
                          value={evForm.descriptionHr}
                          onChange={(e) =>
                            setEvForm({ ...evForm, descriptionHr: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Description (EN)"
                          value={evForm.descriptionEn}
                          onChange={(e) =>
                            setEvForm({ ...evForm, descriptionEn: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                          <input
                            type="checkbox"
                            checked={evForm.published}
                            onChange={(e) =>
                              setEvForm({ ...evForm, published: e.target.checked })
                            }
                          />
                          <span>{t.published}</span>
                        </label>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setShowEventForm(false)}
                            className="px-3 py-1.5 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                          >
                            {t.save}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
                            <span className="font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                              {ev.published ? t.published : t.draft}
                            </span>
                            <span>·</span>
                            <span>{formatDateForLanguage(ev.date, language)}</span>
                            <span>·</span>
                            <span className="truncate">{ev.location}</span>
                          </div>
                          <p className="font-serif text-lg font-semibold text-[#1A1816] dark:text-[#F5F1EB] truncate">
                            {getLocalizedField(
                              ev as unknown as Record<string, unknown>,
                              'title',
                              language,
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            aria-label={`${t.edit} ${ev.titleDe}`}
                            onClick={() => {
                              setEditingEventId(ev.id);
                              setEvForm({
                                titleDe: ev.titleDe,
                                titleHr: ev.titleHr,
                                titleEn: ev.titleEn,
                                descriptionDe: ev.descriptionDe,
                                descriptionHr: ev.descriptionHr,
                                descriptionEn: ev.descriptionEn,
                                date: ev.date,
                                time: ev.time,
                                location: ev.location,
                                category: ev.category,
                                published: ev.published,
                              });
                              setShowEventForm(true);
                            }}
                            className="p-2 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.delete} ${ev.titleDe}`}
                            onClick={async () => {
                              setActionError('');
                              try {
                                await deleteEventAdmin(ev.id);
                                await loadAdminData();
                                await onRefreshPublicData();
                              } catch {
                                setActionError(t.actionError);
                              }
                            }}
                            className="p-2 border border-[#E4DDD3] dark:border-[#332D27] text-[#9E1B24] dark:text-[#E0525C] rounded-lg hover:bg-[#9E1B24]/5 dark:hover:bg-[#9E1B24]/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NEWS TAB */}
              {activeTab === 'news' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNewsId(null);
                        setNewsForm({
                          titleDe: '',
                          titleHr: '',
                          titleEn: '',
                          summaryDe: '',
                          summaryHr: '',
                          summaryEn: '',
                          date: new Date().toISOString().slice(0, 10),
                          category: 'announcement',
                          published: true,
                          sortOrder: getNextSortOrder(sortedNews),
                        });
                        setShowNewsForm(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>{t.addNews}</span>
                    </button>
                  </div>

                  {showNewsForm && (
                    <form
                      onSubmit={handleSaveNews}
                      className="bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-5 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          required
                          placeholder="Überschrift (DE)"
                          value={newsForm.titleDe}
                          onChange={(e) => setNewsForm({ ...newsForm, titleDe: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          placeholder="Naslov (HR)"
                          value={newsForm.titleHr}
                          onChange={(e) => setNewsForm({ ...newsForm, titleHr: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          placeholder="Headline (EN)"
                          value={newsForm.titleEn}
                          onChange={(e) => setNewsForm({ ...newsForm, titleEn: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="date"
                          required
                          value={newsForm.date}
                          onChange={(e) => setNewsForm({ ...newsForm, date: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg tabular-nums"
                        />
                        <select
                          value={newsForm.category}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, category: e.target.value as NewsCategory })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        >
                          <option value="announcement">Ankündigung / Obavijest</option>
                          <option value="report">Rückblick / Izvještaj</option>
                          <option value="heritage">Kultur & Tracht / Baština</option>
                        </select>
                        <input
                          type="number"
                          min={1}
                          max={100000}
                          aria-label={t.orderLabel}
                          placeholder={t.orderLabel}
                          value={newsForm.sortOrder ?? ''}
                          onChange={(e) =>
                            setNewsForm({
                              ...newsForm,
                              sortOrder:
                                e.target.value === ''
                                  ? undefined
                                  : Math.max(
                                      1,
                                      Math.min(100000, Math.trunc(Number(e.target.value) || 1)),
                                    ),
                            })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg tabular-nums"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <textarea
                          rows={3}
                          placeholder="Text (DE)"
                          value={newsForm.summaryDe}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, summaryDe: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <textarea
                          rows={3}
                          placeholder="Tekst (HR)"
                          value={newsForm.summaryHr}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, summaryHr: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <textarea
                          rows={3}
                          placeholder="Summary (EN)"
                          value={newsForm.summaryEn}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, summaryEn: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                          <input
                            type="checkbox"
                            checked={newsForm.published}
                            onChange={(e) =>
                              setNewsForm({ ...newsForm, published: e.target.checked })
                            }
                          />
                          <span>{t.published}</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setShowNewsForm(false)}
                            className="px-3 py-1.5 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                          >
                            {t.save}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {sortedNews.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-4 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#5C554E] dark:text-[#B5ACA3] tabular-nums">
                            <span className="px-1.5 py-0.5 text-[11px] font-semibold bg-[#FAF8F5] dark:bg-[#25211D] border border-[#E4DDD3] dark:border-[#332D27] rounded text-[#1A1816] dark:text-[#F5F1EB]">
                              #{idx + 1}
                            </span>
                            <span className="font-semibold text-[#9E1B24] dark:text-[#E0525C]">
                              {item.published ? t.published : t.draft}
                            </span>
                            <span>·</span>
                            <span>{formatDateForLanguage(item.date, language)}</span>
                          </div>
                          <p className="font-serif text-lg font-semibold text-[#1A1816] dark:text-[#F5F1EB] truncate">
                            {getLocalizedField(
                              item as unknown as Record<string, unknown>,
                              'title',
                              language,
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0 || reorderingNews}
                            aria-label={`${t.moveUp}: ${item.titleDe}`}
                            onClick={() => handleMoveNews(item.id, 'up')}
                            className="p-2 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === sortedNews.length - 1 || reorderingNews}
                            aria-label={`${t.moveDown}: ${item.titleDe}`}
                            onClick={() => handleMoveNews(item.id, 'down')}
                            className="p-2 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.edit} ${item.titleDe}`}
                            onClick={() => {
                              setEditingNewsId(item.id);
                              setNewsForm({
                                titleDe: item.titleDe,
                                titleHr: item.titleHr,
                                titleEn: item.titleEn,
                                summaryDe: item.summaryDe,
                                summaryHr: item.summaryHr,
                                summaryEn: item.summaryEn,
                                date: item.date,
                                category: item.category,
                                published: item.published,
                                sortOrder: item.sortOrder ?? idx + 1,
                              });
                              setShowNewsForm(true);
                            }}
                            className="p-2 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.delete} ${item.titleDe}`}
                            onClick={async () => {
                              setActionError('');
                              try {
                                await deleteNewsAdmin(item.id);
                                await loadAdminData();
                                await onRefreshPublicData();
                              } catch {
                                setActionError(t.actionError);
                              }
                            }}
                            className="p-2 border border-[#E4DDD3] dark:border-[#332D27] text-[#9E1B24] dark:text-[#E0525C] rounded-lg hover:bg-[#9E1B24]/5 dark:hover:bg-[#9E1B24]/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* GALLERY TAB */}
              {activeTab === 'gallery' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGalleryId(null);
                        setGalForm({
                          titleDe: '',
                          titleHr: '',
                          titleEn: '',
                          captionDe: '',
                          captionHr: '',
                          captionEn: '',
                          category: 'stage',
                          region: 'Slavonija',
                          imageUrl: HERO_IMAGE,
                          year: '2026',
                          published: true,
                          sortOrder: getNextSortOrder(sortedGallery),
                        });
                        setShowGalleryForm(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>{t.addGallery}</span>
                    </button>
                  </div>

                  {showGalleryForm && (
                    <BoardGalleryForm
                      t={t}
                      galForm={galForm}
                      presets={PRESET_IMAGES}
                      onChange={setGalForm}
                      onSubmit={handleSaveGallery}
                      onCancel={() => setShowGalleryForm(false)}
                    />
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {sortedGallery.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-3.5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.titleDe}
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 object-cover rounded-lg border border-[#E4DDD3] dark:border-[#332D27] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-xs text-[#9E1B24] dark:text-[#E0525C] font-semibold tabular-nums">
                              <span className="px-1.5 py-0.5 text-[11px] bg-[#FAF8F5] dark:bg-[#25211D] border border-[#E4DDD3] dark:border-[#332D27] rounded text-[#1A1816] dark:text-[#F5F1EB]">
                                #{idx + 1}
                              </span>
                              <span className="truncate">
                                {item.published ? t.published : t.draft} · {item.region}
                              </span>
                            </p>
                            <p className="font-serif text-base font-semibold text-[#1A1816] dark:text-[#F5F1EB] truncate">
                              {getLocalizedField(
                                item as unknown as Record<string, unknown>,
                                'title',
                                language,
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0 || reorderingGallery}
                            aria-label={`${t.moveUp}: ${item.titleDe}`}
                            onClick={() => handleMoveGallery(item.id, 'up')}
                            className="p-1.5 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === sortedGallery.length - 1 || reorderingGallery}
                            aria-label={`${t.moveDown}: ${item.titleDe}`}
                            onClick={() => handleMoveGallery(item.id, 'down')}
                            className="p-1.5 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.edit} ${item.titleDe}`}
                            onClick={() => {
                              setEditingGalleryId(item.id);
                              setGalForm({
                                titleDe: item.titleDe,
                                titleHr: item.titleHr,
                                titleEn: item.titleEn,
                                captionDe: item.captionDe,
                                captionHr: item.captionHr,
                                captionEn: item.captionEn,
                                category: item.category,
                                region: item.region,
                                imageUrl: item.imageUrl,
                                year: item.year,
                                published: item.published,
                                sortOrder: item.sortOrder ?? idx + 1,
                              });
                              setShowGalleryForm(true);
                            }}
                            className="p-1.5 border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.delete} ${item.titleDe}`}
                            onClick={async () => {
                              setActionError('');
                              try {
                                await deleteGalleryAdmin(item.id);
                                await loadAdminData();
                                await onRefreshPublicData();
                              } catch {
                                setActionError(t.actionError);
                              }
                            }}
                            className="p-1.5 border border-[#E4DDD3] dark:border-[#332D27] text-[#9E1B24] dark:text-[#E0525C] rounded-lg hover:bg-[#9E1B24]/5 dark:hover:bg-[#9E1B24]/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* INQUIRIES TAB */}
              {activeTab === 'inquiries' && (
                <BoardInquiriesTab
                  t={t}
                  joinGroups={joinTranslations.groups}
                  language={language}
                  settings={settings}
                  inquiries={scopedInquiries}
                  isSuperAdmin={isSuperAdmin}
                  allowedInquiryGroups={allowedInquiryGroups}
                  manageableMemberGroups={manageableGroups}
                  mailStatus={mailStatus}
                  onStatusChange={async (id, status) => {
                    setActionError('');
                    setFeedback('');
                    const targetInq = scopedInquiries.find((item) => item.id === id);
                    if (!targetInq || !canViewInquiryGroup(authScope, targetInq.group)) {
                      setActionError(t.actionError);
                      return;
                    }
                    try {
                      await updateInquiryStatus(id, status, targetInq.resolvedAt);
                      await loadAdminData();
                    } catch {
                      setActionError(t.actionError);
                    }
                  }}
                  onDeleteInquiry={async (id) => {
                    setActionError('');
                    setFeedback('');
                    const targetInq = scopedInquiries.find((item) => item.id === id);
                    if (!targetInq || !canViewInquiryGroup(authScope, targetInq.group)) {
                      setActionError(t.actionError);
                      return;
                    }
                    try {
                      await deleteInquiryAdmin(id);
                      await loadAdminData();
                    } catch {
                      setActionError(t.actionError);
                    }
                  }}
                  onSaveReply={async (id, payload) => {
                    setActionError('');
                    setFeedback('');
                    const targetInq = scopedInquiries.find((item) => item.id === id);
                    if (!targetInq || !canViewInquiryGroup(authScope, targetInq.group)) {
                      setActionError(t.actionError);
                      return;
                    }
                    try {
                      await replyToInquiryAdmin(id, payload, targetInq.resolvedAt);
                      setFeedback(t.inquiryTools.replySavedMsg);
                      await loadAdminData();
                    } catch {
                      setActionError(t.actionError);
                    }
                  }}
                  onAdoptMember={async (inq) => {
                    setActionError('');
                    setFeedback('');
                    const mappedGroup: ClubMemberGroup =
                      inq.group === 'children' ||
                      inq.group === 'youth' ||
                      inq.group === 'adults' ||
                      inq.group === 'tambura'
                        ? inq.group
                        : 'adults';
                    if (
                      !canViewInquiryGroup(authScope, inq.group) ||
                      !canManageMemberGroup(authScope, mappedGroup)
                    ) {
                      setActionError(t.actionError);
                      return;
                    }
                    try {
                      await saveClubMemberAdmin({
                        memberNumber: '',
                        name: inq.name,
                        group: mappedGroup,
                        status: 'active',
                        joinedYear: String(new Date().getFullYear()),
                        phone: inq.phone,
                        email: inq.email,
                        note: inq.preferredDate ? `Probetraining (${inq.preferredDate})` : '',
                      });
                      if (inq.status === 'new') {
                        await updateInquiryStatus(inq.id, 'resolved', inq.resolvedAt);
                      }
                      setFeedback(t.overview.memberAdded);
                      await loadAdminData();
                    } catch {
                      setActionError(t.actionError);
                    }
                  }}
                />
              )}

              {/* SETTINGS & BOARD ACCESS TAB */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  {/* Seed Initial Content (requires all content + settings rights) */}
                  {(isSuperAdmin ||
                    (permissions.manageSettings &&
                      permissions.manageEvents &&
                      permissions.manageNews &&
                      permissions.manageGallery)) && (
                    <div className="p-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] flex items-center gap-2">
                          <Database
                            className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C]"
                            aria-hidden="true"
                          />
                          <span>{t.seedTitle}</span>
                        </h3>
                        <p className="text-xs text-[#5C554E] dark:text-[#B5ACA3] max-w-xl">
                          {t.seedDesc}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={seeding}
                        onClick={handleSeedData}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {seeding ? t.seeding : t.seedBtn}
                      </button>
                    </div>
                  )}

                  {/* Club Settings Form */}
                  {permissions.manageSettings && (
                    <form
                      onSubmit={handleSaveSettings}
                      className="p-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-4"
                    >
                      <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                        {t.tabs.settings}
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          required
                          placeholder="Vereinsname"
                          value={settingsForm.clubName}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, clubName: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          required
                          placeholder="Stadt / Standort"
                          value={settingsForm.city}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, city: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          required
                          placeholder="Adresse"
                          value={settingsForm.address}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, address: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          required
                          type="email"
                          placeholder="Kontakt-E-Mail"
                          value={settingsForm.email}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, email: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          placeholder="Telefon"
                          value={settingsForm.phone}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, phone: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <input
                          placeholder="Instagram (@account oder https://instagram.com/...)"
                          value={settingsForm.instagramUrl ?? ''}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <textarea
                          rows={2}
                          placeholder="Probenzeiten (DE)"
                          value={settingsForm.rehearsalScheduleDe}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              rehearsalScheduleDe: e.target.value,
                            })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Termini proba (HR)"
                          value={settingsForm.rehearsalScheduleHr}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              rehearsalScheduleHr: e.target.value,
                            })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Rehearsal Schedule (EN)"
                          value={settingsForm.rehearsalScheduleEn}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              rehearsalScheduleEn: e.target.value,
                            })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                        />
                      </div>

                      <button
                        type="submit"
                        className="px-5 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                      >
                        {t.save}
                      </button>
                    </form>
                  )}

                  {/* Board Invites & UID Authorizations */}
                  {permissions.manageAccess && (
                    <>
                      <div className="p-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] flex items-center gap-2">
                            <UserPlus
                              className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C]"
                              aria-hidden="true"
                            />
                            <span>{t.inviteTitle}</span>
                          </h3>
                          {!isSuperAdmin && (
                            <span className="text-[11px] text-[#5C554E] dark:text-[#B5ACA3]">
                              {t.superAdminOnlyHint}
                            </span>
                          )}
                        </div>

                        <form onSubmit={handleAddInvite} className="space-y-3">
                          <div className="flex flex-wrap gap-3">
                            <input
                              type="email"
                              required
                              placeholder={t.inviteEmailLabel}
                              value={inviteEmail}
                              onChange={(e) => setInviteEmail(e.target.value)}
                              className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                            />
                            <input
                              placeholder={t.inviteNameLabel}
                              value={inviteName}
                              onChange={(e) => setInviteName(e.target.value)}
                              className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                            />
                            <button
                              type="submit"
                              className="px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                            >
                              {t.inviteBtn}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3] mr-1">
                              {t.permissionsHeading}:
                            </span>
                            {PERMISSION_KEYS.map((key) => {
                              const disabled =
                                (key === 'manageAccess' || key === 'manageMembers') &&
                                !isSuperAdmin;
                              const checked = disabled ? false : invitePerms[key];
                              return (
                                <label
                                  key={key}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border ${
                                    disabled
                                      ? 'opacity-50 bg-[#FAF8F5] dark:bg-[#25211D] border-[#E4DDD3] dark:border-[#332D27] text-[#5C554E] dark:text-[#B5ACA3] cursor-not-allowed'
                                      : checked
                                        ? 'bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 border-[#9E1B24]/30 dark:border-[#E0525C]/40 text-[#1A1816] dark:text-[#F5F1EB] cursor-pointer'
                                        : 'bg-[#FAF8F5] dark:bg-[#141210] border-[#E4DDD3] dark:border-[#332D27] text-[#5C554E] dark:text-[#B5ACA3] cursor-pointer'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    disabled={disabled}
                                    checked={checked}
                                    onChange={(e) => {
                                      const nextChecked = e.target.checked;
                                      const nextPerms = {
                                        ...invitePerms,
                                        [key]: nextChecked,
                                      };
                                      setInvitePerms(nextPerms);
                                      if (!nextPerms.manageMembers && !nextPerms.manageInquiries) {
                                        setInviteMemberGroups([]);
                                      }
                                    }}
                                  />
                                  <span>{t.permLabels[key]}</span>
                                </label>
                              );
                            })}
                          </div>

                          {isSuperAdmin &&
                            (invitePerms.manageMembers || invitePerms.manageInquiries) && (
                            <div className="flex flex-wrap items-center gap-2 pt-1 pl-2 border-l-2 border-[#9E1B24]/30 dark:border-[#E0525C]/40">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3] mr-1">
                                {t.memberGroupsHeading}:
                              </span>
                              {ALL_MEMBER_GROUPS.map((g) => {
                                const checked = inviteMemberGroups.includes(g);
                                const label =
                                  g === 'tambura'
                                    ? t.overview.groupTambura
                                    : joinTranslations.groups[g];
                                return (
                                  <label
                                    key={g}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border cursor-pointer ${
                                      checked
                                        ? 'bg-[#14532D]/10 dark:bg-[#14532D]/35 border-[#14532D]/30 dark:border-[#6EE7B7]/35 text-[#14532D] dark:text-[#6EE7B7]'
                                        : 'bg-[#FAF8F5] dark:bg-[#141210] border-[#E4DDD3] dark:border-[#332D27] text-[#5C554E] dark:text-[#B5ACA3]'
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        setInviteMemberGroups((prev) =>
                                          e.target.checked
                                            ? normalizeMemberGroups([...prev, g])
                                            : prev.filter((item) => item !== g),
                                        );
                                      }}
                                    />
                                    <span>{label}</span>
                                  </label>
                                );
                              })}
                              {inviteMemberGroups.length === 0 && (
                                <span className="text-[11px] text-[#B45309] dark:text-[#FBBF24]">
                                  {t.memberGroupsEmptyHint}
                                </span>
                              )}
                            </div>
                          )}
                        </form>

                        {invites.length > 0 && (
                          <ul className="divide-y divide-[#E4DDD3] dark:divide-[#332D27] text-sm">
                            {invites.map((inv) => {
                              const isSelf =
                                (user?.email?.trim().toLowerCase() ?? '') ===
                                inv.email.trim().toLowerCase();
                              const isTargetSuperAdmin =
                                inv.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL;
                              const canDelete = canDeleteBoardInvite(
                                user?.email,
                                inv.email,
                                permissions.manageAccess,
                              );
                              const memberPerms =
                                inv.permissions ?? { ...DEFAULT_INVITE_PERMISSIONS };
                              const memberAllowedGroups = normalizeMemberGroups(inv.memberGroups);

                              return (
                                <li key={inv.id} className="py-3 space-y-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="min-w-0 flex flex-wrap items-center gap-2">
                                      <span className="font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                                        {inv.displayName}
                                      </span>
                                      <span className="text-[#5C554E] dark:text-[#B5ACA3] text-xs break-all">
                                        {inv.email}
                                      </span>
                                      {isTargetSuperAdmin && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 text-[#9E1B24] dark:text-[#FCA5A5] border border-[#9E1B24]/30 dark:border-[#E0525C]/40 rounded">
                                          <Crown className="w-3 h-3" aria-hidden="true" />
                                          <span>{t.roleSuperAdmin}</span>
                                        </span>
                                      )}
                                      {isSelf && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E] dark:text-[#B5ACA3] border border-[#E4DDD3] dark:border-[#332D27] rounded">
                                          <Lock className="w-3 h-3" aria-hidden="true" />
                                          <span>{t.selfProtectedBadge}</span>
                                        </span>
                                      )}
                                    </div>

                                    {canDelete && !isTargetSuperAdmin && (
                                      <button
                                        type="button"
                                        aria-label={`${t.delete} ${inv.email}`}
                                        onClick={async () => {
                                          setActionError('');
                                          setFeedback('');
                                          try {
                                            await deleteBoardInvite(inv.id);
                                            const stillAdmin = await onRefreshAuthAdmin();
                                            if (stillAdmin) {
                                              await loadAdminData();
                                            }
                                          } catch {
                                            setActionError(t.actionError);
                                          }
                                        }}
                                        className="p-1.5 text-[#9E1B24] dark:text-[#E0525C] hover:bg-[#9E1B24]/5 dark:hover:bg-[#9E1B24]/15 rounded cursor-pointer shrink-0"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>

                                  {!isTargetSuperAdmin && (
                                    <div className="space-y-2">
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {PERMISSION_KEYS.map((key) => {
                                          const active = memberPerms[key];
                                          if (isSuperAdmin) {
                                            return (
                                              <button
                                                key={key}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() =>
                                                  handleToggleInvitePermission(inv, key)
                                                }
                                                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                                                  active
                                                    ? 'bg-[#14532D]/10 dark:bg-[#14532D]/35 text-[#14532D] dark:text-[#6EE7B7] border-[#14532D]/30 dark:border-[#6EE7B7]/35 hover:bg-[#14532D]/20 dark:hover:bg-[#14532D]/50'
                                                    : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E] dark:text-[#B5ACA3] border-[#E4DDD3] dark:border-[#332D27] hover:border-[#9E1B24]/40 dark:hover:border-[#E0525C]/40'
                                                }`}
                                              >
                                                {active && (
                                                  <Check className="w-3 h-3" aria-hidden="true" />
                                                )}
                                                <span>{t.permLabels[key]}</span>
                                              </button>
                                            );
                                          }
                                          return (
                                            <span
                                              key={key}
                                              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border ${
                                                active
                                                  ? 'bg-[#14532D]/10 dark:bg-[#14532D]/30 text-[#14532D] dark:text-[#6EE7B7] border-[#14532D]/25 dark:border-[#6EE7B7]/30'
                                                  : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E]/70 dark:text-[#B5ACA3]/60 border-[#E4DDD3] dark:border-[#332D27]'
                                              }`}
                                            >
                                              {active && (
                                                <Check className="w-3 h-3" aria-hidden="true" />
                                              )}
                                              <span>{t.permLabels[key]}</span>
                                            </span>
                                          );
                                        })}
                                      </div>

                                      {(memberPerms.manageMembers || memberPerms.manageInquiries) && (
                                        <div className="flex flex-wrap items-center gap-1.5 pl-2 border-l-2 border-[#9E1B24]/30 dark:border-[#E0525C]/40">
                                          <span className="text-[11px] font-semibold text-[#5C554E] dark:text-[#B5ACA3] mr-1">
                                            {t.memberGroupsHeading}:
                                          </span>
                                          {ALL_MEMBER_GROUPS.map((g) => {
                                            const activeGroup = memberAllowedGroups.includes(g);
                                            const label =
                                              g === 'tambura'
                                                ? t.overview.groupTambura
                                                : joinTranslations.groups[g];
                                            if (isSuperAdmin) {
                                              return (
                                                <button
                                                  key={g}
                                                  type="button"
                                                  aria-pressed={activeGroup}
                                                  onClick={() =>
                                                    handleToggleInviteMemberGroup(inv, g)
                                                  }
                                                  className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                                                    activeGroup
                                                      ? 'bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 text-[#9E1B24] dark:text-[#FCA5A5] border-[#9E1B24]/30 dark:border-[#E0525C]/40'
                                                      : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E] dark:text-[#B5ACA3] border-[#E4DDD3] dark:border-[#332D27] hover:border-[#9E1B24]/40'
                                                  }`}
                                                >
                                                  {activeGroup && (
                                                    <Check className="w-3 h-3" aria-hidden="true" />
                                                  )}
                                                  <span>{label}</span>
                                                </button>
                                              );
                                            }
                                            return (
                                              <span
                                                key={g}
                                                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border ${
                                                  activeGroup
                                                    ? 'bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 text-[#9E1B24] dark:text-[#FCA5A5] border-[#9E1B24]/30 dark:border-[#E0525C]/40'
                                                    : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E]/70 dark:text-[#B5ACA3]/60 border-[#E4DDD3] dark:border-[#332D27]'
                                                }`}
                                              >
                                                {activeGroup && (
                                                  <Check className="w-3 h-3" aria-hidden="true" />
                                                )}
                                                <span>{label}</span>
                                              </span>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>

                      {/* UID Authorizations */}
                      <div className="p-5 bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-serif text-xl font-semibold text-[#1A1816] dark:text-[#F5F1EB] flex items-center gap-2">
                            <KeyRound
                              className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C]"
                              aria-hidden="true"
                            />
                            <span>{t.uidInviteTitle}</span>
                          </h3>
                          {!isSuperAdmin && (
                            <span className="text-[11px] text-[#5C554E] dark:text-[#B5ACA3]">
                              {t.superAdminOnlyHint}
                            </span>
                          )}
                        </div>

                        <form onSubmit={handleAddAdminUid} className="space-y-3">
                          <div className="flex flex-wrap gap-3">
                            <input
                              required
                              minLength={6}
                              placeholder={t.uidLabel}
                              value={adminUidInput}
                              onChange={(e) => setAdminUidInput(e.target.value)}
                              className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg font-mono"
                            />
                            <input
                              placeholder={t.uidNameLabel}
                              value={adminUidName}
                              onChange={(e) => setAdminUidName(e.target.value)}
                              className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
                            />
                            <button
                              type="submit"
                              className="px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                            >
                              {t.inviteBtn}
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3] mr-1">
                              {t.permissionsHeading}:
                            </span>
                            {PERMISSION_KEYS.map((key) => {
                              const disabled =
                                (key === 'manageAccess' || key === 'manageMembers') &&
                                !isSuperAdmin;
                              const checked = disabled ? false : uidPerms[key];
                              return (
                                <label
                                  key={key}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border ${
                                    disabled
                                      ? 'opacity-50 bg-[#FAF8F5] dark:bg-[#25211D] border-[#E4DDD3] dark:border-[#332D27] text-[#5C554E] dark:text-[#B5ACA3] cursor-not-allowed'
                                      : checked
                                        ? 'bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 border-[#9E1B24]/30 dark:border-[#E0525C]/40 text-[#1A1816] dark:text-[#F5F1EB] cursor-pointer'
                                        : 'bg-[#FAF8F5] dark:bg-[#141210] border-[#E4DDD3] dark:border-[#332D27] text-[#5C554E] dark:text-[#B5ACA3] cursor-pointer'
                                  }`}
                                >
                                  <input
                                    type="checkbox"
                                    disabled={disabled}
                                    checked={checked}
                                    onChange={(e) => {
                                      const nextChecked = e.target.checked;
                                      const nextPerms = {
                                        ...uidPerms,
                                        [key]: nextChecked,
                                      };
                                      setUidPerms(nextPerms);
                                      if (!nextPerms.manageMembers && !nextPerms.manageInquiries) {
                                        setUidMemberGroups([]);
                                      }
                                    }}
                                  />
                                  <span>{t.permLabels[key]}</span>
                                </label>
                              );
                            })}
                          </div>

                          {isSuperAdmin &&
                            (uidPerms.manageMembers || uidPerms.manageInquiries) && (
                            <div className="flex flex-wrap items-center gap-2 pt-1 pl-2 border-l-2 border-[#9E1B24]/30 dark:border-[#E0525C]/40">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C554E] dark:text-[#B5ACA3] mr-1">
                                {t.memberGroupsHeading}:
                              </span>
                              {ALL_MEMBER_GROUPS.map((g) => {
                                const checked = uidMemberGroups.includes(g);
                                const label =
                                  g === 'tambura'
                                    ? t.overview.groupTambura
                                    : joinTranslations.groups[g];
                                return (
                                  <label
                                    key={g}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border cursor-pointer ${
                                      checked
                                        ? 'bg-[#14532D]/10 dark:bg-[#14532D]/35 border-[#14532D]/30 dark:border-[#6EE7B7]/35 text-[#14532D] dark:text-[#6EE7B7]'
                                        : 'bg-[#FAF8F5] dark:bg-[#141210] border-[#E4DDD3] dark:border-[#332D27] text-[#5C554E] dark:text-[#B5ACA3]'
                                    }`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        setUidMemberGroups((prev) =>
                                          e.target.checked
                                            ? normalizeMemberGroups([...prev, g])
                                            : prev.filter((item) => item !== g),
                                        );
                                      }}
                                    />
                                    <span>{label}</span>
                                  </label>
                                );
                              })}
                              {uidMemberGroups.length === 0 && (
                                <span className="text-[11px] text-[#B45309] dark:text-[#FBBF24]">
                                  {t.memberGroupsEmptyHint}
                                </span>
                              )}
                            </div>
                          )}
                        </form>

                        {adminMembers.length > 0 && (
                          <ul className="divide-y divide-[#E4DDD3] dark:divide-[#332D27] text-sm">
                            {adminMembers.map((member) => {
                              const isSelf = (user?.uid ?? '') === member.uid;
                              const canDelete = canDeleteAdminMember(
                                user?.uid,
                                member.uid,
                                permissions.manageAccess,
                              );
                              const memberPerms =
                                member.permissions ?? { ...DEFAULT_INVITE_PERMISSIONS };
                              const memberAllowedGroups = normalizeMemberGroups(
                                member.memberGroups,
                              );

                              return (
                                <li key={member.id} className="py-3 space-y-2.5">
                                  <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="min-w-0 flex flex-wrap items-center gap-2">
                                      <span className="font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
                                        {member.displayName}
                                      </span>
                                      <span className="text-[#5C554E] dark:text-[#B5ACA3] text-xs font-mono break-all">
                                        {member.uid}
                                      </span>
                                      {isSelf && (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E] dark:text-[#B5ACA3] border border-[#E4DDD3] dark:border-[#332D27] rounded">
                                          <Lock className="w-3 h-3" aria-hidden="true" />
                                          <span>{t.selfProtectedBadge}</span>
                                        </span>
                                      )}
                                    </div>

                                    {canDelete && (
                                      <button
                                        type="button"
                                        aria-label={`${t.delete} ${member.uid}`}
                                        onClick={async () => {
                                          setActionError('');
                                          setFeedback('');
                                          try {
                                            await deleteAdminMember(member.id);
                                            const stillAdmin = await onRefreshAuthAdmin();
                                            if (stillAdmin) {
                                              await loadAdminData();
                                            }
                                          } catch {
                                            setActionError(t.actionError);
                                          }
                                        }}
                                        className="p-1.5 text-[#9E1B24] dark:text-[#E0525C] hover:bg-[#9E1B24]/5 dark:hover:bg-[#9E1B24]/15 rounded cursor-pointer shrink-0"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>

                                  <div className="space-y-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {PERMISSION_KEYS.map((key) => {
                                        const active = memberPerms[key];
                                        if (isSuperAdmin) {
                                          return (
                                            <button
                                              key={key}
                                              type="button"
                                              aria-pressed={active}
                                              onClick={() => handleToggleUidPermission(member, key)}
                                              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                                                active
                                                  ? 'bg-[#14532D]/10 dark:bg-[#14532D]/35 text-[#14532D] dark:text-[#6EE7B7] border-[#14532D]/30 dark:border-[#6EE7B7]/35 hover:bg-[#14532D]/20 dark:hover:bg-[#14532D]/50'
                                                  : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E] dark:text-[#B5ACA3] border-[#E4DDD3] dark:border-[#332D27] hover:border-[#9E1B24]/40 dark:hover:border-[#E0525C]/40'
                                              }`}
                                            >
                                              {active && (
                                                <Check className="w-3 h-3" aria-hidden="true" />
                                              )}
                                              <span>{t.permLabels[key]}</span>
                                            </button>
                                          );
                                        }
                                        return (
                                          <span
                                            key={key}
                                            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border ${
                                              active
                                                ? 'bg-[#14532D]/10 dark:bg-[#14532D]/30 text-[#14532D] dark:text-[#6EE7B7] border-[#14532D]/25 dark:border-[#6EE7B7]/30'
                                                : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E]/70 dark:text-[#B5ACA3]/60 border-[#E4DDD3] dark:border-[#332D27]'
                                            }`}
                                          >
                                            {active && (
                                              <Check className="w-3 h-3" aria-hidden="true" />
                                            )}
                                            <span>{t.permLabels[key]}</span>
                                          </span>
                                        );
                                      })}
                                    </div>

                                    {(memberPerms.manageMembers || memberPerms.manageInquiries) && (
                                      <div className="flex flex-wrap items-center gap-1.5 pl-2 border-l-2 border-[#9E1B24]/30 dark:border-[#E0525C]/40">
                                        <span className="text-[11px] font-semibold text-[#5C554E] dark:text-[#B5ACA3] mr-1">
                                          {t.memberGroupsHeading}:
                                        </span>
                                        {ALL_MEMBER_GROUPS.map((g) => {
                                          const activeGroup = memberAllowedGroups.includes(g);
                                          const label =
                                            g === 'tambura'
                                              ? t.overview.groupTambura
                                              : joinTranslations.groups[g];
                                          if (isSuperAdmin) {
                                            return (
                                              <button
                                                key={g}
                                                type="button"
                                                aria-pressed={activeGroup}
                                                onClick={() =>
                                                  handleToggleUidMemberGroup(member, g)
                                                }
                                                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                                                  activeGroup
                                                    ? 'bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 text-[#9E1B24] dark:text-[#FCA5A5] border-[#9E1B24]/30 dark:border-[#E0525C]/40'
                                                    : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E] dark:text-[#B5ACA3] border-[#E4DDD3] dark:border-[#332D27] hover:border-[#9E1B24]/40'
                                                }`}
                                              >
                                                {activeGroup && (
                                                  <Check className="w-3 h-3" aria-hidden="true" />
                                                )}
                                                <span>{label}</span>
                                              </button>
                                            );
                                          }
                                          return (
                                            <span
                                              key={g}
                                              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border ${
                                                activeGroup
                                                  ? 'bg-[#9E1B24]/10 dark:bg-[#9E1B24]/25 text-[#9E1B24] dark:text-[#FCA5A5] border-[#9E1B24]/30 dark:border-[#E0525C]/40'
                                                  : 'bg-[#FAF8F5] dark:bg-[#25211D] text-[#5C554E]/70 dark:text-[#B5ACA3]/60 border-[#E4DDD3] dark:border-[#332D27]'
                                              }`}
                                            >
                                              {activeGroup && (
                                                <Check className="w-3 h-3" aria-hidden="true" />
                                              )}
                                              <span>{label}</span>
                                            </span>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
