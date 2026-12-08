import { useCallback, useEffect, useState } from 'react';
import {
  linkWithPopup,
  signInAnonymously,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Check,
  Database,
  KeyRound,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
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
  deleteEventAdmin,
  deleteGalleryAdmin,
  deleteInquiryAdmin,
  deleteNewsAdmin,
  fetchAdminMembers,
  fetchAllEventsAdmin,
  fetchAllGalleryAdmin,
  fetchAllNewsAdmin,
  fetchBoardInvites,
  fetchInquiriesAdmin,
  saveEventAdmin,
  saveGalleryAdmin,
  saveNewsAdmin,
  saveSiteSettingsAdmin,
  seedInitialClubData,
  updateInquiryStatus,
} from '../services/firestoreService';
import type {
  AdminMember,
  BoardInvite,
  EventCategory,
  EventItem,
  GalleryCategory,
  GalleryItem,
  InquiryItem,
  InquiryStatus,
  Language,
  NewsCategory,
  NewsItem,
  SiteSettings,
} from '../types/club';
import {
  formatDateForLanguage,
  getLocalizedField,
  mapAuthErrorToMessage,
} from '../utils/clubLogic';

interface BoardPortalModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationBundle['board'];
  joinTranslations: TranslationBundle['join'];
  language: Language;
  user: User | null;
  isAdmin: boolean;
  settings: SiteSettings;
  onRefreshPublicData: () => Promise<void>;
}

