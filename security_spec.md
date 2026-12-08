# Security Specification — FA Fra Filip Grabovac

## 1. Data Invariants
1. **Default-Deny Catch-All**: No collection outside the explicitly declared paths (`events`, `news`, `gallery`, `inquiries`, `siteSettings`, `admins`, `boardInvites`) may ever be read or written.
2. **PII Isolation**: Visitor `inquiries` contain personal emails, phone numbers, and names. Public visitors may only `create` inquiries with `status == 'new'` and server `request.time` timestamps; `get`, `list`, `update`, and `delete` on `inquiries` are restricted strictly to verified board admins (`isAdmin()`).
3. **Admin Authorization & Verification**: Admin status requires `request.auth != null && request.auth.token.email_verified == true` AND membership either as the bootstrapped club owner email, an active `/admins/$(request.auth.uid)` record, or an invited `/boardInvites/$(request.auth.token.email.lower())` record.
4. **Published Content Enforcement on List Queries**: Unauthenticated `list` queries on `events`, `news`, and `gallery` MUST evaluate `resource.data.published == true` at the rule level rather than trusting client-side query filters.
5. **Immutable Audit & Temporal Integrity**: `authorUid` and `createdAt` cannot be forged or mutated after document creation; timestamps must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Inquiry**: `inquiries/inq1` create payload adding `isAdmin: true` -> rejected by `keys().hasOnly(...)`.
2. **Terminal Status Bypass on Inquiry Create**: `inquiries/inq2` create payload with `status: 'resolved'` -> rejected by `incoming().status == 'new'`.
3. **Client Timestamp Spoofing**: `events/ev1` create payload with client `Date` instead of `request.time` -> rejected by `incoming().createdAt == request.time`.
4. **Author UID Spoofing**: `events/ev2` create payload with `authorUid: 'victim_uid'` -> rejected by `incoming().authorUid == request.auth.uid`.
5. **1MB String Resource Poisoning in ID**: `events/<1500-char-id>` -> rejected by `isValidId(eventId)`.
6. **1MB String Resource Poisoning in Field**: `inquiries/inq3` with 50KB `message` -> rejected by `message.size() <= 2000`.
7. **Unpublished Event Enumeration**: Unauthenticated `list` on `/events` without `where('published', '==', true)` -> rejected by `resource.data.published == true || isAdmin()`.
8. **PII Leak Attempt on Inquiries**: Authenticated non-admin `get` or `list` on `/inquiries` -> rejected by `isAdmin()`.
9. **Self-Promotion to Admin**: Non-admin user creating `/admins/$(request.auth.uid)` -> rejected by `isAdmin()`.
10. **Unverified Email Spoofing**: Sign-in with `email_verified: false` claiming admin email -> rejected by `request.auth.token.email_verified == true`.
11. **Immutable `createdAt` Tampering on Update**: Admin updating `news/n1` and shifting `createdAt` -> rejected by `incoming().createdAt == existing().createdAt`.
12. **Type Poisoning on Update**: Admin updating `siteSettings/main` with `email: 12345` -> rejected by `isValidSiteSettings(incoming())`.
