import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';

type InquiryGroup = 'children' | 'youth' | 'adults' | 'tambura' | 'general';

interface RecipientDirectoryFile {
  recipientsByGroup: Record<InquiryGroup, string[]>;
  accessManagerEmails: string[];
  lastSyncedAt: string | null;
}

const PORT = Number(process.env.PORT || 3000);
const SUPER_ADMIN_EMAIL = 'josip.brdar10@gmail.com';
const VALID_GROUPS: InquiryGroup[] = ['children', 'youth', 'adults', 'tambura', 'general'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

const DATA_DIR = path.resolve(process.cwd(), '.data');
const RECIPIENTS_FILE = path.resolve(DATA_DIR, 'mail-recipients.json');

const GROUP_LABELS_DE: Record<InquiryGroup, string> = {
  children: 'Kindergruppe (ab 3 Jahren)',
  youth: 'Jugendgruppe (11–16 Jahre)',
  adults: 'Erwachsenen-Ensemble (ab 16 Jahren)',
  tambura: 'Tambura-Orchester & Musik',
  general: 'Allgemeine Anfrage / Auftrittsbuchung',
};

function readFirebaseProjectId(): string {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    return typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
  } catch {
    return '';
  }
}

const firebaseProjectId = readFirebaseProjectId();
const adminApp =
  firebaseProjectId && firebaseProjectId !== 'remixed-project-id'
    ? getApps().length > 0
      ? getApp()
      : initializeApp({ projectId: firebaseProjectId })
    : null;

function defaultDirectory(): RecipientDirectoryFile {
  return {
    recipientsByGroup: {
      children: [SUPER_ADMIN_EMAIL],
      youth: [SUPER_ADMIN_EMAIL],
      adults: [SUPER_ADMIN_EMAIL],
      tambura: [SUPER_ADMIN_EMAIL],
      general: [SUPER_ADMIN_EMAIL],
    },
    accessManagerEmails: [SUPER_ADMIN_EMAIL],
    lastSyncedAt: null,
  };
}

function normalizeEmailList(raw: unknown, includeSuperAdmin = true): string[] {
  const set = new Set<string>(includeSuperAdmin ? [SUPER_ADMIN_EMAIL] : []);
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item !== 'string') continue;
      const clean = item.trim().toLowerCase().slice(0, 160);
      if (EMAIL_REGEX.test(clean) && !clean.endsWith('.local')) {
        set.add(clean);
      }
    }
  }
  return Array.from(set);
}

