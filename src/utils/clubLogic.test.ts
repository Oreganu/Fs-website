import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortEvents,
  filterAndSortNews,
  filterGalleryItems,
  formatDateForLanguage,
  getLocalizedField,
  isBoardPortalRoute,
  isValidFirebaseUid,
  mapAuthErrorToMessage,
  normalizeInstagramLink,
  sanitizeEventPayload,
  sanitizeGalleryPayload,
  sanitizeSiteSettingsPayload,
  validateInquiryForm,
} from './clubLogic';
import type { EventItem, GalleryItem, NewsItem } from '../types/club';

test('getLocalizedField returns requested language and falls back cleanly', () => {
  const sample = {
    titleDe: 'Frühlingskonzert',
    titleHr: 'Proljetni koncert',
    titleEn: '',
  };
  assert.equal(getLocalizedField(sample, 'title', 'hr'), 'Proljetni koncert');
  assert.equal(getLocalizedField(sample, 'title', 'de'), 'Frühlingskonzert');
  assert.equal(getLocalizedField(sample, 'title', 'en'), 'Frühlingskonzert');
});

test('filterAndSortEvents hides unpublished events publicly and sorts chronologically', () => {
  const events: EventItem[] = [
    {
      id: '2',
      titleDe: 'Später',
      titleHr: 'Kasnije',
      titleEn: 'Later',
      descriptionDe: '',
      descriptionHr: '',
      descriptionEn: '',
      date: '2027-05-10',
      time: '19:00',
      location: 'Mainz',
      category: 'festival',
      published: true,
    },
    {
      id: '1',
      titleDe: 'Früher',
      titleHr: 'Ranije',
      titleEn: 'Earlier',
      descriptionDe: '',
      descriptionHr: '',
      descriptionEn: '',
      date: '2027-02-14',
      time: '18:00',
      location: 'Nieder-Olm',
      category: 'performance',
      published: true,
    },
    {
      id: '3',
      titleDe: 'Entwurf',
      titleHr: 'Nacrt',
      titleEn: 'Draft',
      descriptionDe: '',
      descriptionHr: '',
      descriptionEn: '',
      date: '2027-01-05',
      time: '17:00',
      location: 'Mainz',
      category: 'performance',
      published: false,
    },
  ];

  const publicAll = filterAndSortEvents(events, 'all', false);
  assert.deepEqual(
    publicAll.map((e) => e.id),
    ['1', '2'],
  );

  const adminPerf = filterAndSortEvents(events, 'performance', true);
  assert.deepEqual(
    adminPerf.map((e) => e.id),
    ['3', '1'],
  );
});

test('filterAndSortNews orders newest first', () => {
  const news: NewsItem[] = [
    {
      id: 'old',
      titleDe: 'Alt',
      titleHr: 'Staro',
      titleEn: 'Old',
      summaryDe: '',
      summaryHr: '',
      summaryEn: '',
      date: '2026-03-01',
      category: 'report',
      published: true,
    },
    {
      id: 'new',
      titleDe: 'Neu',
      titleHr: 'Novo',
      titleEn: 'New',
      summaryDe: '',
      summaryHr: '',
      summaryEn: '',
      date: '2026-11-20',
      category: 'announcement',
      published: true,
    },
  ];
  assert.deepEqual(
    filterAndSortNews(news).map((n) => n.id),
    ['new', 'old'],
  );
});

test('filterGalleryItems filters by category', () => {
  const items: GalleryItem[] = [
    {
      id: 'a',
      titleDe: 'Tracht',
      titleHr: 'Nošnja',
      titleEn: 'Costume',
      captionDe: '',
      captionHr: '',
      captionEn: '',
      category: 'costumes',
      region: 'Slavonija',
      imageUrl: '/x.jpg',
      year: '2025',
      published: true,
    },
    {
      id: 'b',
      titleDe: 'Bühne',
      titleHr: 'Pozornica',
      titleEn: 'Stage',
      captionDe: '',
      captionHr: '',
      captionEn: '',
      category: 'stage',
      region: 'Dalmacija',
      imageUrl: '/y.jpg',
      year: '2025',
      published: true,
    },
  ];

  assert.equal(filterGalleryItems(items, 'costumes').length, 1);
  assert.equal(filterGalleryItems(items, 'all').length, 2);
});

