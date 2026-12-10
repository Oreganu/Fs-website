import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_MEMBER_GROUPS,
  buildDefaultReplyTemplate,
  buildInquiryReplyMailto,
  buildMembersCsvExport,
  buildMembersExportFilename,
  canDeleteAdminMember,
  canDeleteBoardInvite,
  canManageMemberGroup,
  computeBoardStatistics,
  DEFAULT_INVITE_PERMISSIONS,
  EMPTY_PERMISSIONS,
  filterAndSortEvents,
  filterAndSortInquiries,
  filterAndSortNews,
  filterGalleryItems,
  formatDateForLanguage,
  getLocalizedField,
  getManageableMemberGroups,
  isAllowedGalleryImageUrl,
  isBoardPortalRoute,
  isSuperAdminUser,
  isValidFirebaseUid,
  LEGACY_BOARD_PERMISSIONS,
  mapAuthErrorToMessage,
  normalizeBoardPermissions,
  normalizeInstagramLink,
  normalizeMemberGroups,
  resolveInitialTheme,
  sanitizeClubMemberPayload,
  sanitizeEventPayload,
  sanitizeGalleryPayload,
  sanitizeMemberGroupsForActor,
  sanitizeNewsPayload,
  sanitizePermissionsForActor,
  sanitizeSiteSettingsPayload,
  SUPER_ADMIN_EMAIL,
  SUPER_ADMIN_PERMISSIONS,
  validateEmailAuthInput,
  validateInquiryForm,
} from './clubLogic';
import { computeResizedDimensions, isValidUploadImageType } from './imageUpload';
import {
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_NEWS,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaultContent';
import type {
  ClubMember,
  EventItem,
  GalleryItem,
  InquiryItem,
  NewsItem,
} from '../types/club';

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

test('isValidFirebaseUid, resolveInitialTheme, validateEmailAuthInput, and mapAuthErrorToMessage work accurately', () => {
  assert.equal(isValidFirebaseUid('uidMember_123456'), true);
  assert.equal(isValidFirebaseUid('short'), false);
  assert.equal(isValidFirebaseUid('bad/id'), false);

  assert.equal(resolveInitialTheme('dark', false), 'dark');
  assert.equal(resolveInitialTheme('light', true), 'light');
  assert.equal(resolveInitialTheme(null, true), 'dark');
  assert.equal(resolveInitialTheme(undefined, false), 'light');

  assert.ok(validateEmailAuthInput('bad', '123456', 'login', 'de'));
  assert.ok(validateEmailAuthInput('board@example.com', '123', 'register', 'en'));
  assert.equal(validateEmailAuthInput('board@example.com', '', 'reset', 'de'), null);
  assert.equal(validateEmailAuthInput('board@example.com', 'secret12', 'login', 'de'), null);
  assert.equal(validateEmailAuthInput('josip.brdar10+test@gmail.com', 'secret12', 'register', 'de'), null);

  const errHr = mapAuthErrorToMessage({ code: 'auth/operation-not-allowed' }, 'hr');
  assert.ok(errHr.includes('Firebase konzoli'));
});

test('formatDateForLanguage formats YYYY-MM-DD cleanly', () => {
  const formatted = formatDateForLanguage('2026-06-21', 'de');
  assert.ok(formatted.includes('2026'));
});

test('all default seed records satisfy firestore.rules field and ID constraints', () => {
  const slugRegex = /^[a-zA-Z0-9_-]{1,128}$/;
  const dateRegex = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  for (const ev of DEFAULT_EVENTS) {
    assert.match(ev.id, slugRegex);
    const { id: _id, ...rest } = ev;
    const p = sanitizeEventPayload(rest);
    assert.ok(p.titleDe.length >= 1 && p.titleDe.length <= 140);
    assert.ok(p.titleHr.length >= 1 && p.titleHr.length <= 140);
    assert.ok(p.titleEn.length >= 1 && p.titleEn.length <= 140);
    assert.match(p.date, dateRegex);
    assert.ok(['performance', 'festival', 'rehearsal', 'celebration'].includes(p.category));
  }

  for (const post of DEFAULT_NEWS) {
    assert.match(post.id, slugRegex);
    const { id: _id, ...rest } = post;
    const p = sanitizeNewsPayload(rest);
    assert.ok(p.titleDe.length >= 1 && p.titleDe.length <= 160);
    assert.ok(p.titleHr.length >= 1 && p.titleHr.length <= 160);
    assert.ok(p.titleEn.length >= 1 && p.titleEn.length <= 160);
    assert.match(p.date, dateRegex);
    assert.ok(['announcement', 'report', 'heritage'].includes(p.category));
  }

  for (const item of DEFAULT_GALLERY.slice(0, 4)) {
    assert.match(item.id, slugRegex);
    const { id: _id, ...rest } = item;
    const p = sanitizeGalleryPayload(rest);
    assert.ok(p.titleDe.length >= 1 && p.titleDe.length <= 140);
    assert.ok(p.imageUrl.length >= 1 && p.imageUrl.length <= 500);
    assert.ok(['stage', 'costumes', 'rehearsal'].includes(p.category));
  }

  const s = sanitizeSiteSettingsPayload(DEFAULT_SITE_SETTINGS);
  assert.ok(s.clubName.length >= 2 && s.clubName.length <= 100);
  assert.ok(s.city.length >= 2 && s.city.length <= 100);
  assert.ok(s.address.length >= 2 && s.address.length <= 200);
  assert.match(s.email, emailRegex);
  assert.ok(s.instagramUrl.length <= 240);
});

test('RBAC helpers enforce Super Admin identity, permission bounds, and self-deletion protection', () => {
  assert.equal(isSuperAdminUser(SUPER_ADMIN_EMAIL, true), true);
  assert.equal(isSuperAdminUser('Josip.Brdar10@gmail.com ', true), true);
  assert.equal(isSuperAdminUser(SUPER_ADMIN_EMAIL, false), false);
  assert.equal(isSuperAdminUser('other@example.com', true), false);

  // Legacy member records without explicit permissions map get content permissions, never manageAccess/manageMembers
  const legacy = normalizeBoardPermissions(undefined, LEGACY_BOARD_PERMISSIONS);
  assert.equal(legacy.manageEvents, true);
  assert.equal(legacy.manageSettings, true);
  assert.equal(legacy.manageMembers, false);
  assert.equal(legacy.manageAccess, false);

  // Non-super-admin actors cannot grant manageAccess or manageMembers even if requested
  const desired = { ...DEFAULT_INVITE_PERMISSIONS, manageAccess: true, manageMembers: true };
  assert.equal(sanitizePermissionsForActor(desired, false).manageAccess, false);
  assert.equal(sanitizePermissionsForActor(desired, false).manageMembers, false);
  assert.equal(sanitizePermissionsForActor(desired, true).manageAccess, true);
  assert.equal(sanitizePermissionsForActor(desired, true).manageMembers, true);

  // Group scoping for member management
  assert.deepEqual(normalizeMemberGroups(['tambura', 'youth', 'invalid', 'youth']), ['youth', 'tambura']);
  assert.deepEqual(sanitizeMemberGroupsForActor(['children', 'adults'], true, false), []);
  assert.deepEqual(sanitizeMemberGroupsForActor(['children', 'adults'], false, true), []);
  assert.deepEqual(sanitizeMemberGroupsForActor(['adults', 'children'], true, true), ['children', 'adults']);

  const youthOnlyAuth = {
    isSuperAdmin: false,
    permissions: { ...EMPTY_PERMISSIONS, manageMembers: true },
    memberGroups: ['youth', 'tambura'] as ('children' | 'youth' | 'adults' | 'tambura')[],
  };
  assert.equal(canManageMemberGroup(youthOnlyAuth, 'youth'), true);
  assert.equal(canManageMemberGroup(youthOnlyAuth, 'tambura'), true);
  assert.equal(canManageMemberGroup(youthOnlyAuth, 'children'), false);
  assert.deepEqual(getManageableMemberGroups(youthOnlyAuth), ['youth', 'tambura']);
  assert.deepEqual(
    getManageableMemberGroups({ isSuperAdmin: true, permissions: SUPER_ADMIN_PERMISSIONS, memberGroups: [] }),
    ALL_MEMBER_GROUPS,
  );
  assert.equal(
    canManageMemberGroup(
      { isSuperAdmin: false, permissions: EMPTY_PERMISSIONS, memberGroups: ['children'] },
      'children',
    ),
    false,
  );

  // Nobody can delete their own invite or UID admin entry
  assert.equal(canDeleteBoardInvite('board@example.com', 'BOARD@example.com', true), false);
  assert.equal(canDeleteBoardInvite('board@example.com', 'other@example.com', true), true);
  assert.equal(canDeleteBoardInvite('board@example.com', 'other@example.com', false), false);

  assert.equal(canDeleteAdminMember('uid_self_123', 'uid_self_123', true), false);
  assert.equal(canDeleteAdminMember('uid_self_123', 'uid_other_456', true), true);
  assert.equal(canDeleteAdminMember('uid_self_123', 'uid_other_456', false), false);
});

test('filterAndSortInquiries filters by search, status, type, group and sorts cleanly', () => {
  const sampleInquiries: InquiryItem[] = [
    {
      id: 'inq-1',
      type: 'trial',
      name: 'Zvonimir Kovač',
      email: 'zvonimir@example.com',
      phone: '',
      group: 'adults',
      preferredDate: '2027-03-01',
      message: 'Ich möchte mittanzen.',
      language: 'de',
      status: 'resolved',
      createdAt: { seconds: 1000 },
    },
    {
      id: 'inq-2',
      type: 'trial',
      name: 'Ana Babić',
      email: 'ana@example.com',
      phone: '+49 170 1111',
      group: 'children',
      preferredDate: '',
      message: 'Tochter möchte zur Kindergruppe kommen.',
      language: 'hr',
      status: 'new',
      createdAt: { seconds: 3000 },
    },
    {
      id: 'inq-3',
      type: 'contact',
      name: 'Marko Horvat',
      email: 'marko@fest.de',
      phone: '',
      group: 'general',
      preferredDate: '2027-06-20',
      message: 'Einladung zum Stadtfest',
      language: 'de',
      status: 'contacted',
      replyMessage: 'Wir klären den Termin intern.',
      createdAt: { seconds: 2000 },
    },
  ];

  assert.deepEqual(
    filterAndSortInquiries(sampleInquiries, {
      search: '',
      status: 'all',
      type: 'all',
      group: 'all',
      sort: 'newest',
    }).map((i) => i.id),
    ['inq-2', 'inq-3', 'inq-1'],
  );

  assert.deepEqual(
    filterAndSortInquiries(sampleInquiries, {
      search: '',
      status: 'all',
      type: 'all',
      group: 'all',
      sort: 'oldest',
    }).map((i) => i.id),
    ['inq-1', 'inq-3', 'inq-2'],
  );

  assert.deepEqual(
    filterAndSortInquiries(sampleInquiries, {
      search: '',
      status: 'all',
      type: 'all',
      group: 'all',
      sort: 'nameAsc',
    }).map((i) => i.id),
    ['inq-2', 'inq-3', 'inq-1'],
  );

  assert.deepEqual(
    filterAndSortInquiries(sampleInquiries, {
      search: 'stadtfest',
      status: 'contacted',
      type: 'contact',
      group: 'general',
      sort: 'statusPriority',
    }).map((i) => i.id),
    ['inq-3'],
  );
});

test('computeBoardStatistics summarizes members, inquiries, content, and board team', () => {
  const clubMembers: ClubMember[] = [
    {
      id: 'm1',
      name: 'Ivana Petrović',
      group: 'adults',
      status: 'active',
      joinedYear: '2018',
      email: '',
      note: '',
    },
    {
      id: 'm2',
      name: 'Luka Jurić',
      group: 'tambura',
      status: 'active',
      joinedYear: '2021',
      email: '',
      note: '',
    },
    {
      id: 'm3',
      name: 'Petra Novak',
      group: 'children',
      status: 'passive',
      joinedYear: '2024',
      email: '',
      note: '',
    },
  ];

  const inquiries: InquiryItem[] = [
    {
      id: 'i1',
      type: 'trial',
      name: 'Ema',
      email: 'ema@example.com',
      phone: '',
      group: 'youth',
      preferredDate: '',
      message: 'Probetraining',
      language: 'de',
      status: 'new',
    },
    {
      id: 'i2',
      type: 'contact',
      name: 'Ivan',
      email: 'ivan@example.com',
      phone: '',
      group: 'general',
      preferredDate: '',
      message: 'Auftritt',
      language: 'hr',
      status: 'resolved',
      replyMessage: 'Bestätigt.',
    },
  ];

  const stats = computeBoardStatistics({
    clubMembers,
    boardInvites: [
      { id: SUPER_ADMIN_EMAIL, email: SUPER_ADMIN_EMAIL, displayName: 'Super' },
      { id: 'vorstand@example.com', email: 'vorstand@example.com', displayName: 'Vorstand' },
    ],
    adminMembers: [
      {
        id: 'uid_1',
        uid: 'uid_1',
        email: 'uid-member@fa-fra-filip-grabovac.local',
        displayName: 'UID Member',
        role: 'admin',
      },
    ],
    inquiries,
    events: DEFAULT_EVENTS,
    news: DEFAULT_NEWS,
    gallery: DEFAULT_GALLERY,
  });

  assert.equal(stats.totalMembers, 3);
  assert.equal(stats.activeMembers, 2);
  assert.equal(stats.passiveMembers, 1);
  assert.equal(stats.membersByGroup.tambura, 1);
  assert.equal(stats.boardTeamCount, 3); // Super Admin deduplicated + vorstand@ + uid_1
  assert.equal(stats.totalInquiries, 2);
  assert.equal(stats.trialInquiries, 1);
  assert.equal(stats.contactInquiries, 1);
  assert.equal(stats.openInquiries, 1);
  assert.equal(stats.repliedInquiries, 1);
  assert.equal(stats.resolutionRatePct, 50);
  assert.equal(stats.inquiriesByLanguage.hr, 1);
});

test('reply template, mailto builder, and clubMember sanitizer enforce constraints', () => {
  const hrReply = buildDefaultReplyTemplate(
    {
      id: 'x1',
      type: 'trial',
      name: 'Marija',
      email: 'marija@example.com',
      phone: '',
      group: 'youth',
      preferredDate: '',
      message: 'Proba',
      language: 'hr',
      status: 'new',
    },
    DEFAULT_SITE_SETTINGS,
  );
  assert.ok(hrReply.subject.includes('prijava za probu'));
  assert.ok(hrReply.body.includes('Marija'));

  const mailto = buildInquiryReplyMailto({
    recipientEmail: 'marija@example.com',
    subject: hrReply.subject,
    body: hrReply.body,
  });
  assert.ok(mailto?.startsWith('mailto:marija%40example.com?subject='));
  assert.equal(
    buildInquiryReplyMailto({ recipientEmail: 'not-an-email', subject: 'Hi', body: 'Test' }),
    null,
  );

  const member = sanitizeClubMemberPayload({
    memberNumber: '  FFG-204  ',
    name: '  Mia Kovač  ',
    group: 'youth',
    status: 'active',
    joinedYear: '2026',
    phone: '  +49 170 555666  ',
    email: 'mia@example.com',
    note: 'Seit Frühjahr dabei',
  });
  assert.equal(member.memberNumber, 'FFG-204');
  assert.equal(member.name, 'Mia Kovač');
  assert.equal(member.group, 'youth');
  assert.equal(member.phone, '+49 170 555666');
});

test('gallery image upload helpers validate MIME types, resize proportionally, and accept encoded data URLs', () => {
  assert.equal(isValidUploadImageType('image/jpeg'), true);
  assert.equal(isValidUploadImageType('image/webp'), true);
  assert.equal(isValidUploadImageType('image/svg+xml'), false);
  assert.equal(isValidUploadImageType('application/pdf'), false);

  assert.deepEqual(computeResizedDimensions(3840, 2560, 1920), { width: 1920, height: 1280 });
  assert.deepEqual(computeResizedDimensions(2400, 1600, 1200), { width: 1200, height: 800 });
  assert.deepEqual(computeResizedDimensions(1000, 2000, 1200), { width: 600, height: 1200 });
  assert.deepEqual(computeResizedDimensions(800, 600, 1200), { width: 800, height: 600 });

  const longValidDataUrl = `data:image/webp;base64,${'A'.repeat(600_000)}`;
  assert.equal(isAllowedGalleryImageUrl(longValidDataUrl), true);
  assert.equal(isAllowedGalleryImageUrl('https://example.com/photo.jpg'), true);
  assert.equal(isAllowedGalleryImageUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isAllowedGalleryImageUrl('javascript:alert(1)'), false);
  assert.equal(isAllowedGalleryImageUrl('data:text/html;base64,PGgxPkZhaWw8L2gxPg=='), false);

  const sanitizedUploaded = sanitizeGalleryPayload({
    titleDe: 'Auftritt in Zagreb',
    titleHr: 'Nastup u Zagrebu',
    titleEn: 'Stage in Zagreb',
    captionDe: 'Live-Upload',
    captionHr: '',
    captionEn: '',
    category: 'stage',
    region: 'Slavonija',
    imageUrl: longValidDataUrl,
    year: '2026',
    published: true,
  });
  assert.equal(sanitizedUploaded.imageUrl, longValidDataUrl);
});

test('buildMembersCsvExport filters by group, formats BOM/CSV safely, and builds clean filenames', () => {
  const sampleMembers: ClubMember[] = [
    {
      id: 'm1',
      memberNumber: '102',
      name: 'Zoran Šimunović',
      group: 'youth',
      status: 'active',
      joinedYear: '2022',
      phone: '+49 170 1111111',
      email: 'zoran@example.com',
      note: 'Probe "Freitag"; Vertretung',
    },
    {
      id: 'm2',
      memberNumber: '101',
      name: 'Ana Kovačević',
      group: 'youth',
      status: 'passive',
      joinedYear: '2020',
      phone: '+49 170 2222222',
      email: 'ana@example.com',
      note: '',
    },
    {
      id: 'm3',
      memberNumber: '201',
      name: 'Luka Babić',
      group: 'tambura',
      status: 'active',
      joinedYear: '2019',
      phone: '',
      email: '',
      note: 'Bisernica',
    },
  ];

  const groupLabels = {
    children: 'Kindergruppe',
    youth: 'Jugendgruppe',
    adults: 'Erwachsenen-Ensemble',
    tambura: 'Tambura-Orchester',
  };
  const statusLabels = { active: 'Aktiv', passive: 'Passiv' };
  const headers = {
    memberNumber: 'Nr.',
    name: 'Name',
    group: 'Gruppe',
    status: 'Status',
    joinedYear: 'Eintritt',
    phone: 'Telefon',
    email: 'E-Mail',
    note: 'Notiz',
  };

  const youthExport = buildMembersCsvExport({
    members: sampleMembers,
    group: 'youth',
    groupLabels,
    statusLabels,
    headers,
  });

  assert.equal(youthExport.rowCount, 2);
  assert.ok(youthExport.csvContent.startsWith('\uFEFFNr.;Name;Gruppe;Status;Eintritt;Telefon;E-Mail;Notiz'));
  const lines = youthExport.csvContent.split('\r\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[1].startsWith('101;Ana Kovačević;Jugendgruppe;Passiv;2020;'));
  assert.ok(lines[2].includes('"Probe ""Freitag""; Vertretung"'));

  const allExport = buildMembersCsvExport({
    members: sampleMembers,
    group: 'all',
    groupLabels,
    statusLabels,
    headers,
  });
  assert.equal(allExport.rowCount, 3);

  assert.equal(buildMembersExportFilename('youth', '2026-12-10'), 'mitglieder-jugendgruppe-2026-12-10.csv');
  assert.equal(buildMembersExportFilename('tambura', '2026-12-10'), 'mitglieder-tambura-2026-12-10.csv');
  assert.equal(buildMembersExportFilename('all', '2026-12-10'), 'mitglieder-alle-gruppen-2026-12-10.csv');
});

