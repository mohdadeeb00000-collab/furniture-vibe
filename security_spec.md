# Security Specification — Furniture Vibe Firestore

## 1. Data Invariants

1. **Single-Admin Isolation**: Only the verified administrator (`mohdadeeb00000@gmail.com`, `email_verified == true`) or explicitly registered docs in `/admins/{uid}` created by the primary admin can read or mutate CRM PII (`customers`, `enquiries`, `quotations`), `analytics`, private `settings`, or unpublished `services`, `projects`, `gallery`, `pricing`, and `reviews`.
2. **Public Enquiry Write-Only Boundary**: Public visitors can create `/enquiries/{enquiryId}` documents ONLY with initial `status == 'New'`, valid Indian 10-digit mobile (`^[6-9][0-9]{9}$`), strict field allowlist (`keys().hasOnly(...)`), bounded string sizes, and server-verified `createdAt == request.time && updatedAt == request.time`. Public visitors can NEVER read, list, update, or delete `/enquiries`.
3. **PII Isolation**: `/customers` and `/quotations` contain customer phone numbers, emails, and addresses. Both `get` and `list` are strictly restricted to the verified Admin.
4. **Genuine Reviews Integrity**: Public visitors can only read `/reviews` where `approved == true && isGenuine == true`. Only Admin can create, approve, or modify reviews.
5. **Published Content Boundary**: Public visitors can only read `services`, `gallery`, and `projects` where `published == true`, and `pricing` where `active == true`.
6. **Temporal Integrity & Immutability**: `createdAt` is immutable on update and must equal `request.time` on creation; `updatedAt` must equal `request.time` on write.
7. **ID Poisoning Guard**: Every single-document operation (`get`, `create`, `update`, `delete`) validates `isValidId(docId)` (`^[a-zA-Z0-9_-]{1,128}$`).

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Unverified Admin Email Spoof**: Auth token with `email == 'mohdadeeb00000@gmail.com'` and `email_verified == false` attempting `get(/customers/c1)`. -> `PERMISSION_DENIED`.
2. **Non-Admin Customer List Scrape**: Signed-in non-admin user attempting `list(/customers)`. -> `PERMISSION_DENIED`.
3. **Non-Admin Enquiry Read/List**: Anonymous or non-admin signed-in user attempting `get(/enquiries/enq1)` or `list(/enquiries)`. -> `PERMISSION_DENIED`.
4. **Enquiry Status Hijack on Create**: Public user creating `/enquiries/enq2` with `status: 'Confirmed'` instead of `'New'`. -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Public user creating `/enquiries/enq3` with extra ghost field `isAdminApproved: true`. -> `PERMISSION_DENIED`.
6. **Client-Spoofed Timestamp**: Public user creating `/enquiries/enq4` with `createdAt: Timestamp(2020-01-01)`. -> `PERMISSION_DENIED`.
7. **ID Poisoning Attack**: Public user creating `/enquiries/..%2F..%2Fadmins%2Fhacked` or a 500-char ID. -> `PERMISSION_DENIED`.
8. **1MB String Exhaustion (Denial of Wallet)**: Public user creating `/enquiries/enq5` with 20,000-char `requirements`. -> `PERMISSION_DENIED`.
9. **Self-Assigned Admin Escalation**: Signed-in non-admin user creating `/admins/{uid}` with `role: 'super_admin'`. -> `PERMISSION_DENIED`.
10. **Unpublished Project Leak**: Public user reading `/projects/draft1` where `published == false`. -> `PERMISSION_DENIED`.
11. **Fake Review Injection**: Non-admin user creating `/reviews/rev1` with `isGenuine: true, approved: true`. -> `PERMISSION_DENIED`.
12. **Private Settings Read**: Public user reading `/settings/private`. -> `PERMISSION_DENIED`.
