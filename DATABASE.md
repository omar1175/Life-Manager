# LifeOS AI — Database Design

This document expands the collection list from `ARCHITECTURE.md` §7 into concrete MongoDB schemas for Phase 1 (MVP). It is intentionally flat and simple — no sharding, no complex denormalization, minimal indexing beyond what's needed for correctness and basic performance.

Conventions used throughout:

- `_id`: MongoDB ObjectId, implicit primary key.
- All timestamps are stored as ISO `Date` objects (UTC).
- Foreign references are stored as ObjectId fields (e.g., `userId`), not embedded documents — this keeps each collection independently readable and avoids duplication.
- Every user-owned collection includes `userId` and should have an index on it.

---

## 1. `users`

Stores account credentials and profile/preference data the AI Coach reads from.

| Field            | Type     | Notes                                                                                     |
| ---------------- | -------- | ----------------------------------------------------------------------------------------- |
| `_id`            | ObjectId |                                                                                           |
| `email`          | string   | unique, indexed                                                                           |
| `passwordHash`   | string   | bcrypt hash, never returned to client                                                     |
| `name`           | string   | display name                                                                              |
| `timezone`       | string   | e.g. `"Africa/Cairo"`, used for daily boundaries                                          |
| `preferences`    | object   | `{ preferredLanguage, wakeUpTime, sleepTime, focusAreas: string[] }`                      |
| `aiPersonaNotes` | string   | free-text notes the user can set about how they want the AI to talk to them (tone, style) |
| `createdAt`      | Date     |                                                                                           |
| `updatedAt`      | Date     |                                                                                           |

**Indexes:** unique index on `email`.

---

## 2. `goals`

| Field         | Type     | Notes                                                                                                           |
| ------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `_id`         | ObjectId |                                                                                                                 |
| `userId`      | ObjectId | indexed                                                                                                         |
| `title`       | string   |                                                                                                                 |
| `description` | string   | optional                                                                                                        |
| `type`        | enum     | `"long-term"` \| `"short-term"`                                                                                 |
| `category`    | string   | free-form or from a small fixed set (e.g. `"health"`, `"career"`, `"finance"`, `"relationships"`, `"personal"`) |
| `priority`    | enum     | `"low"` \| `"medium"` \| `"high"`                                                                               |
| `status`      | enum     | `"active"` \| `"paused"` \| `"completed"` \| `"abandoned"`                                                      |
| `targetDate`  | Date     | optional, mainly for short-term goals                                                                           |
| `progress`    | number   | 0–100, manually updated or derived later                                                                        |
| `createdAt`   | Date     |                                                                                                                 |
| `updatedAt`   | Date     |                                                                                                                 |

**Indexes:** compound index on `{ userId: 1, status: 1 }` (dashboard queries "today's active goals").

---

## 3. `habits`

Defines the habit itself. Daily completions live in a separate collection (`habit_logs`) rather than as an embedded array, so the document doesn't grow unbounded over time.

| Field           | Type     | Notes                                                 |
| --------------- | -------- | ----------------------------------------------------- |
| `_id`           | ObjectId |                                                       |
| `userId`        | ObjectId | indexed                                               |
| `title`         | string   |                                                       |
| `description`   | string   | optional                                              |
| `frequency`     | enum     | `"daily"` for MVP (weekly/custom deferred to Phase 2) |
| `currentStreak` | number   | cached counter, recalculated on each completion/miss  |
| `longestStreak` | number   | cached counter                                        |
| `status`        | enum     | `"active"` \| `"archived"`                            |
| `createdAt`     | Date     |                                                       |
| `updatedAt`     | Date     |                                                       |

**Indexes:** compound index on `{ userId: 1, status: 1 }`.

---

## 4. `habit_logs`

One document per habit, per day. Keeping this separate from `habits` keeps streak history queryable without bloating the habit definition document.

