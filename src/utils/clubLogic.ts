import type {
  AdminMember,
  BoardInvite,
  BoardPermissions,
  BoardStatistics,
  ClubMember,
  ClubMemberGroup,
  EventCategory,
  EventItem,
  GalleryCategory,
  GalleryItem,
  InquiryFilterState,
  InquiryGroup,
  InquiryItem,
  InquiryStatus,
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

export const MAX_GALLERY_IMAGE_URL_LENGTH = 850_000;
const FALLBACK_GALLERY_IMAGE_URL = '/src/assets/images/hero_folklore_stage_1796750261339.jpg';
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(?:jpeg|jpg|png|webp|gif|avif);base64,[a-zA-Z0-9+/=]+$/i;

export function isAllowedGalleryImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_GALLERY_IMAGE_URL_LENGTH) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (SAFE_DATA_IMAGE_REGEX.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeGalleryPayload(
  input: Omit<GalleryItem, 'id' | 'authorUid'>,
): Omit<GalleryItem, 'id' | 'authorUid'> {
  const rawImageUrl = input.imageUrl.trim();
  const safeImageUrl = isAllowedGalleryImageUrl(rawImageUrl)
    ? rawImageUrl
    : FALLBACK_GALLERY_IMAGE_URL;

  return {
    titleDe: fillMultilingual(input.titleDe, input.titleHr, input.titleEn, 140) || 'Galeriebild',
    titleHr: fillMultilingual(input.titleHr, input.titleDe, input.titleEn, 140) || 'Fotografija',
    titleEn: fillMultilingual(input.titleEn, input.titleDe, input.titleHr, 140) || 'Gallery Photo',
    captionDe: input.captionDe.trim().slice(0, 600),
    captionHr: input.captionHr.trim().slice(0, 600),
    captionEn: input.captionEn.trim().slice(0, 600),
    category: input.category,
    region: input.region.trim().slice(0, 100),
    imageUrl: safeImageUrl,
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

export type ThemeMode = 'light' | 'dark';

export function resolveInitialTheme(
  saved: string | null | undefined,
  prefersDark: boolean,
): ThemeMode {
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  return prefersDark ? 'dark' : 'light';
}

export function validateEmailAuthInput(
  email: string,
  password: string,
  mode: 'login' | 'register' | 'reset',
  lang: Language,
): string | null {
  const cleanEmail = email.trim();
  if (!EMAIL_REGEX.test(cleanEmail)) {
    if (lang === 'hr') return 'Molimo unesite ispravnu e-mail adresu.';
    if (lang === 'en') return 'Please enter a valid email address.';
    return 'Bitte gib eine gültige E-Mail-Adresse ein.';
  }
  if (mode !== 'reset' && password.length < 6) {
    if (lang === 'hr') return 'Lozinka mora imati najmanje 6 znakova.';
    if (lang === 'en') return 'Password must be at least 6 characters.';
    return 'Das Passwort muss mindestens 6 Zeichen lang sein.';
  }
  return null;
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
      return 'Ova metoda prijave još nije aktivirana u Firebase konzoli (Authentication → Sign-in method).';
    }
    if (lang === 'en') {
      return 'This sign-in provider is not yet enabled in the Firebase Console (Authentication → Sign-in method).';
    }
    return 'Diese Anmeldemethode ist in der Firebase Console noch nicht aktiviert (Authentication → Sign-in method).';
  }

  if (
    combined.includes('invalid-credential') ||
    combined.includes('wrong-password') ||
    combined.includes('user-not-found')
  ) {
    if (lang === 'hr') return 'Neispravna e-mail adresa ili lozinka.';
    if (lang === 'en') return 'Invalid email address or password.';
    return 'E-Mail-Adresse oder Passwort ist nicht korrekt.';
  }

  if (combined.includes('email-already-in-use')) {
    if (lang === 'hr') return 'Račun s ovom e-mail adresom već postoji. Molimo prijavite se.';
    if (lang === 'en') return 'An account with this email already exists. Please sign in instead.';
    return 'Für diese E-Mail-Adresse existiert bereits ein Konto. Bitte melde dich an.';
  }

  if (combined.includes('weak-password')) {
    if (lang === 'hr') return 'Lozinka mora imati najmanje 6 znakova.';
    if (lang === 'en') return 'Password must be at least 6 characters.';
    return 'Das Passwort muss mindestens 6 Zeichen lang sein.';
  }

  if (combined.includes('popup-closed-by-user')) {
    if (lang === 'hr') return 'Prijava je prekinuta prije završetka.';
    if (lang === 'en') return 'Sign-in popup was closed before completion.';
    return 'Das Anmeldefenster wurde vorzeitig geschlossen.';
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

export const SUPER_ADMIN_EMAIL = 'josip.brdar10@gmail.com';

export const ALL_MEMBER_GROUPS: ClubMemberGroup[] = [
  'children',
  'youth',
  'adults',
  'tambura',
];

export const SUPER_ADMIN_PERMISSIONS: BoardPermissions = {
  manageEvents: true,
  manageNews: true,
  manageGallery: true,
  manageInquiries: true,
  manageMembers: true,
  manageSettings: true,
  manageAccess: true,
};

export const DEFAULT_INVITE_PERMISSIONS: BoardPermissions = {
  manageEvents: true,
  manageNews: true,
  manageGallery: true,
  manageInquiries: true,
  manageMembers: false,
  manageSettings: false,
  manageAccess: false,
};

export const LEGACY_BOARD_PERMISSIONS: BoardPermissions = {
  manageEvents: true,
  manageNews: true,
  manageGallery: true,
  manageInquiries: true,
  manageMembers: false,
  manageSettings: true,
  manageAccess: false,
};

export const EMPTY_PERMISSIONS: BoardPermissions = {
  manageEvents: false,
  manageNews: false,
  manageGallery: false,
  manageInquiries: false,
  manageMembers: false,
  manageSettings: false,
  manageAccess: false,
};

export function isSuperAdminUser(email: string | null | undefined, emailVerified: boolean): boolean {
  return emailVerified && (email?.trim().toLowerCase() ?? '') === SUPER_ADMIN_EMAIL;
}

export function normalizeBoardPermissions(
  raw: unknown,
  fallback: BoardPermissions = LEGACY_BOARD_PERMISSIONS,
): BoardPermissions {
  if (!raw || typeof raw !== 'object') {
    return { ...fallback };
  }
  const obj = raw as Record<string, unknown>;
  return {
    manageEvents: obj.manageEvents === true,
    manageNews: obj.manageNews === true,
    manageGallery: obj.manageGallery === true,
    manageInquiries: obj.manageInquiries === true,
    manageMembers: obj.manageMembers === true,
    manageSettings: obj.manageSettings === true,
    manageAccess: obj.manageAccess === true,
  };
}

export function sanitizePermissionsForActor(
  desired: BoardPermissions,
  actorIsSuperAdmin: boolean,
): BoardPermissions {
  const normalized = normalizeBoardPermissions(desired, DEFAULT_INVITE_PERMISSIONS);
  return {
    ...normalized,
    manageMembers: actorIsSuperAdmin ? normalized.manageMembers : false,
    manageAccess: actorIsSuperAdmin ? normalized.manageAccess : false,
  };
}

export function normalizeMemberGroups(raw: unknown): ClubMemberGroup[] {
  if (!Array.isArray(raw)) return [];
  const validSet = new Set<ClubMemberGroup>();
  for (const entry of raw) {
    if (
      entry === 'children' ||
      entry === 'youth' ||
      entry === 'adults' ||
      entry === 'tambura'
    ) {
      validSet.add(entry);
    }
  }
  return ALL_MEMBER_GROUPS.filter((g) => validSet.has(g));
}

export function sanitizeMemberGroupsForActor(
  desired: ClubMemberGroup[],
  manageMembersEnabled: boolean,
  actorIsSuperAdmin: boolean,
): ClubMemberGroup[] {
  if (!actorIsSuperAdmin || !manageMembersEnabled) {
    return [];
  }
  return normalizeMemberGroups(desired);
}

export function getManageableMemberGroups(auth: {
  isSuperAdmin: boolean;
  permissions: BoardPermissions;
  memberGroups: ClubMemberGroup[];
}): ClubMemberGroup[] {
  if (auth.isSuperAdmin) {
    return [...ALL_MEMBER_GROUPS];
  }
  if (!auth.permissions.manageMembers) {
    return [];
  }
  return normalizeMemberGroups(auth.memberGroups);
}

export function canManageMemberGroup(
  auth: {
    isSuperAdmin: boolean;
    permissions: BoardPermissions;
    memberGroups: ClubMemberGroup[];
  },
  group: string,
): boolean {
  if (auth.isSuperAdmin) {
    return (ALL_MEMBER_GROUPS as string[]).includes(group);
  }
  if (!auth.permissions.manageMembers) {
    return false;
  }
  return normalizeMemberGroups(auth.memberGroups).includes(group as ClubMemberGroup);
}

export function canDeleteBoardInvite(
  actorEmail: string | null | undefined,
  targetEmail: string,
  actorCanManageAccess: boolean,
): boolean {
  if (!actorCanManageAccess) return false;
  const actor = actorEmail?.trim().toLowerCase() ?? '';
  const target = targetEmail.trim().toLowerCase();
  if (!target) return false;
  return actor !== target;
}

export function canDeleteAdminMember(
  actorUid: string | null | undefined,
  targetUid: string,
  actorCanManageAccess: boolean,
): boolean {
  if (!actorCanManageAccess) return false;
  const actor = actorUid?.trim() ?? '';
  const target = targetUid.trim();
  if (!target) return false;
  return actor !== target;
}

export function timestampToMillis(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? 0 : value.getTime();
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (typeof value === 'object' && value !== null) {
    const maybe = value as { toMillis?: unknown; seconds?: unknown; nanoseconds?: unknown };
    if (typeof maybe.toMillis === 'function') {
      const ms = (maybe.toMillis as () => number)();
      return Number.isFinite(ms) ? ms : 0;
    }
    if (typeof maybe.seconds === 'number' && Number.isFinite(maybe.seconds)) {
      const nano = typeof maybe.nanoseconds === 'number' ? maybe.nanoseconds : 0;
      return maybe.seconds * 1000 + Math.floor(nano / 1_000_000);
    }
  }
  return 0;
}

const STATUS_PRIORITY_ORDER: Record<InquiryStatus, number> = {
  new: 0,
  contacted: 1,
  resolved: 2,
};

export function filterAndSortInquiries(
  inquiries: InquiryItem[],
  filters: InquiryFilterState,
): InquiryItem[] {
  const q = filters.search.trim().toLowerCase();

  return inquiries
    .filter((inq) => (filters.status === 'all' ? true : inq.status === filters.status))
    .filter((inq) => (filters.type === 'all' ? true : inq.type === filters.type))
    .filter((inq) => (filters.group === 'all' ? true : inq.group === filters.group))
    .filter((inq) => {
      if (!q) return true;
      const haystack = [
        inq.name,
        inq.email,
        inq.phone,
        inq.preferredDate,
        inq.message,
        inq.replySubject ?? '',
        inq.replyMessage ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    })
    .slice()
    .sort((a, b) => {
      if (filters.sort === 'nameAsc') {
        return a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
      }
      if (filters.sort === 'oldest') {
        const diff = timestampToMillis(a.createdAt) - timestampToMillis(b.createdAt);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
      }
      if (filters.sort === 'statusPriority') {
        const prio = STATUS_PRIORITY_ORDER[a.status] - STATUS_PRIORITY_ORDER[b.status];
        if (prio !== 0) return prio;
      }
      // Default: 'newest' (and tie-breaker for statusPriority)
      const diff = timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt);
      return diff !== 0 ? diff : a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
    });
}

export function computeBoardStatistics(input: {
  clubMembers: ClubMember[];
  boardInvites: BoardInvite[];
  adminMembers: AdminMember[];
  inquiries: InquiryItem[];
  events: EventItem[];
  news: NewsItem[];
  gallery: GalleryItem[];
}): BoardStatistics {
  const membersByGroup: Record<ClubMemberGroup, number> = {
    children: 0,
    youth: 0,
    adults: 0,
    tambura: 0,
  };
  let activeMembers = 0;
  let passiveMembers = 0;

  for (const m of input.clubMembers) {
    if (m.status === 'active') activeMembers += 1;
    else passiveMembers += 1;
    if (m.group in membersByGroup) {
      membersByGroup[m.group] += 1;
    }
  }

  const uniqueEmails = new Set<string>([SUPER_ADMIN_EMAIL]);
  for (const inv of input.boardInvites) {
    const clean = inv.email.trim().toLowerCase();
    if (clean) uniqueEmails.add(clean);
  }
  const boardTeamCount = uniqueEmails.size + input.adminMembers.length;

  const inquiriesByStatus: Record<InquiryStatus, number> = {
    new: 0,
    contacted: 0,
    resolved: 0,
  };
  const inquiriesByGroup: Record<InquiryGroup, number> = {
    children: 0,
    youth: 0,
    adults: 0,
    tambura: 0,
    general: 0,
  };
  const inquiriesByLanguage: Record<Language, number> = {
    de: 0,
    hr: 0,
    en: 0,
  };

  let trialInquiries = 0;
  let contactInquiries = 0;
  let repliedInquiries = 0;

  for (const inq of input.inquiries) {
    if (inq.type === 'trial') trialInquiries += 1;
    else contactInquiries += 1;

    if (inq.status in inquiriesByStatus) inquiriesByStatus[inq.status] += 1;
    if (inq.group in inquiriesByGroup) inquiriesByGroup[inq.group] += 1;
    if (inq.language in inquiriesByLanguage) inquiriesByLanguage[inq.language] += 1;
    if (inq.replyMessage && inq.replyMessage.trim().length > 0) {
      repliedInquiries += 1;
    }
  }

  const totalInquiries = input.inquiries.length;
  const openInquiries = inquiriesByStatus.new + inquiriesByStatus.contacted;
  const resolutionRatePct =
    totalInquiries > 0 ? Math.round((inquiriesByStatus.resolved / totalInquiries) * 100) : 0;

  return {
    totalMembers: input.clubMembers.length,
    activeMembers,
    passiveMembers,
    membersByGroup,
    boardTeamCount,
    totalInquiries,
    trialInquiries,
    contactInquiries,
    openInquiries,
    repliedInquiries,
    inquiriesByStatus,
    inquiriesByGroup,
    inquiriesByLanguage,
    resolutionRatePct,
    publishedEvents: input.events.filter((e) => e.published).length,
    totalEvents: input.events.length,
    publishedNews: input.news.filter((n) => n.published).length,
    totalNews: input.news.length,
    publishedGallery: input.gallery.filter((g) => g.published).length,
    totalGallery: input.gallery.length,
  };
}

export function buildDefaultReplyTemplate(
  inquiry: InquiryItem,
  settings: SiteSettings,
  fallbackLanguage: Language = 'de',
): { subject: string; body: string } {
  const lang: Language = inquiry.language || fallbackLanguage;
  const club = settings.clubName || 'FA Fra Filip Grabovac';
  const schedule =
    lang === 'hr'
      ? settings.rehearsalScheduleHr
      : lang === 'en'
        ? settings.rehearsalScheduleEn
        : settings.rehearsalScheduleDe;

  if (lang === 'hr') {
    const subject =
      inquiry.type === 'trial'
        ? `Vaša prijava za probu – ${club}`
        : `Odgovor na vaš upit – ${club}`;
    const body = [
      `Poštovani/a ${inquiry.name},`,
      '',
      inquiry.type === 'trial'
        ? `hvala vam na interesu i prijavi za probni trening u našem ansamblu ${club}.`
        : `hvala vam na poruci upućenoj društvu ${club}.`,
      schedule ? `Naše redovite probe održavaju se: ${schedule} (${settings.address}).` : '',
      '',
      'Radujemo se vašem dolasku i razgovoru!',
      '',
      `Srdačan pozdrav,\nUprava ${club}`,
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n');
    return { subject, body };
  }

  if (lang === 'en') {
    const subject =
      inquiry.type === 'trial'
        ? `Your trial rehearsal inquiry – ${club}`
        : `Reply to your message – ${club}`;
    const body = [
      `Dear ${inquiry.name},`,
      '',
      inquiry.type === 'trial'
        ? `thank you for your interest in joining a trial rehearsal with ${club}.`
        : `thank you for reaching out to ${club}.`,
      schedule ? `Our regular rehearsals take place: ${schedule} (${settings.address}).` : '',
      '',
      'We look forward to welcoming you soon!',
      '',
      `Warm regards,\n${club} Board`,
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n');
    return { subject, body };
  }

  const subject =
    inquiry.type === 'trial'
      ? `Deine Probetraining-Anfrage – ${club}`
      : `Antwort auf deine Nachricht – ${club}`;
  const body = [
    `Hallo ${inquiry.name},`,
    '',
    inquiry.type === 'trial'
      ? `vielen Dank für dein Interesse an einem Probetraining bei ${club}.`
      : `vielen Dank für deine Nachricht an ${club}.`,
    schedule ? `Unsere regulären Proben finden statt: ${schedule} (${settings.address}).` : '',
    '',
    'Wir freuen uns darauf, dich bald persönlich kennenzulernen!',
    '',
    `Herzliche Grüße,\nVorstand ${club}`,
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');
  return { subject, body };
}

export function buildInquiryReplyMailto(params: {
  recipientEmail: string;
  subject: string;
  body: string;
}): string | null {
  const email = params.recipientEmail.trim();
  if (!EMAIL_REGEX.test(email)) return null;
  const subject = params.subject.trim().slice(0, 200);
  const body = params.body.trim().slice(0, 2500);
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function sanitizeClubMemberPayload(
  input: Omit<ClubMember, 'id' | 'addedBy' | 'createdAt' | 'updatedAt'>,
): Omit<ClubMember, 'id' | 'addedBy' | 'createdAt' | 'updatedAt'> & {
  memberNumber: string;
  phone: string;
} {
  const validGroups: ClubMemberGroup[] = ['children', 'youth', 'adults', 'tambura'];
  const cleanGroup: ClubMemberGroup = validGroups.includes(input.group) ? input.group : 'adults';
  const cleanStatus = input.status === 'passive' ? 'passive' : 'active';
  const cleanName = (input.name.trim() || 'Mitglied').slice(0, 120);
  const cleanEmail = input.email.trim().slice(0, 160);
  const cleanPhone = (input.phone ?? '').trim().slice(0, 50);
  const cleanMemberNumber = (input.memberNumber ?? '').trim().slice(0, 30);
  return {
    memberNumber: cleanMemberNumber,
    name: cleanName.length >= 2 ? cleanName : `${cleanName} `.slice(0, 2).padEnd(2, '.'),
    group: cleanGroup,
    status: cleanStatus,
    joinedYear: input.joinedYear.trim().slice(0, 10),
    phone: cleanPhone,
    email: cleanEmail,
    note: input.note.trim().slice(0, 400),
  };
}

function escapeCsvCell(value: string): string {
  const clean = value.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  if (clean.includes(';') || clean.includes('"') || clean.includes('\n')) {
    return `"${clean.replace(/"/g, '""')}"`;
  }
  return clean;
}

export function buildMembersExportFilename(
  group: ClubMemberGroup | 'all',
  dateStr: string = new Date().toISOString().slice(0, 10),
): string {
  const safeDate = DATE_REGEX.test(dateStr) ? dateStr : new Date().toISOString().slice(0, 10);
  const slugMap: Record<ClubMemberGroup | 'all', string> = {
    all: 'alle-gruppen',
    children: 'kindergruppe',
    youth: 'jugendgruppe',
    adults: 'erwachsene',
    tambura: 'tambura',
  };
  return `mitglieder-${slugMap[group]}-${safeDate}.csv`;
}

export function buildMembersCsvExport(input: {
  members: ClubMember[];
  group: ClubMemberGroup | 'all';
  groupLabels: Record<ClubMemberGroup, string>;
  statusLabels: Record<'active' | 'passive', string>;
  headers: {
    memberNumber: string;
    name: string;
    group: string;
    status: string;
    joinedYear: string;
    phone: string;
    email: string;
    note: string;
  };
}): { csvContent: string; rowCount: number } {
  const filtered = input.members
    .filter((m) => (input.group === 'all' ? true : m.group === input.group))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' }));

  const headerRow = [
    input.headers.memberNumber,
    input.headers.name,
    input.headers.group,
    input.headers.status,
    input.headers.joinedYear,
    input.headers.phone,
    input.headers.email,
    input.headers.note,
  ]
    .map(escapeCsvCell)
    .join(';');

  const dataRows = filtered.map((member) =>
    [
      member.memberNumber ?? '',
      member.name,
      input.groupLabels[member.group] ?? member.group,
      input.statusLabels[member.status] ?? member.status,
      member.joinedYear,
      member.phone ?? '',
      member.email,
      member.note,
    ]
      .map(escapeCsvCell)
      .join(';'),
  );

  return {
    csvContent: `\uFEFF${[headerRow, ...dataRows].join('\r\n')}`,
    rowCount: filtered.length,
  };
}

