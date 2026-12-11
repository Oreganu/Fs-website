import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AdminMember,
  BoardAuthState,
  BoardInvite,
  BoardPermissions,
  ClubMember,
  ClubMemberGroup,
  EventItem,
  GalleryItem,
  InquiryItem,
  InquiryStatus,
  NewsItem,
  SiteSettings,
} from '../types/club';
import {
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_NEWS,
  DEFAULT_SITE_SETTINGS,
} from '../data/defaultContent';
import {
  ALL_MEMBER_GROUPS,
  canDeleteAdminMember,
  canDeleteBoardInvite,
  DEFAULT_INVITE_PERMISSIONS,
  EMPTY_PERMISSIONS,
  type InquiryFormInput,
  isSuperAdminUser,
  isValidFirebaseUid,
  LEGACY_BOARD_PERMISSIONS,
  normalizeBoardPermissions,
  normalizeMemberGroups,
  sanitizeClubMemberPayload,
  sanitizeEventPayload,
  sanitizeGalleryPayload,
  sanitizeMemberGroupsForActor,
  sanitizeNewsPayload,
  sanitizePermissionsForActor,
  sanitizeSiteSettingsPayload,
  sanitizeSortOrder,
  SUPER_ADMIN_PERMISSIONS,
} from '../utils/clubLogic';

