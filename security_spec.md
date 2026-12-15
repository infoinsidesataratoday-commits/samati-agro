# Security Specification — SAMATI AGRO GROUP Firestore Rules

## 1. Data Invariants
1. Public visitors can only read published `products`, `news`, `jobs`, plus public `pages`, `categories`, `media`, `seo`, and `settings`.
2. Draft products, closed/unpublished news, and private PII (`enquiries`, `applications`, `partners`, `roles`) can never be listed or read by unauthenticated users.
3. Public enquiry (`enquiries`) and job application (`applications`) submissions are create-only, strictly force initial state (`status == 'new'` / `'received'`) and server timestamp (`request.time`), and enforce exact key allowlists and field length caps.
4. Only verified staff (`super_admin`, `editor`, `reviewer`) defined in `/roles/{uid}` or the verified bootstrapped Super Admin (`info.insidesataratoday@gmail.com`) can read/triage enquiries or applications.
5. Only `super_admin` can create, update, or delete `/roles/{uid}` or `/settings/{settingId}`, preventing privilege escalation.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `list` on `/enquiries` -> DENIED.
2. Unauthenticated `get` on `/applications/{id}` -> DENIED.
3. Unauthenticated `list` on `/products` without `status == 'published'` constraint -> DENIED.
4. Public `create` on `/enquiries` with `status: "reviewed"` (state shortcutting) -> DENIED.
5. Public `create` on `/enquiries` with extra shadow field `isAdmin: true` -> DENIED.
6. Public `create` on `/enquiries` with client-forged `createdAt` timestamp != `request.time` -> DENIED.
7. Public `create` on `/applications` with 50KB `coverNote` -> DENIED.
8. Non-admin signed-in user trying to `set` `/roles/{ownUid}` to `role: "super_admin"` -> DENIED.
9. Unverified email account trying to write to `/products/{id}` -> DENIED.
10. Document ID poisoning (`products/../../evil` or 200-char ID) -> DENIED by `isValidId`.
11. Editor role attempting to delete `/settings/global` -> DENIED (`super_admin` required).
12. Reviewer role attempting to update `/pages/home` -> DENIED (`editor` or `super_admin` required).
