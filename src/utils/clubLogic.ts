import type {
  EventCategory,
  EventItem,
  GalleryCategory,
  GalleryItem,
  InquiryGroup,
  InquiryType,
  Language,
  NewsItem,
  SiteSettings,
} from '../types/club';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export function getLocalizedField(
  item: Record<string, unknown>,
  baseKey: string,
  lang: Language,
): string {
  const suffix = lang === 'de' ? 'De' : lang === 'hr' ? 'Hr' : 'En';
  const primary = item[`${baseKey}${suffix}`];
  if (typeof primary === 'string' && primary.trim().length > 0) {
    return primary;
  }
  for (const fallbackSuffix of ['De', 'Hr', 'En']) {
    const val = item[`${baseKey}${fallbackSuffix}`];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val;
    }
  }
  return '';
}

export function filterAndSortEvents(
  events: EventItem[],
  category: EventCategory | 'all',
  includeUnpublished = false,
): EventItem[] {
  return events
    .filter((ev) => (includeUnpublished ? true : ev.published))
    .filter((ev) => (category === 'all' ? true : ev.category === category))
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function filterAndSortNews(
  items: NewsItem[],
  includeUnpublished = false,
): NewsItem[] {
  return items
    .filter((item) => (includeUnpublished ? true : item.published))
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function filterGalleryItems(
  items: GalleryItem[],
  category: GalleryCategory | 'all',
  includeUnpublished = false,
): GalleryItem[] {
  return items
    .filter((item) => (includeUnpublished ? true : item.published))
    .filter((item) => (category === 'all' ? true : item.category === category));
}

export function formatDateForLanguage(dateStr: string, lang: Language): string {
  if (!DATE_REGEX.test(dateStr)) return dateStr;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  const locale = lang === 'de' ? 'de-DE' : lang === 'hr' ? 'hr-HR' : 'en-GB';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);
}

export interface InquiryFormInput {
  type: InquiryType;
  name: string;
  email: string;
  phone: string;
  group: InquiryGroup;
  preferredDate: string;
  message: string;
  language: Language;
}

export interface InquiryValidationErrors {
  name?: string;
  email?: string;
  message?: string;
  phone?: string;
}

const VALIDATION_COPY: Record<
  Language,
  {
    nameRequired: string;
    emailInvalid: string;
    messageRequired: string;
    phoneTooLong: string;
  }
> = {
  de: {
    nameRequired: 'Bitte gib deinen vollständigen Namen an (mind. 2 Zeichen).',
    emailInvalid: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    messageRequired: 'Bitte schreibe uns eine kurze Nachricht (mind. 3 Zeichen).',
    phoneTooLong: 'Die Telefonnummer darf maximal 50 Zeichen lang sein.',
  },
  hr: {
    nameRequired: 'Molimo unesite svoje ime i prezime (najmanje 2 znaka).',
    emailInvalid: 'Molimo unesite ispravnu e-mail adresu.',
    messageRequired: 'Molimo napišite kratku poruku (najmanje 3 znaka).',
    phoneTooLong: 'Broj telefona smije imati najviše 50 znakova.',
  },
  en: {
    nameRequired: 'Please enter your full name (at least 2 characters).',
    emailInvalid: 'Please enter a valid email address.',
    messageRequired: 'Please write a short message (at least 3 characters).',
    phoneTooLong: 'Phone number must be 50 characters or fewer.',
  },
};

export function validateInquiryForm(input: InquiryFormInput): {
  valid: boolean;
  errors: InquiryValidationErrors;
  sanitized: InquiryFormInput;
} {
  const copy = VALIDATION_COPY[input.language] || VALIDATION_COPY.de;
  const name = input.name.trim().slice(0, 120);
  const email = input.email.trim().slice(0, 160);
  const phone = input.phone.trim();
  const preferredDate = input.preferredDate.trim().slice(0, 40);
  const message = input.message.trim().slice(0, 2000);

  const errors: InquiryValidationErrors = {};

  if (name.length < 2) {
    errors.name = copy.nameRequired;
  }
  if (!EMAIL_REGEX.test(email)) {
    errors.email = copy.emailInvalid;
  }
  if (phone.length > 50) {
    errors.phone = copy.phoneTooLong;
  }
  if (message.length < 3) {
    errors.message = copy.messageRequired;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      type: input.type,
      name,
      email,
      phone: phone.slice(0, 50),
      group: input.group,
      preferredDate,
      message,
      language: input.language,
    },
  };
}

