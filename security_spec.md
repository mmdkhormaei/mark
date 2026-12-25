# Security Specification — Mark Scorekeeper Firestore Rules

## 1. Data Invariants
1. **Default Deny**: All paths not explicitly matched deny read and write access.
2. **Owner-Only PII Isolation**: `/users/{userId}` stores email, displayName, and photoURL. Only the authenticated verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) may read, create, update, or delete their own profile document. No blanket `isSignedIn()` reads or lists exist.
3. **Subcollection Ownership Gate**: `/users/{userId}/matches/{matchId}` belongs strictly to `userId`. Only `userId` may read/list/create/update/delete matches under their own path, and `incoming().ownerId == userId == request.auth.uid`.
4. **Path ID Hardening**: All single-document operations (`get`, `create`, `update`, `delete`) validate document IDs via `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, length 1..128).
5. **Immutable Identity & Creation Timestamps**: `uid`, `ownerId`, `id`, and `createdAt` cannot change on update. `createdAt` and `updatedAt` must equal `request.time`.
6. **Strict Schema & Bounds**: Every string field has `.size()` bounds; `rounds` list is capped at `<= 150` entries with map-type check on index 0 when non-empty; `status` is strictly `'active' | 'finished'`.
7. **Shadow Field Prevention**: `create` enforces `hasAll(...) && hasOnly(...)`; `update` enforces action-scoped `diff(existing()).affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-user profile read**: User B attempts `get /users/userA`.
2. **Cross-user match list**: User B attempts `list /users/userA/matches`.
3. **Unverified email write**: User with `email_verified: false` attempts `create /users/userA`.
4. **Owner spoofing**: User A creates `/users/userA/matches/m1` with `ownerId: "userB"`.
5. **Shadow field injection on profile create**: User A creates `/users/userA` with extra field `isAdmin: true`.
6. **Shadow field injection on match update**: User A updates `/users/userA/matches/m1` with extra field `hacked: true`.
7. **Immutable `createdAt` tamper**: User A updates match changing `createdAt`.
8. **Fake client timestamp**: User A creates match with client date instead of `request.time`.
9. **Path ID poisoning**: User A creates match with ID `"../../../bad$id!"`.
10. **Oversized string poisoning**: User A creates match with 500-char `title`.
11. **Invalid enum status**: User A updates match with `status: "deleted"`.
12. **Unbounded rounds array**: User A writes match with `rounds` list length `151`.