function loadRecipientDirectory(): RecipientDirectoryFile {
  try {
    if (!fs.existsSync(RECIPIENTS_FILE)) {
      return defaultDirectory();
    }
    const raw = fs.readFileSync(RECIPIENTS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<RecipientDirectoryFile>;
    return {
      recipientsByGroup: {
        children: normalizeEmailList(parsed.recipientsByGroup?.children),
        youth: normalizeEmailList(parsed.recipientsByGroup?.youth),
        adults: normalizeEmailList(parsed.recipientsByGroup?.adults),
        tambura: normalizeEmailList(parsed.recipientsByGroup?.tambura),
        general: normalizeEmailList(parsed.recipientsByGroup?.general),
      },
      accessManagerEmails: normalizeEmailList(parsed.accessManagerEmails),
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
    };
  } catch {
    return defaultDirectory();
  }
}

function saveRecipientDirectory(dir: RecipientDirectoryFile): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  fs.writeFileSync(RECIPIENTS_FILE, JSON.stringify(dir, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
}

function isSmtpConfigured(): boolean {
  const host = (process.env.SMTP_HOST || '').trim();
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (process.env.SMTP_FROM || user).trim();
  return Boolean(host && from && ((user && pass) || (!user && !pass)));
}

function createMailTransporter() {
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').trim();

  return nodemailer.createTransport({
    host,
    port: Number.isFinite(port) && port > 0 ? port : 587,
    secure,
    auth: user && pass ? { user, pass } : undefined,
  });
}

function extractEmailAddress(raw: string): string {
  const angleMatch = /<([^<>]+)>/.exec(raw);
  const candidate = (angleMatch ? angleMatch[1] : raw).trim().toLowerCase();
  return EMAIL_REGEX.test(candidate) ? candidate : '';
}

function getMailFromAddress(): string {
  const raw = (process.env.SMTP_FROM || process.env.SMTP_USER || '').trim();
  return extractEmailAddress(raw) || 'vorstand@fa-fra-filip-grabovac.de';
}

function formatMailFrom(clubName: string): string {
  const raw = (process.env.SMTP_FROM || process.env.SMTP_USER || '').trim();
  const addr = extractEmailAddress(raw);
  if (!addr) {
    return `"${sanitizeHeader(clubName).replace(/"/g, '')}" <vorstand@fa-fra-filip-grabovac.de>`;
  }
  if (raw.includes('<') && raw.includes('>')) {
    return sanitizeHeader(raw);
  }
  const safeName = sanitizeHeader(clubName).replace(/"/g, '') || 'FA Fra Filip Grabovac';
  return `"${safeName}" <${addr}>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function getPublicPortalUrl(req: Request): string | null {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured && /^https:\/\//i.test(configured) && !/localhost|127\.0\.0\.1/i.test(configured)) {
    return `${configured}/#vorstand`;
  }
  const host = (req.get('host') || '').trim();
  if (req.protocol === 'https' && host && !/localhost|127\.0\.0\.1/i.test(host)) {
    return `https://${host}/#vorstand`;
  }
  return null;
}

// Bounded in-memory deduplication & rate-limiting maps
const notifiedInquiryIds = new Set<string>();
const retentionWarnedIds = new Set<string>();
const ipRateLimits = new Map<string, { count: number; resetAt: number }>();

function trackBoundedSet(set: Set<string>, id: string): void {
  if (set.size >= 1000) {
    const first = set.values().next().value;
    if (first) set.delete(first);
  }
  set.add(id);
}

function checkRateLimit(ip: string, maxRequests = 8, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const existing = ipRateLimits.get(ip);
  if (!existing || now > existing.resetAt) {
    if (ipRateLimits.size >= 2000) {
      ipRateLimits.clear();
    }
    ipRateLimits.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

interface AuthedRequest extends Request {
  firebaseUser?: DecodedIdToken;
}

async function requireFirebaseAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!adminApp) {
    res.status(503).json({ error: 'Firebase project is not configured on the server.' });
    return;
  }
  const authHeader = req.get('authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) {
    res.status(401).json({ error: 'Missing Bearer token.' });
    return;
  }
  try {
    const decoded = await getAuth(adminApp).verifyIdToken(match[1]);
    if (!decoded.email || decoded.email_verified !== true) {
      res.status(403).json({ error: 'Verified email required.' });
      return;
    }
    req.firebaseUser = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/mail/status', requireFirebaseAuth, (req: AuthedRequest, res: Response) => {
    const callerEmail = (req.firebaseUser?.email || '').trim().toLowerCase();
    const dir = loadRecipientDirectory();
    const isKnownBoard =
      callerEmail === SUPER_ADMIN_EMAIL ||
      dir.accessManagerEmails.includes(callerEmail) ||
      VALID_GROUPS.some((g) => dir.recipientsByGroup[g].includes(callerEmail));

    if (!isKnownBoard) {
      res.status(403).json({ error: 'Board authorization required.' });
      return;
    }

    res.json({
      configured: isSmtpConfigured(),
      lastSyncedAt: dir.lastSyncedAt,
      recipientCounts: {
        children: dir.recipientsByGroup.children.length,
        youth: dir.recipientsByGroup.youth.length,
        adults: dir.recipientsByGroup.adults.length,
        tambura: dir.recipientsByGroup.tambura.length,
        general: dir.recipientsByGroup.general.length,
      },
    });
  });

  app.post('/api/mail/recipients-sync', requireFirebaseAuth, (req: AuthedRequest, res: Response) => {
    const callerEmail = (req.firebaseUser?.email || '').trim().toLowerCase();
    const current = loadRecipientDirectory();
    const isAuthorized =
      callerEmail === SUPER_ADMIN_EMAIL || current.accessManagerEmails.includes(callerEmail);

    if (!isAuthorized) {
      res.status(403).json({ error: 'Only access managers or Super Admin may sync recipients.' });
      return;
    }

    const body = req.body as {
      recipientsByGroup?: Partial<Record<InquiryGroup, unknown>>;
      accessManagerEmails?: unknown;
    };

    if (!body || typeof body.recipientsByGroup !== 'object' || body.recipientsByGroup === null) {
      res.status(400).json({ error: 'Invalid recipients payload.' });
      return;
    }

    const nextDir: RecipientDirectoryFile = {
      recipientsByGroup: {
        children: normalizeEmailList(body.recipientsByGroup.children),
        youth: normalizeEmailList(body.recipientsByGroup.youth),
        adults: normalizeEmailList(body.recipientsByGroup.adults),
        tambura: normalizeEmailList(body.recipientsByGroup.tambura),
        general: normalizeEmailList(body.recipientsByGroup.general),
      },
      accessManagerEmails: normalizeEmailList(body.accessManagerEmails),
      lastSyncedAt: new Date().toISOString(),
    };

    saveRecipientDirectory(nextDir);
    res.json({
      ok: true,
      configured: isSmtpConfigured(),
      lastSyncedAt: nextDir.lastSyncedAt,
    });
  });

  app.post('/api/notify/new-inquiry', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many requests.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const inquiryId = typeof body.inquiryId === 'string' ? body.inquiryId.trim() : '';
    const type = body.type === 'trial' || body.type === 'contact' ? body.type : null;
    const group =
      typeof body.group === 'string' && VALID_GROUPS.includes(body.group as InquiryGroup)
        ? (body.group as InquiryGroup)
        : null;
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 50) : '';
    const preferredDate =
      typeof body.preferredDate === 'string' ? body.preferredDate.trim().slice(0, 40) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 2000) : '';
    const clubName =
      typeof body.clubName === 'string' && body.clubName.trim()
        ? body.clubName.trim().slice(0, 100)
        : 'FA Fra Filip Grabovac';

    if (
      !SLUG_ID_REGEX.test(inquiryId) ||
      !type ||
      !group ||
      name.length < 2 ||
      !EMAIL_REGEX.test(email) ||
      message.length < 3
    ) {
      res.status(400).json({ error: 'Invalid inquiry payload.' });
      return;
    }

    if (notifiedInquiryIds.has(inquiryId)) {
      res.json({ ok: true, configured: isSmtpConfigured(), sent: false, deduplicated: true });
      return;
    }

    const dir = loadRecipientDirectory();
    const recipients = dir.recipientsByGroup[group] ?? [SUPER_ADMIN_EMAIL];
    if (!isSmtpConfigured()) {
      res.json({
        ok: true,
        configured: false,
        sent: false,
        recipientCount: recipients.length,
      });
      return;
    }

    const groupLabel = GROUP_LABELS_DE[group];
    const typeLabel = type === 'trial' ? 'Probetraining' : 'Kontakt / Auftritt';
    const portalUrl = getPublicPortalUrl(req);
    const fromEmail = getMailFromAddress();
    const fromHeader = formatMailFrom(clubName);

    const subject = sanitizeHeader(
      `Neue ${type === 'trial' ? 'Probetraining-' : ''}Anfrage (${groupLabel}) – ${clubName}`,
    );

    const textLines = [
      `Hallo Vorstand,`,
      ``,
      `für die Gruppe "${groupLabel}" ist eine neue Anfrage eingegangen:`,
      ``,
      `Art: ${typeLabel}`,
      `Name: ${name}`,
      `E-Mail: ${email}`,
      phone ? `Telefon: ${phone}` : '',
      preferredDate ? `Wunschtermin: ${preferredDate}` : '',
      ``,
      `Nachricht:`,
      message,
      ``,
      portalUrl
        ? `Vorstands-Portal öffnen: ${portalUrl}`
        : `Bitte im Vorstands-Portal prüfen und beantworten.`,
    ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

    const portalBlockHtml = portalUrl
      ? `<p style="margin-top: 20px;"><a href="${escapeHtml(portalUrl)}" style="display: inline-block; background: #9E1B24; color: #FFFFFF; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 600;">Im Vorstands-Portal öffnen</a></p>`
      : `<p style="margin-top: 16px; color: #5C554E; font-size: 13px;">Bitte im Vorstands-Portal von ${escapeHtml(clubName)} prüfen und beantworten.</p>`;

    const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8" /><title>${escapeHtml(subject)}</title></head>
<body style="margin: 0; padding: 16px; background: #FFFFFF;">
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1A1816; max-width: 600px; line-height: 1.55;">
    <h2 style="color: #9E1B24; margin-bottom: 8px;">Neue Anfrage für ${escapeHtml(groupLabel)}</h2>
    <p style="margin-top: 0;">Für deine freigeschaltete Gruppe ist eine neue Anfrage bei <strong>${escapeHtml(clubName)}</strong> eingegangen.</p>
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
      <tr><td style="padding: 6px 0; color: #5C554E; width: 130px;"><strong>Art:</strong></td><td>${escapeHtml(typeLabel)}</td></tr>
      <tr><td style="padding: 6px 0; color: #5C554E;"><strong>Gruppe:</strong></td><td>${escapeHtml(groupLabel)}</td></tr>
      <tr><td style="padding: 6px 0; color: #5C554E;"><strong>Name:</strong></td><td>${escapeHtml(name)}</td></tr>
      <tr><td style="padding: 6px 0; color: #5C554E;"><strong>E-Mail:</strong></td><td>${escapeHtml(email)}</td></tr>
      ${phone ? `<tr><td style="padding: 6px 0; color: #5C554E;"><strong>Telefon:</strong></td><td>${escapeHtml(phone)}</td></tr>` : ''}
      ${preferredDate ? `<tr><td style="padding: 6px 0; color: #5C554E;"><strong>Wunschtermin:</strong></td><td>${escapeHtml(preferredDate)}</td></tr>` : ''}
    </table>
    <div style="background: #FAF8F5; border: 1px solid #E4DDD3; border-radius: 8px; padding: 14px; white-space: pre-wrap;">${escapeHtml(message)}</div>
    ${portalBlockHtml}
  </div>
</body>
</html>`;

    try {
      const transporter = createMailTransporter();
      await transporter.sendMail({
        from: fromHeader,
        to: recipients.length === 1 ? recipients[0] : fromEmail,
        bcc: recipients.length > 1 ? recipients : undefined,
        replyTo: fromEmail,
        envelope: {
          from: fromEmail,
          to: recipients,
        },
        headers: {
          'Auto-Submitted': 'auto-generated',
          'X-Auto-Response-Suppress': 'All',
        },
        subject,
        text: textLines.join('\n'),
        html,
      });
      trackBoundedSet(notifiedInquiryIds, inquiryId);
      res.json({
        ok: true,
        configured: true,
        sent: true,
        recipientCount: recipients.length,
      });
    } catch {
      res.status(502).json({
        ok: false,
        configured: true,
        sent: false,
        error: 'Failed to send notification email.',
      });
    }
  });

  app.post(
    '/api/inquiries/retention-warning',
    requireFirebaseAuth,
    async (req: AuthedRequest, res: Response) => {
      const callerEmail = (req.firebaseUser?.email || '').trim().toLowerCase();
      const body = req.body as Record<string, unknown>;
      const inquiryId = typeof body.inquiryId === 'string' ? body.inquiryId.trim() : '';
      const group =
        typeof body.group === 'string' && VALID_GROUPS.includes(body.group as InquiryGroup)
          ? (body.group as InquiryGroup)
          : null;
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
      const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
      const resolvedDate =
        typeof body.resolvedDate === 'string' ? body.resolvedDate.trim().slice(0, 40) : '';
      const scheduledDeleteDate =
        typeof body.scheduledDeleteDate === 'string'
          ? body.scheduledDeleteDate.trim().slice(0, 40)
          : '';
      const clubName =
        typeof body.clubName === 'string' && body.clubName.trim()
          ? body.clubName.trim().slice(0, 100)
          : 'FA Fra Filip Grabovac';

      if (!SLUG_ID_REGEX.test(inquiryId) || !group || name.length < 1) {
        res.status(400).json({ error: 'Invalid retention warning payload.' });
        return;
      }

      const dir = loadRecipientDirectory();
      const recipients = dir.recipientsByGroup[group] ?? [SUPER_ADMIN_EMAIL];
      const isAuthorized =
        callerEmail === SUPER_ADMIN_EMAIL || recipients.includes(callerEmail);

      if (!isAuthorized) {
        res.status(403).json({ error: 'Not authorized for this inquiry group.' });
        return;
      }

      if (!isSmtpConfigured()) {
        res.json({
          ok: true,
          configured: false,
          sent: false,
          recipientCount: recipients.length,
        });
        return;
      }

      if (retentionWarnedIds.has(inquiryId)) {
        res.json({
          ok: true,
          configured: true,
          sent: true,
          deduplicated: true,
          recipientCount: recipients.length,
        });
        return;
      }

      const groupLabel = GROUP_LABELS_DE[group];
      const portalUrl = getPublicPortalUrl(req);
      const fromEmail = getMailFromAddress();
      const fromHeader = formatMailFrom(clubName);
      const subject = sanitizeHeader(
        `Erinnerung: Erledigte Anfrage (${groupLabel}) wird nach 6 Monaten entfernt – ${clubName}`,
      );

      const text = [
        `Hallo Vorstand,`,
        ``,
        `eine erledigte Anfrage für die Gruppe "${groupLabel}" ist seit rund einem halben Jahr abgeschlossen und wird am ${scheduledDeleteDate || 'demnächst'} automatisch gelöscht:`,
        ``,
        `Name: ${name}`,
        email ? `E-Mail: ${email}` : '',
        resolvedDate ? `Erledigt seit: ${resolvedDate}` : '',
        scheduledDeleteDate ? `Geplante Löschung: ${scheduledDeleteDate}` : '',
        ``,
        portalUrl
          ? `Falls die Daten noch benötigt werden (z. B. zur Übernahme in die Mitgliederliste), bitte vorab im Vorstands-Portal prüfen: ${portalUrl}`
          : `Falls die Daten noch benötigt werden (z. B. zur Übernahme in die Mitgliederliste), bitte vorab im Vorstands-Portal prüfen.`,
      ]
        .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
        .join('\n');

      const portalBlockHtml = portalUrl
        ? `<p style="margin-top: 20px;"><a href="${escapeHtml(portalUrl)}" style="display: inline-block; background: #9E1B24; color: #FFFFFF; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: 600;">Im Vorstands-Portal öffnen</a></p>`
        : `<p style="margin-top: 16px; color: #5C554E; font-size: 13px;">Bitte vorab im Vorstands-Portal von ${escapeHtml(clubName)} prüfen.</p>`;

      const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8" /><title>${escapeHtml(subject)}</title></head>
<body style="margin: 0; padding: 16px; background: #FFFFFF;">
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #1A1816; max-width: 600px; line-height: 1.55;">
    <h2 style="color: #9E1B24; margin-bottom: 8px;">Hinweis vor automatischer Löschung (6 Monate)</h2>
    <p style="margin-top: 0;">Die folgende erledigte Anfrage für <strong>${escapeHtml(groupLabel)}</strong> erreicht ihre 6-monatige Aufbewahrungsfrist und wird am <strong>${escapeHtml(scheduledDeleteDate || 'demnächst')}</strong> automatisch gelöscht:</p>
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
      <tr><td style="padding: 6px 0; color: #5C554E; width: 150px;"><strong>Gruppe:</strong></td><td>${escapeHtml(groupLabel)}</td></tr>
      <tr><td style="padding: 6px 0; color: #5C554E;"><strong>Name:</strong></td><td>${escapeHtml(name)}</td></tr>
      ${email ? `<tr><td style="padding: 6px 0; color: #5C554E;"><strong>E-Mail:</strong></td><td>${escapeHtml(email)}</td></tr>` : ''}
      ${resolvedDate ? `<tr><td style="padding: 6px 0; color: #5C554E;"><strong>Erledigt seit:</strong></td><td>${escapeHtml(resolvedDate)}</td></tr>` : ''}
      ${scheduledDeleteDate ? `<tr><td style="padding: 6px 0; color: #5C554E;"><strong>Geplante Löschung:</strong></td><td><strong>${escapeHtml(scheduledDeleteDate)}</strong></td></tr>` : ''}
    </table>
    <p>Falls Angaben noch benötigt oder ins Mitgliederverzeichnis übernommen werden sollen, prüfe die Anfrage bitte rechtzeitig im Vorstands-Portal.</p>
    ${portalBlockHtml}
  </div>
</body>
</html>`;

      try {
        const transporter = createMailTransporter();
        await transporter.sendMail({
          from: fromHeader,
          to: recipients.length === 1 ? recipients[0] : fromEmail,
          bcc: recipients.length > 1 ? recipients : undefined,
          replyTo: fromEmail,
          envelope: {
            from: fromEmail,
            to: recipients,
          },
          headers: {
            'Auto-Submitted': 'auto-generated',
            'X-Auto-Response-Suppress': 'All',
          },
          subject,
          text,
          html,
        });
        trackBoundedSet(retentionWarnedIds, inquiryId);
        res.json({
          ok: true,
          configured: true,
          sent: true,
          recipientCount: recipients.length,
        });
      } catch {
        res.status(502).json({
          ok: false,
          configured: true,
          sent: false,
          error: 'Failed to send retention warning email.',
        });
      }
    },
  );

  const distDir = path.resolve(process.cwd(), 'dist');
  const useStaticDist = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (useStaticDist) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
