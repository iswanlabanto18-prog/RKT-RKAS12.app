# Security Specification — RKT Digital SMAN 14 Kota Tidore Kepulauan

## 1. Data Invariants
1. **PII Isolation**: User profiles at `/users/{userId}` contain email and display name; only the owning authenticated, email-verified user (`request.auth.uid == userId`) or a verified admin (`mardelinahusain3@gmail.com`) may `get` or write the document. Collection `list` on `/users` is denied for non-admins.
2. **Role Escalation Prevention**: Users creating `/users/{userId}` may only set `role` to `'operator'` and cannot self-assign elevated privileges or alter `uid` / `createdAt`.
3. **Workspace Ownership**: A `/workspaces/{workspaceId}` document must have `ownerId == request.auth.uid`, valid 8-digit numeric `npsn` (`^[0-9]{8}$`), bounded strings, and server-verified timestamps (`createdAt == request.time` on create; `updatedAt == request.time` on update).
4. **Master Gate on Subcollection**: Every `/workspaces/{workspaceId}/rktItems/{itemId}` read (`get`) or write (`create`, `update`, `delete`) verifies parent workspace existence and ownership via `get(/databases/$(database)/documents/workspaces/$(workspaceId)).data.ownerId == request.auth.uid` (or `isAdmin()`).
5. **Strict List Query Enforcement**: `allow list` on `/workspaces` and `/workspaces/{workspaceId}/rktItems` requires `resource.data.ownerId == request.auth.uid` (or `isAdmin()`), preventing unauthenticated or cross-tenant scraping.
6. **Payload & Array Bounds**: All string fields enforce `size()` bounds matching `firebase-blueprint.json`; `costedActivities` and `nonCostedActivities` are bounded to `size() <= 15` with element type/length validation.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Workspace Read**: `GET /workspaces/ws1` with `auth == null` -> `PERMISSION_DENIED`.
2. **Unverified Email Create**: `CREATE /workspaces/ws1` with `auth.token.email_verified == false` -> `PERMISSION_DENIED`.
3. **Owner Spoofing**: `CREATE /workspaces/ws1` with `ownerId: "victim-uid"` when `auth.uid == "attacker-uid"` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: `CREATE /workspaces/ws1` with extra field `isApproved: true` -> `PERMISSION_DENIED`.
5. **NPSN Format Poisoning**: `CREATE /workspaces/ws1` with `npsn: "ABC123"` -> `PERMISSION_DENIED`.
6. **1MB String Resource Exhaustion**: `CREATE /workspaces/ws1/rktItems/item1` with 1MB `rootCause` -> `PERMISSION_DENIED`.
7. **Path Variable ID Poisoning**: `CREATE /workspaces/invalid$id/rktItems/item1` -> `PERMISSION_DENIED`.
8. **Orphan Subcollection Write**: `CREATE /workspaces/nonexistent/rktItems/item1` -> `PERMISSION_DENIED`.
9. **Cross-Tenant Item Injection**: `CREATE /workspaces/victim_ws/rktItems/item1` by attacker -> `PERMISSION_DENIED`.
10. **Timestamp Forgery**: `CREATE /workspaces/ws1` with client-backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
11. **Immutable Field Tampering**: `UPDATE /workspaces/ws1` changing `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
12. **Blanket List Query Scraping**: `LIST /workspaces` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