| Field         | Type     | Notes                                  |
| ------------- | -------- | -------------------------------------- |
| `_id`         | ObjectId |                                        |
| `userId`      | ObjectId | indexed                                |
| `habitId`     | ObjectId | indexed                                |
| `date`        | string   | `"YYYY-MM-DD"`, in the user's timezone |
| `completed`   | boolean  |                                        |
| `completedAt` | Date     | optional, timestamp of completion      |
| `createdAt`   | Date     |                                        |

**Indexes:** unique compound index on `{ habitId: 1, date: 1 }` (prevents duplicate logs for the same day); secondary index on `{ userId: 1, date: 1 }` (dashboard "today's habits" query).

---

## 5. `journal_entries`

One document per user, per day, holding both the morning plan and evening reflection so a "day" is a single coherent record.

| Field       | Type     | Notes                                                                                  |
| ----------- | -------- | -------------------------------------------------------------------------------------- |
| `_id`       | ObjectId |                                                                                        |
| `userId`    | ObjectId | indexed                                                                                |
| `date`      | string   | `"YYYY-MM-DD"`, unique per user                                                        |
| `morning`   | object   | `{ intentions: string, topPriorities: string[], energyLevel: number (1-5) }`           |
| `evening`   | object   | `{ reflection: string, mood: number (1-5), energyLevel: number (1-5), notes: string }` |
| `createdAt` | Date     |                                                                                        |
| `updatedAt` | Date     |                                                                                        |

**Indexes:** unique compound index on `{ userId: 1, date: 1 }`.

---

## 6. `ai_conversations`

Stores AI Coach chat history. For MVP this is a simple append-only message log per user; there's no separate "session/thread" concept yet — one running conversation per user is sufficient.

| Field             | Type     | Notes                                                                                                                  |
| ----------------- | -------- | ---------------------------------------------------------------------------------------------------------------------- |
| `_id`             | ObjectId |                                                                                                                        |
| `userId`          | ObjectId | indexed                                                                                                                |
| `role`            | enum     | `"user"` \| `"assistant"`                                                                                              |
| `content`         | string   | message text                                                                                                           |
| `contextSnapshot` | object   | optional — lightweight record of which goals/habits/journal entries informed this response, for debugging/traceability |
| `createdAt`       | Date     | indexed for chronological retrieval                                                                                    |

**Indexes:** compound index on `{ userId: 1, createdAt: 1 }`.

**Note:** this collection is a straightforward chat log for Phase 1. Phase 2's long-term memory/RAG work will read from this collection (and from goals/habits/journal) to build summarized, persistent memory — it does not require a schema change here, only an additional read-side process.

---

## 7. `daily_reviews`

Stores the AI-generated nightly review. One document per user, per day.

| Field                  | Type     | Notes                           |
| ---------------------- | -------- | ------------------------------- |
| `_id`                  | ObjectId |                                 |
| `userId`               | ObjectId | indexed                         |
| `date`                 | string   | `"YYYY-MM-DD"`, unique per user |
| `whatWentWell`         | string   |                                 |
| `whatNeedsImprovement` | string   |                                 |
| `tomorrowPriorities`   | string[] | exactly 3 items                 |
| `overallScore`         | number   | 1–10                            |
| `motivation`           | string   | short motivational note         |
| `generatedAt`          | Date     |                                 |

**Indexes:** unique compound index on `{ userId: 1, date: 1 }`.

---

## Relationships at a glance

```
users (1) ──< goals
users (1) ──< habits ──< habit_logs
users (1) ──< journal_entries
users (1) ──< ai_conversations
users (1) ──< daily_reviews
```

Everything hangs directly off `users` by `userId` — there are no deep nested relationships to manage in Phase 1. This flat structure is deliberate: it keeps every query shallow (fetch by `userId`, optionally filtered by `date` or `status`) and avoids the need for complex aggregation pipelines until the product actually requires them.

## What's deliberately excluded for now

- No schema for long-term memory / vector embeddings (Phase 2 — will likely be a new `memory_summaries` or vector-store-backed collection, additive, not a migration).
- No schema for calendar events, wearables data, or multi-agent state (Phase 3+).
- No soft-delete / audit-log fields — deletions are hard deletes for MVP simplicity.