function fillMultilingual(primary: string, alt1: string, alt2: string, maxLen: number): string {
  const chosen = primary.trim() || alt1.trim() || alt2.trim();
  return chosen.slice(0, maxLen);
}

export function sanitizeEventPayload(
  input: Omit<EventItem, 'id' | 'authorUid'>,
): Omit<EventItem, 'id' | 'authorUid'> {
  const safeDate = DATE_REGEX.test(input.date.trim())
    ? input.date.trim()
    : new Date().toISOString().slice(0, 10);

  return {
    titleDe: fillMultilingual(input.titleDe, input.titleHr, input.titleEn, 140) || 'Vereinstermin',
    titleHr: fillMultilingual(input.titleHr, input.titleDe, input.titleEn, 140) || 'Događaj',
    titleEn: fillMultilingual(input.titleEn, input.titleDe, input.titleHr, 140) || 'Club Event',
    descriptionDe: input.descriptionDe.trim().slice(0, 1500),
    descriptionHr: input.descriptionHr.trim().slice(0, 1500),
    descriptionEn: input.descriptionEn.trim().slice(0, 1500),
    date: safeDate,
    time: input.time.trim().slice(0, 40),
    location: (input.location.trim() || 'Mainz').slice(0, 160),
    category: input.category,
    published: Boolean(input.published),
  };
}

export function sanitizeNewsPayload(
  input: Omit<NewsItem, 'id' | 'authorUid'>,
): Omit<NewsItem, 'id' | 'authorUid'> {
  const safeDate = DATE_REGEX.test(input.date.trim())
    ? input.date.trim()
    : new Date().toISOString().slice(0, 10);

  return {
    titleDe: fillMultilingual(input.titleDe, input.titleHr, input.titleEn, 160) || 'Mitteilung',
    titleHr: fillMultilingual(input.titleHr, input.titleDe, input.titleEn, 160) || 'Obavijest',
    titleEn: fillMultilingual(input.titleEn, input.titleDe, input.titleHr, 160) || 'Announcement',
    summaryDe: input.summaryDe.trim().slice(0, 1500),
    summaryHr: input.summaryHr.trim().slice(0, 1500),
    summaryEn: input.summaryEn.trim().slice(0, 1500),
    date: safeDate,
    category: input.category,
    published: Boolean(input.published),
  };
}

export function sanitizeGalleryPayload(
  input: Omit<GalleryItem, 'id' | 'authorUid'>,
): Omit<GalleryItem, 'id' | 'authorUid'> {
  return {
    titleDe: fillMultilingual(input.titleDe, input.titleHr, input.titleEn, 140) || 'Galeriebild',
    titleHr: fillMultilingual(input.titleHr, input.titleDe, input.titleEn, 140) || 'Fotografija',
    titleEn: fillMultilingual(input.titleEn, input.titleDe, input.titleHr, 140) || 'Gallery Photo',
    captionDe: input.captionDe.trim().slice(0, 600),
    captionHr: input.captionHr.trim().slice(0, 600),
    captionEn: input.captionEn.trim().slice(0, 600),
    category: input.category,
    region: input.region.trim().slice(0, 100),
    imageUrl: (input.imageUrl.trim() || '/src/assets/images/hero_folklore_stage_1796750261339.jpg').slice(0, 500),
    year: input.year.trim().slice(0, 20),
    published: Boolean(input.published),
  };
}

const IG_HANDLE_REGEX = /^[a-zA-Z0-9._]{1,60}$/;

