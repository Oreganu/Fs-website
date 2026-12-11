import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_INQUIRY_GROUPS,
  ALL_MEMBER_GROUPS,
  buildDefaultReplyTemplate,
  buildGroupRecipientDirectory,
  buildInquiryReplyMailto,
  buildMembersCsvExport,
  buildMembersExportFilename,
  canDeleteAdminMember,
  canDeleteBoardInvite,
  canManageMemberGroup,
  canViewInquiryGroup,
  computeBoardStatistics,
  countInquiriesByOpenStatus,
  countOpenInquiries,
  DAY_IN_MS,
  DEFAULT_INVITE_PERMISSIONS,
  EMPTY_PERMISSIONS,
  evaluateInquiryRetention,
  filterAndSortEvents,
  filterAndSortInquiries,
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
  INQUIRY_RETENTION_DAYS,
  isAllowedGalleryImageUrl,
  isBoardPortalRoute,
  isSuperAdminUser,
  isValidFirebaseUid,
  LEGACY_BOARD_PERMISSIONS,
  mapAuthErrorToMessage,
  normalizeBoardPermissions,
  normalizeInstagramLink,
  normalizeMemberGroups,
  reorderItemsByDirection,
  resolveInitialTheme,
  sanitizeClubMemberPayload,
  sanitizeEventPayload,
  sanitizeGalleryPayload,
  sanitizeMemberGroupsForActor,
  sanitizeNewsPayload,
  sanitizePermissionsForActor,
  sanitizeSiteSettingsPayload,
  sanitizeSortOrder,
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
  // Resolved inquiry ('i2') is excluded from statistics
  assert.equal(countOpenInquiries(inquiries), 1);
  assert.equal(stats.totalInquiries, 1);
  assert.equal(stats.trialInquiries, 1);
  assert.equal(stats.contactInquiries, 0);
  assert.equal(stats.openInquiries, 1);
  assert.equal(stats.repliedInquiries, 0);
  assert.equal(stats.inquiriesByStatus.resolved, 0);
  assert.equal(stats.inquiriesByGroup.general, 0);
  assert.equal(stats.inquiriesByLanguage.hr, 0);
  assert.equal(stats.inquiriesByLanguage.de, 1);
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

  // Disallowed group or scoped 'all' export enforces allowedGroups
  const deniedTamburaExport = buildMembersCsvExport({
    members: sampleMembers,
    group: 'tambura',
    allowedGroups: ['youth'],
    groupLabels,
    statusLabels,
    headers,
  });
  assert.equal(deniedTamburaExport.rowCount, 0);

  const scopedAllExport = buildMembersCsvExport({
    members: sampleMembers,
    group: 'all',
    allowedGroups: ['youth'],
    groupLabels,
    statusLabels,
    headers,
  });
  assert.equal(scopedAllExport.rowCount, 2);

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

