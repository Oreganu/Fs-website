# Security Specification — FA Fra Filip Grabovac

## 1. Data Invariants
1. **Default-Deny Catch-All**: No collection outside the explicitly declared paths (`events`, `news`, `gallery`, `inquiries`, `clubMembers`, `siteSettings`, `admins`, `boardInvites`) may ever be read or written.
2. **PII Isolation**: Visitor `inquiries` and `clubMembers` contain personal names, emails, and phone numbers. Public visitors may only `create` inquiries with `status == 'new'` and without reply, `resolvedAt`, or `retentionWarningSentAt` fields; `get`, `list`, `update`, and `delete` on `inquiries` and `clubMembers` are restricted strictly to authorized board admins scoped to their assigned `memberGroups` (or Super Admin).
3. **Admin Authorization & Verification**: Admin status requires either the verified Super Admin (`josip.brdar10@gmail.com` with `email_verified == true`), an active `/admins/$(request.auth.uid)` record, or a verified `/boardInvites/$(request.auth.token.email.lower())` record.
4. **Granular Role Permissions, Group Scoping & Super-Admin Exclusivity**: Individual permissions (`manageEvents`, `manageNews`, `manageGallery`, `manageInquiries`, `manageSettings`, `manageAccess`, `manageMembers`) and per-section `memberGroups` (`children`, `youth`, `adults`, `tambura`) are enforced server-side per collection. Member reads (`get`, `list`), creation, updates, and deletion require either Super Admin status or both `manageMembers == true` and membership of the target `group` inside the admin's `memberGroups` list. Inquiry reads, updates, and deletion require either Super Admin status (including `'general'`) or `manageInquiries == true` with the inquiry `group` inside the admin's `memberGroups` list. Only the Super Admin may update existing board permissions or grant `manageAccess`/`manageMembers`.
5. **No Self-Deletion of Active Access**: Board members cannot delete their own `/boardInvites/{email}` or `/admins/{uid}` authorization record.
6. **Published Content Enforcement on List Queries**: Unauthenticated `list` queries on `events`, `news`, and `gallery` MUST evaluate `resource.data.published == true` at the rule level rather than trusting client-side query filters.
7. **Immutable Audit & Temporal Integrity**: `authorUid`, `addedBy`, and `createdAt` cannot be forged or mutated after document creation; timestamps must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Inquiry**: `inquiries/inq1` create payload adding `isAdmin: true` -> rejected by `keys().hasOnly(...)`.
2. **Terminal Status Bypass on Inquiry Create**: `inquiries/inq2` create payload with `status: 'resolved'` -> rejected by `incoming().status == 'new'`.
3. **Client Timestamp Spoofing**: `events/ev1` create payload with client `Date` instead of `request.time` -> rejected by `incoming().createdAt == request.time`.
4. **Author UID Spoofing**: `events/ev2` create payload with `authorUid: 'victim_uid'` -> rejected by `incoming().authorUid == request.auth.uid`.
5. **1MB String Resource Poisoning in ID**: `events/<1500-char-id>` -> rejected by `isValidId(eventId)`.
6. **1MB String Resource Poisoning in Field**: `inquiries/inq3` with 50KB `message` -> rejected by `message.size() <= 2000`.
7. **Unpublished Event Enumeration**: Unauthenticated `list` on `/events` without `where('published', '==', true)` -> rejected by `resource.data.published == true || isAdmin()`.
8. **PII Leak Attempt on Inquiries & Unassigned Members**: Board member lacking `manageInquiries`/`manageMembers` or querying outside assigned `memberGroups` on `/inquiries` or `/clubMembers` -> rejected by `canAccessInquiryGroup` / `canManageMemberGroup`.
9. **Self-Promotion / Access Escalation**: Non-super-admin updating `boardInvites/{email}` permissions or granting `manageAccess: true` -> rejected by `isSuperAdmin()`.
10. **Self-Deletion of Own Authorization**: User deleting `/boardInvites/$(request.auth.token.email.lower())` or `/admins/$(request.auth.uid)` -> rejected by self-deletion guard.
11. **Immutable `createdAt` Tampering on Update**: Admin updating `news/n1` and shifting `createdAt` -> rejected by `incoming().createdAt == existing().createdAt`.
12. **Type Poisoning on Update**: Admin updating `siteSettings/main` with `email: 12345` -> rejected by `isValidSiteSettings(incoming())`.
