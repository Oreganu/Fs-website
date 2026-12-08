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
  checkIsBoardAdmin,
  fetchPublicEvents,
  fetchPublicGallery,
  fetchPublicNews,
  fetchSiteSettings,
} from './services/firestoreService';
import type {
  EventItem,
  GalleryItem,
  InquiryGroup,
  InquiryType,
  Language,
  NewsItem,
  SiteSettings,
} from './types/club';
import { filterAndSortEvents, isBoardPortalRoute } from './utils/clubLogic';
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
  const [events, setEvents] = useState<EventItem[]>(DEFAULT_EVENTS);
  const [news, setNews] = useState<NewsItem[]>(DEFAULT_NEWS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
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

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const allowed = await checkIsBoardAdmin(currentUser.uid, currentUser.email);
        setIsAdmin(allowed);
      } else {
        setIsAdmin(false);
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
      <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1A1816]">
        <Navbar
          language={language}
          onChangeLanguage={handleChangeLanguage}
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
          isAdmin={isAdmin}
          settings={settings}
          onRefreshPublicData={loadPublicContent}
        />
      </div>
    </ErrorBoundary>
  );
}