test('news and gallery sortOrder sorting, sanitization, and directional reordering work accurately', () => {
  const customNews: NewsItem[] = [
    {
      id: 'n-older-pinned',
      titleDe: 'Angepinnte ältere Nachricht',
      titleHr: 'Prikvačena vijest',
      titleEn: 'Pinned older news',
      summaryDe: '',
      summaryHr: '',
      summaryEn: '',
      date: '2026-01-10',
      category: 'heritage',
      published: true,
      sortOrder: 1,
    },
    {
      id: 'n-newer-second',
      titleDe: 'Neuere Nachricht',
      titleHr: 'Novija vijest',
      titleEn: 'Newer news',
      summaryDe: '',
      summaryHr: '',
      summaryEn: '',
      date: '2026-11-30',
      category: 'announcement',
      published: true,
      sortOrder: 2,
    },
    {
      id: 'n-legacy-no-order',
      titleDe: 'Ohne Sortierung',
      titleHr: 'Bez poretka',
      titleEn: 'No sort order',
      summaryDe: '',
      summaryHr: '',
      summaryEn: '',
      date: '2026-12-05',
      category: 'report',
      published: true,
    },
  ];

  assert.deepEqual(
    filterAndSortNews(customNews).map((n) => n.id),
    ['n-older-pinned', 'n-newer-second', 'n-legacy-no-order'],
  );

  const customGallery: GalleryItem[] = [
    {
      id: 'g3',
      titleDe: 'Drei',
      titleHr: 'Tri',
      titleEn: 'Three',
      captionDe: '',
      captionHr: '',
      captionEn: '',
      category: 'stage',
      region: 'Slavonija',
      imageUrl: '/3.jpg',
      year: '2024',
      published: true,
      sortOrder: 3,
    },
    {
      id: 'g1',
      titleDe: 'Eins',
      titleHr: 'Jedan',
      titleEn: 'One',
      captionDe: '',
      captionHr: '',
      captionEn: '',
      category: 'costumes',
      region: 'Posavina',
      imageUrl: '/1.jpg',
      year: '2025',
      published: true,
      sortOrder: 1,
    },
    {
      id: 'g2',
      titleDe: 'Zwei',
      titleHr: 'Dva',
      titleEn: 'Two',
      captionDe: '',
      captionHr: '',
      captionEn: '',
      category: 'stage',
      region: 'Dalmacija',
      imageUrl: '/2.jpg',
      year: '2026',
      published: true,
      sortOrder: 2,
    },
  ];

  assert.deepEqual(
    filterGalleryItems(customGallery, 'all').map((g) => g.id),
    ['g1', 'g2', 'g3'],
  );
  assert.deepEqual(
    filterGalleryItems(customGallery, 'stage').map((g) => g.id),
    ['g2', 'g3'],
  );

  // Move g3 up once -> swaps with g2
  const sortedGal = filterGalleryItems(customGallery, 'all');
  const moveUpRes = reorderItemsByDirection(sortedGal, 'g3', 'up');
  assert.deepEqual(
    moveUpRes.reordered.map((g) => `${g.id}:${g.sortOrder}`),
    ['g1:1', 'g3:2', 'g2:3'],
  );
  assert.deepEqual(moveUpRes.updates, [
    { id: 'g3', sortOrder: 2 },
    { id: 'g2', sortOrder: 3 },
  ]);

  // Boundary check: moving first item up returns empty updates
  assert.deepEqual(reorderItemsByDirection(moveUpRes.reordered, 'g1', 'up').updates, []);
  // Legacy items without sortOrder get sequential 1..N values on reorder
  const legacyRes = reorderItemsByDirection(
    [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    'c',
    'up',
  );
  assert.deepEqual(legacyRes.updates, [
    { id: 'a', sortOrder: 1 },
    { id: 'c', sortOrder: 2 },
    { id: 'b', sortOrder: 3 },
  ]);

  assert.equal(getNextSortOrder([]), 1);
  assert.equal(getNextSortOrder(customGallery), 4);
  assert.equal(sanitizeSortOrder(-5, 1), 0);
  assert.equal(sanitizeSortOrder(2.9, 1), 2);
  assert.equal(sanitizeSortOrder(999999, 1), 100000);
  assert.equal(sanitizeSortOrder(Number.NaN, 4), 4);
});

test('group-scoped inquiry visibility and statistics enforce assigned groups', () => {
  const superAuth = {
    isSuperAdmin: true,
    permissions: SUPER_ADMIN_PERMISSIONS,
    memberGroups: [],
  };
  const youthTrainerAuth = {
    isSuperAdmin: false,
    permissions: {
      ...EMPTY_PERMISSIONS,
      manageMembers: true,
      manageInquiries: true,
    },
    memberGroups: ['youth'] as ('children' | 'youth' | 'adults' | 'tambura')[],
  };
  const inquiryOnlyChildrenAuth = {
    isSuperAdmin: false,
    permissions: {
      ...EMPTY_PERMISSIONS,
      manageInquiries: true,
    },
    memberGroups: ['children'] as ('children' | 'youth' | 'adults' | 'tambura')[],
  };
  const noGroupAuth = {
    isSuperAdmin: false,
    permissions: {
      ...EMPTY_PERMISSIONS,
      manageMembers: true,
      manageInquiries: true,
    },
    memberGroups: [],
  };

  assert.deepEqual(getAllowedInquiryGroups(superAuth), ALL_INQUIRY_GROUPS);
  assert.deepEqual(getAllowedInquiryGroups(youthTrainerAuth), ['youth']);
  assert.deepEqual(getAllowedInquiryGroups(inquiryOnlyChildrenAuth), ['children']);
  assert.deepEqual(getAllowedInquiryGroups(noGroupAuth), []);

  assert.equal(canViewInquiryGroup(superAuth, 'general'), true);
  assert.equal(canViewInquiryGroup(youthTrainerAuth, 'youth'), true);
  assert.equal(canViewInquiryGroup(youthTrainerAuth, 'adults'), false);
  assert.equal(canViewInquiryGroup(youthTrainerAuth, 'general'), false);

  assert.deepEqual(getVisibleStatisticGroups(superAuth), ALL_INQUIRY_GROUPS);
  assert.deepEqual(getVisibleStatisticGroups(youthTrainerAuth), ['youth']);
  assert.deepEqual(getVisibleStatisticGroups(inquiryOnlyChildrenAuth), ['children']);
  assert.deepEqual(getVisibleStatisticGroups(noGroupAuth), []);

  const allMembers: ClubMember[] = [
    { id: 'm1', name: 'Kid 1', group: 'children', status: 'active', joinedYear: '2025', email: '', note: '' },
    { id: 'm2', name: 'Youth 1', group: 'youth', status: 'active', joinedYear: '2024', email: '', note: '' },
    { id: 'm3', name: 'Youth 2', group: 'youth', status: 'passive', joinedYear: '2022', email: '', note: '' },
    { id: 'm4', name: 'Adult 1', group: 'adults', status: 'active', joinedYear: '2018', email: '', note: '' },
  ];

  const allInquiries: InquiryItem[] = [
    {
      id: 'i-child',
      type: 'trial',
      name: 'Child Req',
      email: 'c@example.com',
      phone: '',
      group: 'children',
      preferredDate: '',
      message: 'Kindergruppe',
      language: 'de',
      status: 'new',
    },
    {
      id: 'i-youth-1',
      type: 'trial',
      name: 'Youth Req 1',
      email: 'y1@example.com',
      phone: '',
      group: 'youth',
      preferredDate: '',
      message: 'Jugendgruppe',
      language: 'hr',
      status: 'new',
    },
    {
      id: 'i-youth-2',
      type: 'contact',
      name: 'Youth Req 2',
      email: 'y2@example.com',
      phone: '',
      group: 'youth',
      preferredDate: '',
      message: 'Frage',
      language: 'de',
      status: 'resolved',
      replyMessage: 'Beantwortet',
    },
    {
      id: 'i-general',
      type: 'contact',
      name: 'General Req',
      email: 'g@example.com',
      phone: '',
      group: 'general',
      preferredDate: '',
      message: 'Auftritt',
      language: 'en',
      status: 'new',
    },
  ];

  assert.deepEqual(
    filterInquiriesByAuth(allInquiries, youthTrainerAuth).map((i) => i.id),
    ['i-youth-1', 'i-youth-2'],
  );
  assert.deepEqual(
    filterClubMembersByManageableGroups(allMembers, youthTrainerAuth).map((m) => m.id),
    ['m2', 'm3'],
  );
  assert.equal(filterClubMembersByManageableGroups(allMembers, inquiryOnlyChildrenAuth).length, 0);

  const youthStats = computeBoardStatistics({
    clubMembers: allMembers,
    boardInvites: [],
    adminMembers: [],
    inquiries: allInquiries,
    events: DEFAULT_EVENTS,
    news: DEFAULT_NEWS,
    gallery: DEFAULT_GALLERY,
    authScope: youthTrainerAuth,
  });

  assert.equal(youthStats.totalMembers, 2);
  assert.equal(youthStats.activeMembers, 1);
  assert.equal(youthStats.passiveMembers, 1);
  assert.equal(youthStats.membersByGroup.youth, 2);
  assert.equal(youthStats.membersByGroup.children, 0);
  assert.equal(youthStats.membersByGroup.adults, 0);
  // Only unresolved youth inquiry ('i-youth-1') counts in statistics and badge count
  assert.equal(countOpenInquiries(filterInquiriesByAuth(allInquiries, youthTrainerAuth)), 1);
  assert.equal(youthStats.totalInquiries, 1);
  assert.equal(youthStats.trialInquiries, 1);
  assert.equal(youthStats.contactInquiries, 0);
  assert.equal(youthStats.openInquiries, 1);
  assert.equal(youthStats.repliedInquiries, 0);
  assert.equal(youthStats.inquiriesByStatus.resolved, 0);
  assert.equal(youthStats.inquiriesByGroup.youth, 1);
  assert.equal(youthStats.inquiriesByGroup.children, 0);
  assert.equal(youthStats.inquiriesByGroup.general, 0);
  assert.equal(youthStats.inquiriesByLanguage.hr, 1);
  assert.equal(youthStats.inquiriesByLanguage.de, 0);
  assert.equal(youthStats.inquiriesByLanguage.en, 0);

  const noGroupStats = computeBoardStatistics({
    clubMembers: allMembers,
    boardInvites: [],
    adminMembers: [],
    inquiries: allInquiries,
    events: DEFAULT_EVENTS,
    news: DEFAULT_NEWS,
    gallery: DEFAULT_GALLERY,
    authScope: noGroupAuth,
  });
  assert.equal(noGroupStats.totalMembers, 0);
  assert.equal(noGroupStats.totalInquiries, 0);
});

test('countInquiriesByOpenStatus counts new and contacted inquiries separately', () => {
  const sample: InquiryItem[] = [
    { id: '1', type: 'trial', name: 'A', email: 'a@example.com', phone: '', group: 'youth', preferredDate: '', message: 'Hi', language: 'de', status: 'new' },
    { id: '2', type: 'trial', name: 'B', email: 'b@example.com', phone: '', group: 'youth', preferredDate: '', message: 'Hi', language: 'de', status: 'new' },
    { id: '3', type: 'contact', name: 'C', email: 'c@example.com', phone: '', group: 'adults', preferredDate: '', message: 'Hi', language: 'de', status: 'contacted' },
    { id: '4', type: 'contact', name: 'D', email: 'd@example.com', phone: '', group: 'adults', preferredDate: '', message: 'Hi', language: 'de', status: 'resolved' },
  ];
  assert.deepEqual(countInquiriesByOpenStatus(sample), { newCount: 2, contactedCount: 1 });
  assert.deepEqual(countInquiriesByOpenStatus([sample[3]]), { newCount: 0, contactedCount: 0 });
});

test('evaluateInquiryRetention requires warning mail before 6-month deletion', () => {
  const now = Date.UTC(2026, 11, 11);
  const resolved170DaysAgo = now - 170 * DAY_IN_MS;
  const resolved200DaysAgo = now - 200 * DAY_IN_MS;
  const resolved100DaysAgo = now - 100 * DAY_IN_MS;
  const warned2DaysAgo = now - 2 * DAY_IN_MS;
  const warned10DaysAgo = now - 10 * DAY_IN_MS;

  const inquiries: InquiryItem[] = [
    // Recent resolved (< 166 days): untouched
    {
      id: 'recent-resolved',
      type: 'trial',
      name: 'Recent',
      email: 'r@example.com',
      phone: '',
      group: 'children',
      preferredDate: '',
      message: 'Msg',
      language: 'de',
      status: 'resolved',
      resolvedAt: resolved100DaysAgo,
    },
    // 170 days resolved, never warned -> needs warning mail first
    {
      id: 'needs-warn-170',
      type: 'trial',
      name: 'Warn170',
      email: 'w1@example.com',
      phone: '',
      group: 'youth',
      preferredDate: '',
      message: 'Msg',
      language: 'de',
      status: 'resolved',
      resolvedAt: resolved170DaysAgo,
    },
    // 200 days resolved, NEVER warned -> MUST NOT delete before warning email is sent!
    {
      id: 'overdue-unwarned',
      type: 'trial',
      name: 'OverdueUnwarned',
      email: 'w2@example.com',
      phone: '',
      group: 'adults',
      preferredDate: '',
      message: 'Msg',
      language: 'de',
      status: 'resolved',
      resolvedAt: resolved200DaysAgo,
    },
    // 200 days resolved, warned 2 days ago -> grace period active, do not delete yet
    {
      id: 'warned-in-grace',
      type: 'trial',
      name: 'InGrace',
      email: 'g@example.com',
      phone: '',
      group: 'tambura',
      preferredDate: '',
      message: 'Msg',
      language: 'de',
      status: 'resolved',
      resolvedAt: resolved200DaysAgo,
      retentionWarningSentAt: warned2DaysAgo,
    },
    // 200 days resolved (>= 180 days) AND warned 10 days ago (>= 7 days grace) -> ready to delete
    {
      id: 'ready-to-delete',
      type: 'contact',
      name: 'Expired',
      email: 'e@example.com',
      phone: '',
      group: 'general',
      preferredDate: '',
      message: 'Msg',
      language: 'de',
      status: 'resolved',
      resolvedAt: resolved200DaysAgo,
      retentionWarningSentAt: warned10DaysAgo,
    },
    // Open inquiry -> ignored
    {
      id: 'open-old',
      type: 'trial',
      name: 'OpenOld',
      email: 'o@example.com',
      phone: '',
      group: 'youth',
      preferredDate: '',
      message: 'Msg',
      language: 'de',
      status: 'new',
      createdAt: resolved200DaysAgo,
    },
  ];

  const result = evaluateInquiryRetention(inquiries, now);
  assert.deepEqual(
    result.needsWarning.map((c) => c.inquiry.id),
    ['needs-warn-170', 'overdue-unwarned'],
  );
  assert.deepEqual(
    result.awaitingDeletion.map((c) => c.inquiry.id),
    ['warned-in-grace'],
  );
  assert.deepEqual(
    result.readyToDelete.map((c) => c.inquiry.id),
    ['ready-to-delete'],
  );
  assert.equal(INQUIRY_RETENTION_DAYS, 180);
});

test('buildGroupRecipientDirectory resolves recipients per group and excludes .local placeholders', () => {
  const dir = buildGroupRecipientDirectory({
    boardInvites: [
      {
        id: 'youth@example.com',
        email: 'Youth@Example.com',
        displayName: 'Youth Admin',
        permissions: { ...EMPTY_PERMISSIONS, manageInquiries: true },
        memberGroups: ['youth'],
      },
      {
        id: 'events-only@example.com',
        email: 'events-only@example.com',
        displayName: 'Events Only',
        permissions: { ...EMPTY_PERMISSIONS, manageEvents: true },
        memberGroups: ['youth', 'adults'],
      },
      {
        id: 'tambura@example.com',
        email: 'tambura@example.com',
        displayName: 'Tambura Lead',
        permissions: { ...EMPTY_PERMISSIONS, manageInquiries: true, manageAccess: true },
        memberGroups: ['tambura', 'adults'],
      },
    ],
    adminMembers: [
      {
        id: 'uid_1',
        uid: 'uid_1',
        email: 'uid-member@fa-fra-filip-grabovac.local',
        displayName: 'UID Placeholder',
        role: 'admin',
        permissions: { ...EMPTY_PERMISSIONS, manageInquiries: true },
        memberGroups: ['children'],
      },
    ],
  });

  assert.deepEqual(dir.recipientsByGroup.youth, [SUPER_ADMIN_EMAIL, 'youth@example.com']);
  assert.deepEqual(dir.recipientsByGroup.adults, [SUPER_ADMIN_EMAIL, 'tambura@example.com']);
  assert.deepEqual(dir.recipientsByGroup.tambura, [SUPER_ADMIN_EMAIL, 'tambura@example.com']);
  assert.deepEqual(dir.recipientsByGroup.children, [SUPER_ADMIN_EMAIL]);
  assert.deepEqual(dir.recipientsByGroup.general, [SUPER_ADMIN_EMAIL]);
  assert.deepEqual(dir.accessManagerEmails, [SUPER_ADMIN_EMAIL, 'tambura@example.com']);
});