type AdminTab = 'events' | 'news' | 'gallery' | 'inquiries' | 'settings';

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
  settings,
  onRefreshPublicData,
}: BoardPortalModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('events');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [invites, setInvites] = useState<BoardInvite[]>([]);
  const [adminMembers, setAdminMembers] = useState<AdminMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [authError, setAuthError] = useState('');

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
  });

  // Gallery editor state
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [showGalleryForm, setShowGalleryForm] = useState(false);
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
  });

  // Settings & invite state
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [adminUidInput, setAdminUidInput] = useState('');
  const [adminUidName, setAdminUidName] = useState('');
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const loadAdminData = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoading(true);
    try {
      const [evList, newsList, galList, inqList, invList, memberList] = await Promise.all([
        fetchAllEventsAdmin(),
        fetchAllNewsAdmin(),
        fetchAllGalleryAdmin(),
        fetchInquiriesAdmin(),
        fetchBoardInvites(),
        fetchAdminMembers(),
      ]);
      setEvents(evList);
      setNews(newsList);
      setGallery(galList);
      setInquiries(inqList);
      setInvites(invList);
      setAdminMembers(memberList);
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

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
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(mapAuthErrorToMessage(error, language));
    }
  };

  const handleAnonymousSignIn = async () => {
    setAuthError('');
    try {
      await signInAnonymously(auth);
    } catch (error) {
      setAuthError(mapAuthErrorToMessage(error, language));
    }
  };

  const handleLinkGoogle = async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    try {
      await linkWithPopup(auth.currentUser, googleProvider);
    } catch (error) {
      setAuthError(mapAuthErrorToMessage(error, language));
    }
  };

  const handleSignOut = async () => {
    setAuthError('');
    await signOut(auth);
  };

  const handleSeedData = async () => {
    setSeeding(true);
    setFeedback('');
    try {
      await seedInitialClubData();
      await loadAdminData();
      await onRefreshPublicData();
      setFeedback(t.seedDone);
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveEventAdmin(evForm, editingEventId ?? undefined);
    setShowEventForm(false);
    setEditingEventId(null);
    await loadAdminData();
    await onRefreshPublicData();
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveNewsAdmin(newsForm, editingNewsId ?? undefined);
    setShowNewsForm(false);
    setEditingNewsId(null);
    await loadAdminData();
    await onRefreshPublicData();
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveGalleryAdmin(galForm, editingGalleryId ?? undefined);
    setShowGalleryForm(false);
    setEditingGalleryId(null);
    await loadAdminData();
    await onRefreshPublicData();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSiteSettingsAdmin(settingsForm);
    await onRefreshPublicData();
    setFeedback(t.settingsSaved);
  };

  const handleAddInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    await addBoardInvite(inviteEmail, inviteName);
    setInviteEmail('');
    setInviteName('');
    await loadAdminData();
  };

  const handleAddAdminUid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUidInput.trim()) return;
    await addAdminMemberByUid(adminUidInput, adminUidName);
    setAdminUidInput('');
    setAdminUidName('');
    await loadAdminData();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="max-w-5xl w-full bg-[#FAF8F5] border border-[#E4DDD3] rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-white border-b border-[#E4DDD3] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1A1816]">{t.title}</h2>
            <p className="text-xs text-[#5C554E]">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5C554E] bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg hover:text-[#9E1B24] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.signOutBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeBtn}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E4DDD3] text-[#1A1816] hover:bg-[#F1EDE6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {!user ? (
            <div className="max-w-md mx-auto py-10 text-center space-y-5">
              <p className="text-sm text-[#5C554E] leading-relaxed">{t.signInPrompt}</p>
              {authError && (
                <p
                  className="text-xs text-[#9E1B24] bg-[#9E1B24]/5 border border-[#9E1B24]/25 rounded-lg p-3 text-left"
                  role="alert"
                >
                  {authError}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>{t.signInBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleAnonymousSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1A1816] bg-white border border-[#E4DDD3] rounded-lg hover:border-[#9E1B24] hover:text-[#9E1B24] transition-colors cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{t.anonSignInBtn}</span>
                </button>
              </div>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-lg mx-auto py-8 bg-white border border-[#E4DDD3] rounded-xl p-6 space-y-4">
              <h3 className="font-serif text-2xl font-semibold text-[#9E1B24]">
                {user.isAnonymous ? t.anonSessionTitle : t.noAccessTitle}
              </h3>
              <p className="text-sm text-[#5C554E] leading-relaxed">
                {user.isAnonymous ? t.anonSessionBody : t.noAccessBody}
              </p>
              <div className="space-y-1">
                {user.isAnonymous && (
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C554E]">
                    {t.anonUidLabel}
                  </p>
                )}
                <p className="text-xs font-mono text-[#1A1816] bg-[#FAF8F5] px-3 py-2 rounded-lg border border-[#E4DDD3] break-all">
                  {user.isAnonymous ? user.uid : user.email}
                </p>
              </div>
              {authError && (
                <p
                  className="text-xs text-[#9E1B24] bg-[#9E1B24]/5 border border-[#9E1B24]/25 rounded-lg p-3"
                  role="alert"
                >
                  {authError}
                </p>
              )}
              {user.isAnonymous && (
                <div className="pt-1 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleLinkGoogle}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] transition-colors cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.linkGoogleBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#1A1816] bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg hover:border-[#9E1B24] transition-colors cursor-pointer"
                  >
                    <span>{t.signInBtn}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Admin Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DDD3] pb-4">
                <div
                  role="tablist"
                  className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E4DDD3] rounded-lg"
                >
                  {(['events', 'news', 'gallery', 'inquiries', 'settings'] as AdminTab[]).map(
                    (tab) => (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab}
                        onClick={() => {
                          setActiveTab(tab);
                          setFeedback('');
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          activeTab === tab
                            ? 'bg-[#9E1B24] text-white'
                            : 'text-[#5C554E] hover:text-[#1A1816]'
                        }`}
                      >
                        {t.tabs[tab]}
                        {tab === 'inquiries' && inquiries.length > 0
                          ? ` (${inquiries.length})`
                          : ''}
                      </button>
                    ),
                  )}
                </div>

                {feedback && (
                  <p className="text-xs font-semibold text-[#14532D] inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{feedback}</span>
                  </p>
                )}
              </div>

              {loading && (
                <p className="text-xs text-[#5C554E]">Daten werden geladen …</p>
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
                      className="bg-white border border-[#E4DDD3] rounded-xl p-5 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          required
                          placeholder="Titel (DE)"
                          value={evForm.titleDe}
                          onChange={(e) => setEvForm({ ...evForm, titleDe: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <input
                          placeholder="Naslov (HR)"
                          value={evForm.titleHr}
                          onChange={(e) => setEvForm({ ...evForm, titleHr: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <input
                          placeholder="Title (EN)"
                          value={evForm.titleEn}
                          onChange={(e) => setEvForm({ ...evForm, titleEn: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="date"
                          required
                          value={evForm.date}
                          onChange={(e) => setEvForm({ ...evForm, date: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg tabular-nums"
                        />
                        <input
                          placeholder="Uhrzeit (z. B. 18:30)"
                          value={evForm.time}
                          onChange={(e) => setEvForm({ ...evForm, time: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <input
                          required
                          placeholder="Ort"
                          value={evForm.location}
                          onChange={(e) => setEvForm({ ...evForm, location: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <select
                          value={evForm.category}
                          onChange={(e) =>
                            setEvForm({ ...evForm, category: e.target.value as EventCategory })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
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
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Opis (HR)"
                          value={evForm.descriptionHr}
                          onChange={(e) =>
                            setEvForm({ ...evForm, descriptionHr: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Description (EN)"
                          value={evForm.descriptionEn}
                          onChange={(e) =>
                            setEvForm({ ...evForm, descriptionEn: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1816]">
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
                            className="px-3 py-1.5 text-xs font-semibold border border-[#E4DDD3] rounded-lg cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg cursor-pointer"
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
                        className="p-4 bg-white border border-[#E4DDD3] rounded-xl flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#5C554E] tabular-nums">
                            <span className="font-semibold text-[#9E1B24]">
                              {ev.published ? t.published : t.draft}
                            </span>
                            <span>·</span>
                            <span>{formatDateForLanguage(ev.date, language)}</span>
                            <span>·</span>
                            <span className="truncate">{ev.location}</span>
                          </div>
                          <p className="font-serif text-lg font-semibold text-[#1A1816] truncate">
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
                            className="p-2 border border-[#E4DDD3] rounded-lg hover:bg-[#FAF8F5] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.delete} ${ev.titleDe}`}
                            onClick={async () => {
                              await deleteEventAdmin(ev.id);
                              await loadAdminData();
                              await onRefreshPublicData();
                            }}
                            className="p-2 border border-[#E4DDD3] text-[#9E1B24] rounded-lg hover:bg-[#9E1B24]/5 cursor-pointer"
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
                        });
                        setShowNewsForm(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>{t.addNews}</span>
                    </button>
                  </div>

                  {showNewsForm && (
                    <form
                      onSubmit={handleSaveNews}
                      className="bg-white border border-[#E4DDD3] rounded-xl p-5 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          required
                          placeholder="Überschrift (DE)"
                          value={newsForm.titleDe}
                          onChange={(e) => setNewsForm({ ...newsForm, titleDe: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <input
                          placeholder="Naslov (HR)"
                          value={newsForm.titleHr}
                          onChange={(e) => setNewsForm({ ...newsForm, titleHr: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <input
                          placeholder="Headline (EN)"
                          value={newsForm.titleEn}
                          onChange={(e) => setNewsForm({ ...newsForm, titleEn: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="date"
                          required
                          value={newsForm.date}
                          onChange={(e) => setNewsForm({ ...newsForm, date: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg tabular-nums"
                        />
                        <select
                          value={newsForm.category}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, category: e.target.value as NewsCategory })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        >
                          <option value="announcement">Ankündigung / Obavijest</option>
                          <option value="report">Rückblick / Izvještaj</option>
                          <option value="heritage">Kultur & Tracht / Baština</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <textarea
                          rows={3}
                          placeholder="Text (DE)"
                          value={newsForm.summaryDe}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, summaryDe: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <textarea
                          rows={3}
                          placeholder="Tekst (HR)"
                          value={newsForm.summaryHr}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, summaryHr: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <textarea
                          rows={3}
                          placeholder="Summary (EN)"
                          value={newsForm.summaryEn}
                          onChange={(e) =>
                            setNewsForm({ ...newsForm, summaryEn: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold">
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
                            className="px-3 py-1.5 text-xs font-semibold border border-[#E4DDD3] rounded-lg cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg cursor-pointer"
                          >
                            {t.save}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {news.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-white border border-[#E4DDD3] rounded-xl flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#5C554E] tabular-nums">
                            <span className="font-semibold text-[#9E1B24]">
                              {item.published ? t.published : t.draft}
                            </span>
                            <span>·</span>
                            <span>{formatDateForLanguage(item.date, language)}</span>
                          </div>
                          <p className="font-serif text-lg font-semibold text-[#1A1816] truncate">
                            {getLocalizedField(
                              item as unknown as Record<string, unknown>,
                              'title',
                              language,
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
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
                              });
                              setShowNewsForm(true);
                            }}
                            className="p-2 border border-[#E4DDD3] rounded-lg hover:bg-[#FAF8F5] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.delete} ${item.titleDe}`}
                            onClick={async () => {
                              await deleteNewsAdmin(item.id);
                              await loadAdminData();
                              await onRefreshPublicData();
                            }}
                            className="p-2 border border-[#E4DDD3] text-[#9E1B24] rounded-lg hover:bg-[#9E1B24]/5 cursor-pointer"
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
                        });
                        setShowGalleryForm(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>{t.addGallery}</span>
                    </button>
                  </div>

                  {showGalleryForm && (
                    <form
                      onSubmit={handleSaveGallery}
                      className="bg-white border border-[#E4DDD3] rounded-xl p-5 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          required
                          placeholder="Titel (DE)"
                          value={galForm.titleDe}
                          onChange={(e) => setGalForm({ ...galForm, titleDe: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <input
                          placeholder="Naslov (HR)"
                          value={galForm.titleHr}
                          onChange={(e) => setGalForm({ ...galForm, titleHr: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <input
                          placeholder="Title (EN)"
                          value={galForm.titleEn}
                          onChange={(e) => setGalForm({ ...galForm, titleEn: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select
                          value={galForm.category}
                          onChange={(e) =>
                            setGalForm({
                              ...galForm,
                              category: e.target.value as GalleryCategory,
                            })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        >
                          <option value="stage">Bühne / Pozornica</option>
                          <option value="costumes">Trachten / Narodne nošnje</option>
                          <option value="rehearsal">Proben / Probe</option>
                        </select>
                        <input
                          placeholder="Region (z. B. Posavina)"
                          value={galForm.region}
                          onChange={(e) => setGalForm({ ...galForm, region: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <input
                          placeholder="Jahr (z. B. 2026)"
                          value={galForm.year}
                          onChange={(e) => setGalForm({ ...galForm, year: e.target.value })}
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg tabular-nums"
                        />
                      </div>

                      <div className="space-y-2">
                        <input
                          required
                          placeholder="Bild-URL (https://... oder Vereinsarchiv)"
                          value={galForm.imageUrl}
                          onChange={(e) => setGalForm({ ...galForm, imageUrl: e.target.value })}
                          className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {PRESET_IMAGES.map((preset) => (
                            <button
                              key={preset.url}
                              type="button"
                              onClick={() => setGalForm({ ...galForm, imageUrl: preset.url })}
                              className="px-2.5 py-1 text-xs bg-[#FAF8F5] border border-[#E4DDD3] rounded hover:border-[#9E1B24] cursor-pointer"
                            >
                              {preset.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <textarea
                          rows={2}
                          placeholder="Bildtext (DE)"
                          value={galForm.captionDe}
                          onChange={(e) =>
                            setGalForm({ ...galForm, captionDe: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Opis (HR)"
                          value={galForm.captionHr}
                          onChange={(e) =>
                            setGalForm({ ...galForm, captionHr: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                        <textarea
                          rows={2}
                          placeholder="Caption (EN)"
                          value={galForm.captionEn}
                          onChange={(e) =>
                            setGalForm({ ...galForm, captionEn: e.target.value })
                          }
                          className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold">
                          <input
                            type="checkbox"
                            checked={galForm.published}
                            onChange={(e) =>
                              setGalForm({ ...galForm, published: e.target.checked })
                            }
                          />
                          <span>{t.published}</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setShowGalleryForm(false)}
                            className="px-3 py-1.5 text-xs font-semibold border border-[#E4DDD3] rounded-lg cursor-pointer"
                          >
                            {t.cancel}
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg cursor-pointer"
                          >
                            {t.save}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {gallery.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 bg-white border border-[#E4DDD3] rounded-xl flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.titleDe}
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 object-cover rounded-lg border border-[#E4DDD3] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs text-[#9E1B24] font-semibold">
                              {item.published ? t.published : t.draft} · {item.region}
                            </p>
                            <p className="font-serif text-base font-semibold text-[#1A1816] truncate">
                              {getLocalizedField(
                                item as unknown as Record<string, unknown>,
                                'title',
                                language,
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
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
                              });
                              setShowGalleryForm(true);
                            }}
                            className="p-2 border border-[#E4DDD3] rounded-lg hover:bg-[#FAF8F5] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`${t.delete} ${item.titleDe}`}
                            onClick={async () => {
                              await deleteGalleryAdmin(item.id);
                              await loadAdminData();
                              await onRefreshPublicData();
                            }}
                            className="p-2 border border-[#E4DDD3] text-[#9E1B24] rounded-lg hover:bg-[#9E1B24]/5 cursor-pointer"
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
                <div className="space-y-3">
                  {inquiries.length === 0 ? (
                    <div className="p-6 bg-white border border-[#E4DDD3] rounded-xl text-sm text-[#5C554E]">
                      {t.emptyInquiries}
                    </div>
                  ) : (
                    inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="p-5 bg-white border border-[#E4DDD3] rounded-xl space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C554E]">
                              <span className="font-semibold text-[#9E1B24] uppercase">
                                {inq.type}
                              </span>
                              <span>·</span>
                              <span>{joinTranslations.groups[inq.group]}</span>
                              {inq.preferredDate && (
                                <>
                                  <span>·</span>
                                  <span className="tabular-nums">{inq.preferredDate}</span>
                                </>
                              )}
                            </div>
                            <h4 className="font-serif text-xl font-semibold text-[#1A1816]">
                              {inq.name}
                            </h4>
                            <p className="text-xs text-[#5C554E]">
                              {inq.email}
                              {inq.phone ? ` · ${inq.phone}` : ''}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Status für ${inq.name}`}
                              value={inq.status}
                              onChange={async (e) => {
                                await updateInquiryStatus(
                                  inq.id,
                                  e.target.value as InquiryStatus,
                                );
                                await loadAdminData();
                              }}
                              className="px-2.5 py-1.5 text-xs font-semibold bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                            >
                              <option value="new">{t.statusLabels.new}</option>
                              <option value="contacted">{t.statusLabels.contacted}</option>
                              <option value="resolved">{t.statusLabels.resolved}</option>
                            </select>

                            <button
                              type="button"
                              aria-label={`${t.delete} ${inq.name}`}
                              onClick={async () => {
                                await deleteInquiryAdmin(inq.id);
                                await loadAdminData();
                              }}
                              className="p-2 border border-[#E4DDD3] text-[#9E1B24] rounded-lg hover:bg-[#9E1B24]/5 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-sm text-[#1A1816] bg-[#FAF8F5] p-3.5 rounded-lg border border-[#E4DDD3]">
                          {inq.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* SETTINGS & BOARD ACCESS TAB */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  {/* Seed Initial Content */}
                  <div className="p-5 bg-white border border-[#E4DDD3] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-serif text-xl font-semibold text-[#1A1816] flex items-center gap-2">
                        <Database className="w-4 h-4 text-[#9E1B24]" aria-hidden="true" />
                        <span>{t.seedTitle}</span>
                      </h3>
                      <p className="text-xs text-[#5C554E] max-w-xl">{t.seedDesc}</p>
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

                  {/* Club Settings Form */}
                  <form
                    onSubmit={handleSaveSettings}
                    className="p-5 bg-white border border-[#E4DDD3] rounded-xl space-y-4"
                  >
                    <h3 className="font-serif text-xl font-semibold text-[#1A1816]">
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
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                      <input
                        required
                        placeholder="Stadt / Standort"
                        value={settingsForm.city}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, city: e.target.value })
                        }
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                      <input
                        required
                        placeholder="Adresse"
                        value={settingsForm.address}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, address: e.target.value })
                        }
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                      <input
                        required
                        type="email"
                        placeholder="Kontakt-E-Mail"
                        value={settingsForm.email}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, email: e.target.value })
                        }
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                      <input
                        placeholder="Telefon"
                        value={settingsForm.phone}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, phone: e.target.value })
                        }
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                      <input
                        placeholder="Instagram (@account oder https://instagram.com/...)"
                        value={settingsForm.instagramUrl ?? ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                        }
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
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
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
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
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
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
                        className="px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] cursor-pointer"
                    >
                      {t.save}
                    </button>
                  </form>

                  {/* Board Invites */}
                  <div className="p-5 bg-white border border-[#E4DDD3] rounded-xl space-y-4">
                    <h3 className="font-serif text-xl font-semibold text-[#1A1816] flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-[#9E1B24]" aria-hidden="true" />
                      <span>{t.inviteTitle}</span>
                    </h3>

                    <form onSubmit={handleAddInvite} className="flex flex-wrap gap-3">
                      <input
                        type="email"
                        required
                        placeholder={t.inviteEmailLabel}
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                      <input
                        placeholder={t.inviteNameLabel}
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg cursor-pointer"
                      >
                        {t.inviteBtn}
                      </button>
                    </form>

                    {invites.length > 0 && (
                      <ul className="divide-y divide-[#E4DDD3] text-sm">
                        {invites.map((inv) => (
                          <li
                            key={inv.id}
                            className="py-2 flex items-center justify-between gap-4"
                          >
                            <div>
                              <span className="font-semibold text-[#1A1816]">
                                {inv.displayName}
                              </span>
                              <span className="text-[#5C554E] ml-2 text-xs">{inv.email}</span>
                            </div>
                            <button
                              type="button"
                              aria-label={`${t.delete} ${inv.email}`}
                              onClick={async () => {
                                await deleteBoardInvite(inv.id);
                                await loadAdminData();
                              }}
                              className="p-1.5 text-[#9E1B24] hover:bg-[#9E1B24]/5 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* UID Authorizations (including anonymous / shared club devices) */}
                  <div className="p-5 bg-white border border-[#E4DDD3] rounded-xl space-y-4">
                    <h3 className="font-serif text-xl font-semibold text-[#1A1816] flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#9E1B24]" aria-hidden="true" />
                      <span>{t.uidInviteTitle}</span>
                    </h3>

                    <form onSubmit={handleAddAdminUid} className="flex flex-wrap gap-3">
                      <input
                        required
                        minLength={6}
                        placeholder={t.uidLabel}
                        value={adminUidInput}
                        onChange={(e) => setAdminUidInput(e.target.value)}
                        className="flex-1 min-w-[200px] px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg font-mono"
                      />
                      <input
                        placeholder={t.uidNameLabel}
                        value={adminUidName}
                        onChange={(e) => setAdminUidName(e.target.value)}
                        className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F5] border border-[#E4DDD3] rounded-lg"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg cursor-pointer"
                      >
                        {t.inviteBtn}
                      </button>
                    </form>

                    {adminMembers.length > 0 && (
                      <ul className="divide-y divide-[#E4DDD3] text-sm">
                        {adminMembers.map((member) => (
                          <li
                            key={member.id}
                            className="py-2 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-[#1A1816]">
                                {member.displayName}
                              </span>
                              <span className="text-[#5C554E] ml-2 text-xs font-mono break-all">
                                {member.uid}
                              </span>
                            </div>
                            <button
                              type="button"
                              aria-label={`${t.delete} ${member.uid}`}
                              onClick={async () => {
                                await deleteAdminMember(member.id);
                                await loadAdminData();
                              }}
                              className="p-1.5 text-[#9E1B24] hover:bg-[#9E1B24]/5 rounded cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