test('validateInquiryForm rejects invalid email and short inputs in active language', () => {
  const bad = validateInquiryForm({
    type: 'trial',
    name: 'A',
    email: 'invalid-email',
    phone: '',
    group: 'youth',
    preferredDate: '',
    message: 'Hi',
    language: 'hr',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name?.includes('najmanje 2'));
  assert.ok(bad.errors.email?.includes('ispravnu'));
  assert.ok(bad.errors.message?.includes('najmanje 3'));

  const good = validateInquiryForm({
    type: 'trial',
    name: '  Ana Kovačević  ',
    email: '  ana@example.com ',
    phone: ' +49 170 123456 ',
    group: 'adults',
    preferredDate: '2027-01-15',
    message: 'Ich möchte gerne beim Probetraining mitmachen.',
    language: 'de',
  });
  assert.equal(good.valid, true);
  assert.equal(good.sanitized.name, 'Ana Kovačević');
  assert.equal(good.sanitized.email, 'ana@example.com');
});

test('sanitizers enforce blueprint field bounds and multilingual fallbacks', () => {
  const ev = sanitizeEventPayload({
    titleDe: 'Auftritt',
    titleHr: '',
    titleEn: '',
    descriptionDe: 'Beschreibung',
    descriptionHr: '',
    descriptionEn: '',
    date: 'bad-date',
    time: '19:00',
    location: '',
    category: 'performance',
    published: true,
  });
  assert.equal(ev.titleHr, 'Auftritt');
  assert.equal(ev.titleEn, 'Auftritt');
  assert.match(ev.date, /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/);
  assert.equal(ev.location, 'Mainz');

  const gal = sanitizeGalleryPayload({
    titleDe: 'A'.repeat(200),
    titleHr: 'B',
    titleEn: 'C',
    captionDe: '',
    captionHr: '',
    captionEn: '',
    category: 'stage',
    region: 'Posavina',
    imageUrl: '',
    year: '2025',
    published: true,
  });
  assert.equal(gal.titleDe.length, 140);
  assert.ok(gal.imageUrl.startsWith('/src/assets/images/'));

  const settings = sanitizeSiteSettingsPayload({
    clubName: 'FA Fra Filip Grabovac',
    city: 'Mainz',
    address: 'Rheinhessenstraße 1',
    email: 'invalid',
    phone: '123',
    instagramUrl: '@fa.fra.filip.grabovac',
    rehearsalScheduleDe: 'Freitags',
    rehearsalScheduleHr: 'Petkom',
    rehearsalScheduleEn: 'Fridays',
  });
  assert.equal(settings.email, 'info@fa-fra-filip-grabovac.de');
  assert.equal(settings.instagramUrl, 'https://www.instagram.com/fa.fra.filip.grabovac/');
});

test('normalizeInstagramLink normalizes handles, rejects non-instagram URLs, and extracts display handle', () => {
  assert.deepEqual(normalizeInstagramLink('@fa.fra.filip.grabovac'), {
    url: 'https://www.instagram.com/fa.fra.filip.grabovac/',
    handle: '@fa.fra.filip.grabovac',
  });
  assert.deepEqual(normalizeInstagramLink('https://instagram.com/kud_grabovac/'), {
    url: 'https://www.instagram.com/kud_grabovac/',
    handle: '@kud_grabovac',
  });
  assert.deepEqual(normalizeInstagramLink('https://www.instagram.com/folklormainz/'), {
    url: 'https://www.instagram.com/folklormainz/',
    handle: '@folklormainz',
  });
  assert.deepEqual(normalizeInstagramLink('javascript:alert(1)'), {
    url: '',
    handle: '',
  });
});

test('isBoardPortalRoute detects #vorstand, #admin, and ?vorstand triggers cleanly', () => {
  assert.equal(isBoardPortalRoute('#vorstand', ''), true);
  assert.equal(isBoardPortalRoute('#admin', ''), true);
  assert.equal(isBoardPortalRoute('', '?vorstand=1'), true);
  assert.equal(isBoardPortalRoute('#contact', ''), false);
});

test('isValidFirebaseUid and mapAuthErrorToMessage validate UIDs and explain anonymous auth errors', () => {
  assert.equal(isValidFirebaseUid('anonUid_123456'), true);
  assert.equal(isValidFirebaseUid('short'), false);
  assert.equal(isValidFirebaseUid('bad/id'), false);

  const errDe = mapAuthErrorToMessage({ code: 'auth/admin-restricted-operation' }, 'de');
  assert.ok(errDe.includes('Firebase Console'));

  const errHr = mapAuthErrorToMessage({ code: 'auth/operation-not-allowed' }, 'hr');
  assert.ok(errHr.includes('Firebase konzoli'));
});

test('formatDateForLanguage formats YYYY-MM-DD cleanly', () => {
  const formatted = formatDateForLanguage('2026-06-21', 'de');
  assert.ok(formatted.includes('2026'));
});
