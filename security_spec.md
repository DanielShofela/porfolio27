# SHOFELA Portfolio — Security Specification

## 1. Data Invariants
1. **No Public Registration / Strict Admin Gate**: Only explicitly authorized Google-verified administrators (`request.auth.token.email_verified == true` and email matches `digitalsoutien@gmail.com` or an existing `/admins/{uid}` document) may create, update, or delete portfolio content, media records, categories, skills, social links, or settings.
2. **Draft Isolation**: Only projects where `status == 'Published'` are publicly readable or listable. Draft projects are accessible strictly to `isAdmin()`.
3. **PII Isolation on Messages**: Visitor contact messages (`/messages/{messageId}`) allow public `create` with strict key/type/length/timestamp validation and `status == 'Unread'`, while `get`, `list`, `update`, and `delete` are strictly restricted to `isAdmin()`.
4. **Admin Table Lockdown**: `/admins/{uid}` is never writable from the client SDK to prevent privilege escalation.
5. **Temporal & Schema Integrity**: Every created document must satisfy `createdAt == request.time` (where applicable), updated documents must satisfy `updatedAt == request.time` and preserve immutable fields (`id`, `createdAt`). All strings and arrays have bounded `.size()` limits matching `firebase-blueprint.json`.
6. **Path Variable Hardening**: Every single-document operation enforces `isValidId(docId)` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated project create**: `{ id: "p1", title: "Hack", ... }` by guest -> DENIED.
2. **Non-admin signed-in project update**: modifying `title` or `status` by arbitrary Google account -> DENIED.
3. **Spoofed unverified admin email**: `email == "digitalsoutien@gmail.com"` with `email_verified: false` -> DENIED.
4. **Public read of Draft project**: `get /projects/draft-1` where `status == 'Draft'` -> DENIED.
5. **Unfiltered public list of projects**: `list /projects` without `where('status', '==', 'Published')` -> DENIED.
6. **Shadow field on contact message**: `{ id: "m1", name: "A", email: "a@b.co", message: "Hello there", status: "Unread", isAdmin: true, createdAt: serverTimestamp() }` -> DENIED.
7. **Forged status on contact message create**: `{ ..., status: "Archived" }` -> DENIED.
8. **Public read/list of contact messages**: guest or non-admin querying `/messages` -> DENIED.
9. **Client-supplied timestamp forgery on message**: `{ ..., createdAt: "2020-01-01T00:00:00Z" }` -> DENIED.
10. **Self-assigning admin role**: writing `/admins/{uid}` with `{ role: "admin" }` -> DENIED.
11. **ID poisoning**: writing `/projects/../../bad$id!` or >128 char ID -> DENIED.
12. **Value poisoning / oversized payload**: writing a project title of 500 chars or gallery array with 50 items -> DENIED.
