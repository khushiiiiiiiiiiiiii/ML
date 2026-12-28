# Security Specification — Limitless ML

## 1. Data Invariants
1. Every user document `/users/{userId}` belongs exclusively to `request.auth.uid == userId` and requires `email_verified == true`.
2. Subcollections (`progress`, `notes`, `quizAttempts`, `flashcards`, `chatSessions`, `chatMessages`) require the parent `/users/{userId}` document to exist and enforce `ownerId == request.auth.uid`.
3. All document IDs match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
4. All strings enforce strict `.size()` boundaries matching `firebase-blueprint.json`.
5. All arrays (`keyPoints`, `formulas`, `examTraps`) enforce bounded sizes (`<= 12`) and first-element string checks when non-empty.
6. All `createdAt` fields equal `request.time` on creation and are immutable on update; `updatedAt` equals `request.time` on update.
7. `quizAttempts` and `chatMessages` are append-only (no updates allowed by clients) and deletable only by the owning student.
8. Unknown / shadow fields are rejected via `keys().hasOnly(...)` on create and `diff().affectedKeys().hasOnly(...)` on update.
9. No PII (`email`) is readable or listable by anyone other than the owning user.

## 2. The Dirty Dozen Malicious Payloads
1. **Unauthenticated read of `/users/alice`**: Expected `PERMISSION_DENIED`.
2. **Cross-user write to `/users/alice/notes/n1` as `bob`**: Expected `PERMISSION_DENIED`.
3. **Unverified email write to `/users/alice/progress/u1-svm`**: Expected `PERMISSION_DENIED`.
4. **Shadow field injection (`isAdmin: true`) on `/users/alice` create**: Expected `PERMISSION_DENIED`.
5. **Owner ID spoofing (`ownerId: "alice"`) inside `/users/bob/notes/n1`**: Expected `PERMISSION_DENIED`.
6. **Oversized document ID (`"a".repeat(200)`) on `/users/alice/notes/{id}`**: Expected `PERMISSION_DENIED`.
7. **Oversized `rawText` (15000 chars) on `/users/alice/notes/n1`**: Expected `PERMISSION_DENIED`.
8. **Forged client timestamp (`createdAt: 2020-01-01`) on `quizAttempts`**: Expected `PERMISSION_DENIED`.
9. **Immutable field tampering (`createdAt` or `ownerId` changed) on `notes` update**: Expected `PERMISSION_DENIED`.
10. **Invalid enum `unitId: "unit-99"` on `progress`**: Expected `PERMISSION_DENIED`.
11. **Mutating append-only `quizAttempts` score after submission**: Expected `PERMISSION_DENIED`.
12. **Blanket `list` query on `/users` collection**: Expected `PERMISSION_DENIED`.
