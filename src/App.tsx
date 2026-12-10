import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from './firebase';
import { TRANSLATIONS } from './data/translations';
import {
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_NEWS,
  DEFAULT_SITE_SETTINGS,
} from './data/defaultContent';
import {
  fetchPublicEvents,
  fetchPublicGallery,
  fetchPublicNews,
  fetchSiteSettings,
  getBoardAuthState,
} from './services/firestoreService';
import type {
  BoardAuthState,
  EventItem,
  GalleryItem,
  InquiryGroup,
  InquiryType,
  Language,
  NewsItem,
  SiteSettings,
} from './types/club';
import {
  EMPTY_PERMISSIONS,
  filterAndSortEvents,
  isBoardPortalRoute,
  resolveInitialTheme,
  type ThemeMode,
} from './utils/clubLogic';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PleterDivider } from './components/PleterDivider';
import { AboutAndGroupsSection } from './components/AboutAndGroupsSection';
import { TamburaSection } from './components/TamburaSection';
import { EventsAndNewsSection } from './components/EventsAndNewsSection';
import { GallerySection } from './components/GallerySection';
import { JoinAndContactSection } from './components/JoinAndContactSection';
import { Footer } from './components/Footer';
import { BoardPortalModal } from './components/BoardPortalModal';

const STORAGE_LANG_KEY = 'ffg_language';
const STORAGE_THEME_KEY = 'ffg_theme';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    const prefersDark =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return resolveInitialTheme(saved, prefersDark);
  } catch {
    return 'light';
  }
}

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    if (saved === 'de' || saved === 'hr' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'de';
}

export default function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [events, setEvents] = useState<EventItem[]>(DEFAULT_EVENTS);
  const [news, setNews] = useState<NewsItem[]>(DEFAULT_NEWS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [boardAuth, setBoardAuth] = useState<BoardAuthState>({
    isAdmin: false,
    isSuperAdmin: false,
    permissions: EMPTY_PERMISSIONS,
    memberGroups: [],
  });
  const [boardOpen, setBoardOpen] = useState(() =>
    isBoardPortalRoute(window.location.hash, window.location.search),
  );

  const [preselectedGroup, setPreselectedGroup] = useState<InquiryGroup>('youth');
  const [preselectedType, setPreselectedType] = useState<InquiryType>('trial');

  const t = TRANSLATIONS[language];

  const handleChangeLanguage = (lang: Language) => {
    setLanguage(lang);
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const loadPublicContent = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [evRes, newsRes, galRes, settingsRes] = await Promise.allSettled([
        fetchPublicEvents(),
        fetchPublicNews(),
        fetchPublicGallery(),
        fetchSiteSettings(),
      ]);

      if (evRes.status === 'fulfilled' && evRes.value.length > 0) {
        setEvents(evRes.value);
      }
      if (newsRes.status === 'fulfilled' && newsRes.value.length > 0) {
        setNews(newsRes.value);
      }
      if (galRes.status === 'fulfilled' && galRes.value.length > 0) {
        setGallery(galRes.value);
      }
      if (settingsRes.status === 'fulfilled' && settingsRes.value) {
        const fetched = settingsRes.value;
        const resolvedInstagram =
          !fetched.instagramUrl ||
          fetched.instagramUrl === 'https://www.instagram.com/fa.fra.filip.grabovac/'
            ? DEFAULT_SITE_SETTINGS.instagramUrl
            : fetched.instagramUrl;
        setSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...fetched,
          instagramUrl: resolvedInstagram,
        });
      }
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicContent();
  }, [loadPublicContent]);

  const refreshAuthAdmin = useCallback(async (): Promise<boolean> => {
    const currentUser = auth.currentUser;
    setUser(currentUser);
    if (currentUser) {
      const nextState = await getBoardAuthState(
        currentUser.uid,
        currentUser.email,
        currentUser.emailVerified,
      );
      setBoardAuth(nextState);
      return nextState.isAdmin;
    }
    setBoardAuth({
      isAdmin: false,
      isSuperAdmin: false,
      permissions: { ...EMPTY_PERMISSIONS },
      memberGroups: [],
    });
    return false;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const nextState = await getBoardAuthState(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified,
        );
        setBoardAuth(nextState);
      } else {
        setBoardAuth({
          isAdmin: false,
          isSuperAdmin: false,
          permissions: { ...EMPTY_PERMISSIONS },
          memberGroups: [],
        });
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (isBoardPortalRoute(window.location.hash, window.location.search)) {
        setBoardOpen(true);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleCloseBoard = () => {
    setBoardOpen(false);
    const hash = window.location.hash.toLowerCase();
    if (hash === '#vorstand' || hash === '#admin') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const nextEvent = useMemo(() => {
    const sorted = filterAndSortEvents(events, 'all', false);
    return sorted[0] ?? null;
  }, [events]);

  const scrollToJoinForm = (group: InquiryGroup = 'youth', type: InquiryType = 'trial') => {
    setPreselectedGroup(group);
    setPreselectedType(type);
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#FAF8F5] dark:bg-[#141210] text-[#1A1816] dark:text-[#F5F1EB] transition-colors duration-200">
        <Navbar
          language={language}
          onChangeLanguage={handleChangeLanguage}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          t={t.nav}
          onJoinClick={() => scrollToJoinForm('youth', 'trial')}
        />

        <main className="flex-1">
          <HeroSection
            t={t.hero}
            language={language}
            settings={settings}
            nextEvent={nextEvent}
            onJoinClick={() => scrollToJoinForm('youth', 'trial')}
          />

          <PleterDivider />

          <AboutAndGroupsSection
            t={t.about}
            language={language}
            onSelectGroupForTrial={(group) => scrollToJoinForm(group, 'trial')}
          />

          <TamburaSection
            t={t.tambura}
            onJoinTambura={() => scrollToJoinForm('tambura', 'trial')}
          />

          <EventsAndNewsSection
            t={t.events}
            language={language}
            events={events}
            news={news}
            loading={loadingPublic}
          />

          <GallerySection
            t={t.gallery}
            language={language}
            items={gallery}
          />

          <JoinAndContactSection
            t={t.join}
            language={language}
            settings={settings}
            preselectedGroup={preselectedGroup}
            preselectedType={preselectedType}
          />
        </main>

        <Footer
          t={t.footer}
          nav={t.nav}
          language={language}
          onChangeLanguage={handleChangeLanguage}
          instagramUrl={settings.instagramUrl}
          onOpenBoard={() => setBoardOpen(true)}
        />

        <BoardPortalModal
          open={boardOpen}
          onClose={handleCloseBoard}
          t={t.board}
          joinTranslations={t.join}
          language={language}
          user={user}
          isAdmin={boardAuth.isAdmin}
          isSuperAdmin={boardAuth.isSuperAdmin}
          permissions={boardAuth.permissions}
          memberGroups={boardAuth.memberGroups}
          settings={settings}
          onRefreshPublicData={loadPublicContent}
          onRefreshAuthAdmin={refreshAuthAdmin}
        />
      </div>
    </ErrorBoundary>
  );
}
