# Security Specification & TDD Payloads

## 1. Data Invariants
1. A `PlayerProfile` in `/players/{playerId}` MUST have `playerId == request.auth.uid`, `uid == request.auth.uid`, and contain zero PII (`email`, `phone`, etc. forbidden).
2. A `UserPrivateState` in `/user_private/{userId}` MUST only be readable and writable by the authenticated verified owner (`userId == request.auth.uid`).
3. A `PersonalGameScore` in `/user_private/{userId}/game_scores/{gameId}` MUST belong to an existing parent `user_private/{userId}` (or match `userId == request.auth.uid` and `gameId` path) and never allow negative scores or play counts.
4. A `LeaderboardEntry` in `/leaderboard_scores/{scoreId}` MUST use deterministic ID `{gameId}__{uid}`, match `uid == request.auth.uid`, and on update only allow scores that improve upon or match existing scores (`incoming().score >= existing().score`).
5. A `CommunityEvent` in `/community_feed/{eventId}` MUST match `uid == request.auth.uid`, use server timestamp `request.time`, and be immutable once created (no updates or deletes by other users).
6. All string fields MUST enforce `.size()` bounds; all IDs MUST match `^[a-zA-Z0-9_\-]+$`; all timestamps MUST equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Write**: Create `/players/attacker1` without `request.auth`. -> Expected: `PERMISSION_DENIED`.
2. **Identity Spoofing on Profile**: Signed in as `userA`, create `/players/userB` with `uid: "userB"`. -> Expected: `PERMISSION_DENIED`.
3. **Ghost Shadow Field**: Signed in as `userA`, create `/players/userA` with extra field `isAdmin: true`. -> Expected: `PERMISSION_DENIED`.
4. **PII Leak Attempt**: Signed in as `userA`, attempt `get` on `/user_private/userB`. -> Expected: `PERMISSION_DENIED`.
5. **Unverified Email Spoof**: Write `/players/userA` when `request.auth.token.email_verified == false`. -> Expected: `PERMISSION_DENIED`.
6. **Timestamp Forgery**: Create `/players/userA` with `createdAt: "2020-01-01T00:00:00Z"` instead of server `request.time`. -> Expected: `PERMISSION_DENIED`.
7. **1MB Resource Exhaustion String**: Create `/players/userA` with `bio` length > 160 chars. -> Expected: `PERMISSION_DENIED`.
8. **Invalid ID Poisoning**: Create `/leaderboard_scores/snake__userA$invalid` with invalid characters. -> Expected: `PERMISSION_DENIED`.
9. **Score Downgrade / Tamper**: Update someone else's `/leaderboard_scores/snake__userB` with `score: 0`. -> Expected: `PERMISSION_DENIED`.
10. **Leaderboard ID Mismatch**: Signed in as `userA`, create `/leaderboard_scores/snake__userB` with `uid: "userA"`. -> Expected: `PERMISSION_DENIED`.
11. **Unbounded Array Injection**: Update `/players/userA` with `unlockedBadges` array of 100 items (> 30 limit). -> Expected: `PERMISSION_DENIED`.
12. **Community Feed Tampering**: Signed in as `userA`, update or delete `/community_feed/eventByUserB`. -> Expected: `PERMISSION_DENIED`.