export function normalizeInstagramLink(raw: string): { url: string; handle: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { url: '', handle: '' };
  }

  // Direct handle like @fa.fra.filip.grabovac or fa.fra.filip.grabovac
  const withoutAt = trimmed.replace(/^@+/, '');
  if (!trimmed.includes('/') && !trimmed.includes(':') && IG_HANDLE_REGEX.test(withoutAt)) {
    return {
      url: `https://www.instagram.com/${withoutAt}/`.slice(0, 240),
      handle: `@${withoutAt}`,
    };
  }

  try {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(candidate);
    const host = parsed.hostname.toLowerCase();
    if (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      (host === 'instagram.com' || host === 'www.instagram.com' || host === 'instagr.am')
    ) {
      const pathPart = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      if (pathPart && IG_HANDLE_REGEX.test(pathPart)) {
        return {
          url: `https://www.instagram.com/${pathPart}/`.slice(0, 240),
          handle: `@${pathPart}`,
        };
      }
      return {
        url: 'https://www.instagram.com/',
        handle: 'Instagram',
      };
    }
  } catch {
    // ignore malformed URLs
  }

  return { url: '', handle: '' };
}

export function isBoardPortalRoute(hash: string, search: string): boolean {
  const normalizedHash = hash.trim().toLowerCase();
  if (normalizedHash === '#vorstand' || normalizedHash === '#admin') {
    return true;
  }
  const params = new URLSearchParams(search);
  return params.has('vorstand') || params.has('admin');
}

const UID_REGEX = /^[a-zA-Z0-9_-]{6,128}$/;

export function isValidFirebaseUid(uid: string): boolean {
  return UID_REGEX.test(uid.trim());
}

export function mapAuthErrorToMessage(error: unknown, lang: Language): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  const msg = error instanceof Error ? error.message : String(error ?? '');
  const combined = `${code} ${msg}`.toLowerCase();

  if (
    combined.includes('operation-not-allowed') ||
    combined.includes('admin-restricted-operation')
  ) {
    if (lang === 'hr') {
      return 'Anonimna prijava još nije aktivirana u Firebase konzoli (Authentication → Sign-in method → Anonymous).';
    }
    if (lang === 'en') {
      return 'Anonymous sign-in is not yet enabled in the Firebase Console (Authentication → Sign-in method → Anonymous).';
    }
    return 'Die anonyme Anmeldung ist in der Firebase Console noch nicht aktiviert (Authentication → Sign-in method → Anonym).';
  }

  if (combined.includes('popup-closed-by-user')) {
    if (lang === 'hr') return 'Prijava je prekinuta prije završetka.';
    if (lang === 'en') return 'Sign-in popup was closed before completion.';
    return 'Das Anmeldefenster wurde vorzeitig geschlossen.';
  }

  if (combined.includes('credential-already-in-use')) {
    if (lang === 'hr') return 'Ovaj Google račun već postoji. Koristite izravnu Google prijavu.';
    if (lang === 'en') return 'This Google account is already in use. Please sign in directly with Google.';
    return 'Dieses Google-Konto wird bereits verwendet. Bitte melde dich direkt mit Google an.';
  }

  return msg || (lang === 'hr' ? 'Prijava nije uspjela.' : lang === 'en' ? 'Sign-in failed.' : 'Anmeldung fehlgeschlagen.');
}

export function sanitizeSiteSettingsPayload(
  input: Omit<SiteSettings, 'updatedBy'>,
): Omit<SiteSettings, 'updatedBy'> {
  const email = input.email.trim().slice(0, 160);
  const ig = normalizeInstagramLink(input.instagramUrl ?? '');
  return {
    clubName: (input.clubName.trim() || 'FA Fra Filip Grabovac').slice(0, 100),
    city: (input.city.trim() || 'Mainz').slice(0, 100),
    address: (input.address.trim() || 'HKZ Mainz').slice(0, 200),
    email: EMAIL_REGEX.test(email) ? email : 'info@fa-fra-filip-grabovac.de',
    phone: input.phone.trim().slice(0, 60),
    instagramUrl: ig.url.slice(0, 240),
    rehearsalScheduleDe: input.rehearsalScheduleDe.trim().slice(0, 400),
    rehearsalScheduleHr: input.rehearsalScheduleHr.trim().slice(0, 400),
    rehearsalScheduleEn: input.rehearsalScheduleEn.trim().slice(0, 400),
  };
}
