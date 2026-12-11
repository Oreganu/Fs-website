import { auth } from '../firebase';
import type { InquiryGroup, InquiryType } from '../types/club';

export interface MailServiceStatus {
  configured: boolean;
  lastSyncedAt: string | null;
  recipientCounts?: Record<InquiryGroup, number>;
}

async function getBearerHeader(): Promise<Record<string, string> | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    const token = await user.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  } catch {
    return null;
  }
}

export async function fetchMailServiceStatus(): Promise<MailServiceStatus | null> {
  const headers = await getBearerHeader();
  if (!headers) return null;
  try {
    const res = await fetch('/api/mail/status', { headers });
    if (!res.ok) return null;
    return (await res.json()) as MailServiceStatus;
  } catch {
    return null;
  }
}

export async function syncMailRecipientDirectory(payload: {
  recipientsByGroup: Record<InquiryGroup, string[]>;
  accessManagerEmails: string[];
}): Promise<{ ok: boolean; configured: boolean } | null> {
  const headers = await getBearerHeader();
  if (!headers) return null;
  try {
    const res = await fetch('/api/mail/recipients-sync', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return (await res.json()) as { ok: boolean; configured: boolean };
  } catch {
    return null;
  }
}

export async function notifyNewInquiryEmail(payload: {
  inquiryId: string;
  type: InquiryType;
  group: InquiryGroup;
  name: string;
  email: string;
  phone: string;
  preferredDate: string;
  message: string;
  clubName: string;
}): Promise<{ ok: boolean; configured: boolean; sent: boolean } | null> {
  try {
    const res = await fetch('/api/notify/new-inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return (await res.json()) as { ok: boolean; configured: boolean; sent: boolean };
  } catch {
    return null;
  }
}

export async function sendRetentionWarningEmail(payload: {
  inquiryId: string;
  group: InquiryGroup;
  name: string;
  email: string;
  resolvedDate: string;
  scheduledDeleteDate: string;
  clubName: string;
}): Promise<{ ok: boolean; configured: boolean; sent: boolean; recipientCount?: number } | null> {
  const headers = await getBearerHeader();
  if (!headers) return null;
  try {
    const res = await fetch('/api/inquiries/retention-warning', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return (await res.json()) as {
      ok: boolean;
      configured: boolean;
      sent: boolean;
      recipientCount?: number;
    };
  } catch {
    return null;
  }
}