export async function fetchPublicEvents(): Promise<EventItem[]> {
  const path = 'events';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllEventsAdmin(): Promise<EventItem[]> {
  const path = 'events';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicNews(): Promise<NewsItem[]> {
  const path = 'news';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NewsItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllNewsAdmin(): Promise<NewsItem[]> {
  const path = 'news';
  try {
    const q = query(collection(db, path), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NewsItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublicGallery(): Promise<GalleryItem[]> {
  const path = 'gallery';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllGalleryAdmin(): Promise<GalleryItem[]> {
  const path = 'gallery';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const path = 'siteSettings/main';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) return null;
    return snap.data() as SiteSettings;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function submitPublicInquiry(input: InquiryFormInput): Promise<string> {
  const path = 'inquiries';
  try {
    const ref = await addDoc(collection(db, path), {
      ...input,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchInquiriesAdmin(options?: {
  isSuperAdmin?: boolean;
  allowedGroups?: ClubMemberGroup[];
}): Promise<InquiryItem[]> {
  const path = 'inquiries';
  try {
    if (options?.isSuperAdmin) {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryItem, 'id'>) }));
    }

    const groups = normalizeMemberGroups(options?.allowedGroups ?? []);
    if (groups.length === 0) {
      return [];
    }

    const snaps = await Promise.all(
      groups.map((group) =>
        getDocs(query(collection(db, path), where('group', '==', group), limit(50))),
      ),
    );

    const byId = new Map<string, InquiryItem>();
    for (const snap of snaps) {
      for (const d of snap.docs) {
        byId.set(d.id, { id: d.id, ...(d.data() as Omit<InquiryItem, 'id'>) });
      }
    }
    return Array.from(byId.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
  existingResolvedAt?: unknown,
): Promise<void> {
  const path = `inquiries/${id}`;
  const updates: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (status === 'resolved') {
    if (!existingResolvedAt) {
      updates.resolvedAt = serverTimestamp();
    }
  } else {
    updates.resolvedAt = deleteField();
    updates.retentionWarningSentAt = deleteField();
  }
  try {
    await updateDoc(doc(db, 'inquiries', id), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markInquiryRetentionWarningSent(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      retentionWarningSentAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryAdmin(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function replyToInquiryAdmin(
  id: string,
  payload: { status: InquiryStatus; replySubject: string; replyMessage: string },
  existingResolvedAt?: unknown,
): Promise<void> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('Not authenticated');
  const path = `inquiries/${id}`;
  const cleanSubject = payload.replySubject.trim().slice(0, 200);
  const cleanMessage = payload.replyMessage.trim().slice(0, 2500);
  const actorLabel = (actor.email || actor.displayName || 'Vorstand').trim().slice(0, 160);
  const updates: Record<string, unknown> = {
    status: payload.status,
    replySubject: cleanSubject,
    replyMessage: cleanMessage,
    repliedByEmail: actorLabel,
    repliedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (payload.status === 'resolved') {
    if (!existingResolvedAt) {
      updates.resolvedAt = serverTimestamp();
    }
  } else {
    updates.resolvedAt = deleteField();
    updates.retentionWarningSentAt = deleteField();
  }
  try {
    await updateDoc(doc(db, 'inquiries', id), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchClubMembersAdmin(options?: {
  isSuperAdmin?: boolean;
  allowedGroups?: ClubMemberGroup[];
}): Promise<ClubMember[]> {
  const path = 'clubMembers';
  try {
    if (options?.isSuperAdmin) {
      const q = query(collection(db, path), limit(200));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClubMember, 'id'>) }));
    }

    const groups = normalizeMemberGroups(options?.allowedGroups ?? []);
    if (groups.length === 0) {
      return [];
    }

    const snaps = await Promise.all(
      groups.map((group) =>
        getDocs(query(collection(db, path), where('group', '==', group), limit(200))),
      ),
    );

    const byId = new Map<string, ClubMember>();
    for (const snap of snaps) {
      for (const d of snap.docs) {
        byId.set(d.id, { id: d.id, ...(d.data() as Omit<ClubMember, 'id'>) });
      }
    }
    return Array.from(byId.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveClubMemberAdmin(
  member: Omit<ClubMember, 'id' | 'addedBy' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const sanitized = sanitizeClubMemberPayload(member);

  if (existingId) {
    const path = `clubMembers/${existingId}`;
    try {
      await updateDoc(doc(db, 'clubMembers', existingId), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'clubMembers';
    try {
      await addDoc(collection(db, 'clubMembers'), {
        ...sanitized,
        addedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteClubMemberAdmin(id: string): Promise<void> {
  const path = `clubMembers/${id}`;
  try {
    await deleteDoc(doc(db, 'clubMembers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveEventAdmin(
  event: Omit<EventItem, 'id' | 'authorUid'>,
  existingId?: string,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const sanitized = sanitizeEventPayload(event);

  if (existingId) {
    const path = `events/${existingId}`;
    try {
      await updateDoc(doc(db, 'events', existingId), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'events';
    try {
      await addDoc(collection(db, 'events'), {
        ...sanitized,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteEventAdmin(id: string): Promise<void> {
  const path = `events/${id}`;
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveNewsAdmin(
  post: Omit<NewsItem, 'id' | 'authorUid'>,
  existingId?: string,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const sanitized = sanitizeNewsPayload(post);

  if (existingId) {
    const path = `news/${existingId}`;
    try {
      await updateDoc(doc(db, 'news', existingId), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'news';
    try {
      await addDoc(collection(db, 'news'), {
        ...sanitized,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteNewsAdmin(id: string): Promise<void> {
  const path = `news/${id}`;
  try {
    await deleteDoc(doc(db, 'news', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function reorderNewsAdmin(
  updates: { id: string; sortOrder: number }[],
): Promise<void> {
  if (updates.length === 0) return;
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const path = 'news';
  try {
    const batch = writeBatch(db);
    for (const entry of updates) {
      batch.update(doc(db, 'news', entry.id), {
        sortOrder: sanitizeSortOrder(entry.sortOrder, 1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveGalleryAdmin(
  item: Omit<GalleryItem, 'id' | 'authorUid'>,
  existingId?: string,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const sanitized = sanitizeGalleryPayload(item);

  if (existingId) {
    const path = `gallery/${existingId}`;
    try {
      await updateDoc(doc(db, 'gallery', existingId), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = 'gallery';
    try {
      await addDoc(collection(db, 'gallery'), {
        ...sanitized,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteGalleryAdmin(id: string): Promise<void> {
  const path = `gallery/${id}`;
  try {
    await deleteDoc(doc(db, 'gallery', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function reorderGalleryAdmin(
  updates: { id: string; sortOrder: number }[],
): Promise<void> {
  if (updates.length === 0) return;
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const path = 'gallery';
  try {
    const batch = writeBatch(db);
    for (const entry of updates) {
      batch.update(doc(db, 'gallery', entry.id), {
        sortOrder: sanitizeSortOrder(entry.sortOrder, 1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSiteSettingsAdmin(
  settings: Omit<SiteSettings, 'updatedBy'>,
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const path = 'siteSettings/main';
  const sanitized = sanitizeSiteSettingsPayload(settings);
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      ...sanitized,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getBoardAuthState(
  uid: string,
  email: string | null,
  emailVerified = false,
): Promise<BoardAuthState> {
  if (isSuperAdminUser(email, emailVerified)) {
    return {
      isAdmin: true,
      isSuperAdmin: true,
      permissions: { ...SUPER_ADMIN_PERMISSIONS },
      memberGroups: [...ALL_MEMBER_GROUPS],
    };
  }

  const normalizedEmail = email?.trim().toLowerCase() ?? '';
  let found = false;
  const combined: BoardPermissions = { ...EMPTY_PERMISSIONS };
  const mergedGroups = new Set<ClubMemberGroup>();

  const mergePerms = (p: BoardPermissions, rawGroups: unknown) => {
    combined.manageEvents = combined.manageEvents || p.manageEvents;
    combined.manageNews = combined.manageNews || p.manageNews;
    combined.manageGallery = combined.manageGallery || p.manageGallery;
    combined.manageInquiries = combined.manageInquiries || p.manageInquiries;
    combined.manageMembers = combined.manageMembers || p.manageMembers;
    combined.manageSettings = combined.manageSettings || p.manageSettings;
    combined.manageAccess = combined.manageAccess || p.manageAccess;
    if (p.manageMembers || p.manageInquiries) {
      for (const g of normalizeMemberGroups(rawGroups)) {
        mergedGroups.add(g);
      }
    }
  };

  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    if (adminSnap.exists()) {
      found = true;
      const data = adminSnap.data();
      mergePerms(
        normalizeBoardPermissions(data?.permissions, LEGACY_BOARD_PERMISSIONS),
        data?.memberGroups,
      );
    }
  } catch {
    // ignore missing/denied admins lookup
  }

  if (emailVerified && normalizedEmail) {
    try {
      const inviteSnap = await getDoc(doc(db, 'boardInvites', normalizedEmail));
      if (inviteSnap.exists()) {
        found = true;
        const data = inviteSnap.data();
        mergePerms(
          normalizeBoardPermissions(data?.permissions, LEGACY_BOARD_PERMISSIONS),
          data?.memberGroups,
        );
      }
    } catch {
      // ignore missing/denied invite lookup
    }
  }

  return {
    isAdmin: found,
    isSuperAdmin: false,
    permissions: found ? combined : { ...EMPTY_PERMISSIONS },
    memberGroups:
      found && (combined.manageMembers || combined.manageInquiries)
        ? ALL_MEMBER_GROUPS.filter((g) => mergedGroups.has(g))
        : [],
  };
}

export async function fetchBoardInvites(): Promise<BoardInvite[]> {
  const path = 'boardInvites';
  try {
    const q = query(collection(db, path), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Omit<BoardInvite, 'id'>;
      return {
        id: d.id,
        ...data,
        permissions: normalizeBoardPermissions(data.permissions, LEGACY_BOARD_PERMISSIONS),
        memberGroups: normalizeMemberGroups(data.memberGroups),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addBoardInvite(
  email: string,
  displayName: string,
  permissions: BoardPermissions = DEFAULT_INVITE_PERMISSIONS,
  memberGroups: ClubMemberGroup[] = [],
): Promise<void> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('Not authenticated');
  const cleanEmail = email.trim().toLowerCase().slice(0, 160);
  const path = `boardInvites/${cleanEmail}`;
  const isSuper = isSuperAdminUser(actor.email, actor.emailVerified);
  const sanitizedPerms = sanitizePermissionsForActor(permissions, isSuper);
  const sanitizedGroups = sanitizeMemberGroupsForActor(
    memberGroups,
    sanitizedPerms.manageMembers || sanitizedPerms.manageInquiries,
    isSuper,
  );
  try {
    const docRef = doc(db, 'boardInvites', cleanEmail);
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      return;
    }
    await setDoc(docRef, {
      email: cleanEmail,
      displayName: displayName.trim().slice(0, 120) || cleanEmail,
      permissions: sanitizedPerms,
      memberGroups: sanitizedGroups,
      addedBy: actor.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateBoardInvitePermissions(
  emailId: string,
  permissions: BoardPermissions,
  memberGroups: ClubMemberGroup[] = [],
): Promise<void> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('Not authenticated');
  const path = `boardInvites/${emailId}`;
  const isSuper = isSuperAdminUser(actor.email, actor.emailVerified);
  const normalized = sanitizePermissionsForActor(permissions, isSuper);
  const sanitizedGroups = sanitizeMemberGroupsForActor(
    memberGroups,
    normalized.manageMembers || normalized.manageInquiries,
    isSuper,
  );
  try {
    await updateDoc(doc(db, 'boardInvites', emailId), {
      permissions: normalized,
      memberGroups: sanitizedGroups,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBoardInvite(emailId: string): Promise<void> {
  const actor = auth.currentUser;
  if (!canDeleteBoardInvite(actor?.email, emailId, true)) {
    throw new Error('Cannot delete own authorization');
  }
  const path = `boardInvites/${emailId}`;
  try {
    await deleteDoc(doc(db, 'boardInvites', emailId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAdminMembers(): Promise<AdminMember[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Omit<AdminMember, 'id'>;
      return {
        id: d.id,
        ...data,
        permissions: normalizeBoardPermissions(data.permissions, LEGACY_BOARD_PERMISSIONS),
        memberGroups: normalizeMemberGroups(data.memberGroups),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminMemberByUid(
  targetUid: string,
  displayName: string,
  permissions: BoardPermissions = DEFAULT_INVITE_PERMISSIONS,
  memberGroups: ClubMemberGroup[] = [],
): Promise<void> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('Not authenticated');
  const cleanUid = targetUid.trim();
  if (!isValidFirebaseUid(cleanUid)) {
    throw new Error('Invalid UID format');
  }
  const isSuper = isSuperAdminUser(actor.email, actor.emailVerified);
  const sanitizedPerms = sanitizePermissionsForActor(permissions, isSuper);
  const sanitizedGroups = sanitizeMemberGroupsForActor(
    memberGroups,
    sanitizedPerms.manageMembers || sanitizedPerms.manageInquiries,
    isSuper,
  );
  const path = `admins/${cleanUid}`;
  try {
    const docRef = doc(db, 'admins', cleanUid);
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      return;
    }
    await setDoc(docRef, {
      uid: cleanUid,
      email: 'uid-member@fa-fra-filip-grabovac.local',
      displayName: displayName.trim().slice(0, 120) || cleanUid,
      role: 'admin',
      permissions: sanitizedPerms,
      memberGroups: sanitizedGroups,
      addedBy: actor.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateAdminMemberPermissions(
  targetUid: string,
  permissions: BoardPermissions,
  memberGroups: ClubMemberGroup[] = [],
): Promise<void> {
  const actor = auth.currentUser;
  if (!actor) throw new Error('Not authenticated');
  const path = `admins/${targetUid}`;
  const isSuper = isSuperAdminUser(actor.email, actor.emailVerified);
  const normalized = sanitizePermissionsForActor(permissions, isSuper);
  const sanitizedGroups = sanitizeMemberGroupsForActor(
    memberGroups,
    normalized.manageMembers || normalized.manageInquiries,
    isSuper,
  );
  try {
    await updateDoc(doc(db, 'admins', targetUid), {
      permissions: normalized,
      memberGroups: sanitizedGroups,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminMember(targetUid: string): Promise<void> {
  const actor = auth.currentUser;
  if (!canDeleteAdminMember(actor?.uid, targetUid, true)) {
    throw new Error('Cannot delete own authorization');
  }
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialClubData(): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const path = 'seed-batch';
  try {
    const seedGallery = DEFAULT_GALLERY.slice(0, 4);

    const [eventSnaps, newsSnaps, gallerySnaps, settingsSnap] = await Promise.all([
      Promise.all(DEFAULT_EVENTS.map((ev) => getDoc(doc(db, 'events', ev.id)))),
      Promise.all(DEFAULT_NEWS.map((post) => getDoc(doc(db, 'news', post.id)))),
      Promise.all(seedGallery.map((item) => getDoc(doc(db, 'gallery', item.id)))),
      getDoc(doc(db, 'siteSettings', 'main')),
    ]);

    const batch = writeBatch(db);
    let createCount = 0;

    DEFAULT_EVENTS.forEach((ev, index) => {
      if (!eventSnaps[index]?.exists()) {
        const { id, ...rest } = ev;
        const sanitized = sanitizeEventPayload(rest);
        batch.set(doc(db, 'events', id), {
          ...sanitized,
          authorUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createCount += 1;
      }
    });

    DEFAULT_NEWS.forEach((post, index) => {
      if (!newsSnaps[index]?.exists()) {
        const { id, ...rest } = post;
        const sanitized = sanitizeNewsPayload(rest);
        batch.set(doc(db, 'news', id), {
          ...sanitized,
          authorUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createCount += 1;
      }
    });

    seedGallery.forEach((item, index) => {
      if (!gallerySnaps[index]?.exists()) {
        const { id, ...rest } = item;
        const sanitized = sanitizeGalleryPayload(rest);
        batch.set(doc(db, 'gallery', id), {
          ...sanitized,
          authorUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        createCount += 1;
      }
    });

    if (!settingsSnap.exists()) {
      const sanitizedSettings = sanitizeSiteSettingsPayload(DEFAULT_SITE_SETTINGS);
      batch.set(doc(db, 'siteSettings', 'main'), {
        ...sanitizedSettings,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
      createCount += 1;
    }

    if (createCount > 0) {
      await batch.commit();
    }

    return createCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
