import {
  addDoc,
  collection,
  deleteDoc,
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
  BoardInvite,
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
  type InquiryFormInput,
  isValidFirebaseUid,
  sanitizeEventPayload,
  sanitizeGalleryPayload,
  sanitizeNewsPayload,
  sanitizeSiteSettingsPayload,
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

export async function fetchInquiriesAdmin(): Promise<InquiryItem[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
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

export async function checkIsBoardAdmin(uid: string, email: string | null): Promise<boolean> {
  const normalizedEmail = email?.toLowerCase() ?? '';
  if (normalizedEmail === 'josip.brdar10@gmail.com') {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    if (adminSnap.exists()) return true;
    if (normalizedEmail) {
      const inviteSnap = await getDoc(doc(db, 'boardInvites', normalizedEmail));
      if (inviteSnap.exists()) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function fetchBoardInvites(): Promise<BoardInvite[]> {
  const path = 'boardInvites';
  try {
    const q = query(collection(db, path), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BoardInvite, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addBoardInvite(email: string, displayName: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const cleanEmail = email.trim().toLowerCase().slice(0, 160);
  const path = `boardInvites/${cleanEmail}`;
  try {
    await setDoc(doc(db, 'boardInvites', cleanEmail), {
      email: cleanEmail,
      displayName: displayName.trim().slice(0, 120) || cleanEmail,
      addedBy: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBoardInvite(emailId: string): Promise<void> {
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
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminMember, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminMemberByUid(targetUid: string, displayName: string): Promise<void> {
  const actorUid = auth.currentUser?.uid;
  if (!actorUid) throw new Error('Not authenticated');
  const cleanUid = targetUid.trim();
  if (!isValidFirebaseUid(cleanUid)) {
    throw new Error('Invalid UID format');
  }
  const path = `admins/${cleanUid}`;
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: 'guest@anonymous.local',
      displayName: displayName.trim().slice(0, 120) || cleanUid,
      role: 'admin',
      addedBy: actorUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdminMember(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialClubData(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not authenticated');
  const path = 'seed-batch';
  try {
    const batch = writeBatch(db);

    for (const ev of DEFAULT_EVENTS) {
      const { id, ...rest } = ev;
      batch.set(doc(db, 'events', id), {
        ...rest,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const post of DEFAULT_NEWS) {
      const { id, ...rest } = post;
      batch.set(doc(db, 'news', id), {
        ...rest,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of DEFAULT_GALLERY.slice(0, 4)) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'gallery', id), {
        ...rest,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'siteSettings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
