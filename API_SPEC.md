# LifeOS AI — API Specification

This document expands `ARCHITECTURE.md` §8 into a full request/response spec for Phase 1. No implementation code — this is a contract for the frontend (web + mobile) and backend to build against.

**Base URL (dev):** `http://localhost:4000/api`
**Auth:** All routes except `POST /auth/register` and `POST /auth/login` require header `Authorization: Bearer <jwt>`.
**Content type:** `application/json` for all requests and responses.
**Dates:** all dates are `YYYY-MM-DD` strings unless otherwise noted; timestamps are ISO 8601.

**Standard error shape:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "title is required",
    "fields": { "title": "required" }
  }
}
```

---

## Auth

### `POST /auth/register`

Create a new user account.

**Body**

```json
{
  "email": "string",
  "password": "string",
  "name": "string",
  "timezone": "string"
}
```

**Response `201`**

```json
{
  "user": { "id": "string", "email": "string", "name": "string" },
  "token": "string"
}
```

**Errors:** `409 EMAIL_TAKEN`, `422 VALIDATION_ERROR`

---

### `POST /auth/login`

**Body**

```json
{ "email": "string", "password": "string" }
```

**Response `200`**

```json
{
  "user": { "id": "string", "email": "string", "name": "string" },
  "token": "string"
}
```

**Errors:** `401 INVALID_CREDENTIALS`

---

### `GET /auth/me`

Returns the currently authenticated user.

**Response `200`**

```json
{ "id": "string", "email": "string", "name": "string", "timezone": "string" }
```

**Errors:** `401 UNAUTHORIZED`

---

## Users

### `GET /users/profile`

**Response `200`**

```json
{
  "id": "string",
  "email": "string",
  "name": "string",
  "timezone": "string",
  "preferences": {
    "preferredLanguage": "string",
    "wakeUpTime": "string",
    "sleepTime": "string",
    "focusAreas": ["string"]
  },
  "aiPersonaNotes": "string"
}
```

### `PATCH /users/profile`

Partial update — only send fields to change.

**Body**

```json
{
  "name": "string",
  "timezone": "string",
  "preferences": { "...": "..." },
  "aiPersonaNotes": "string"
}
```

**Response `200`**: same shape as `GET /users/profile`.

---

## Goals

### `GET /goals`

**Query params:** `status` (optional: `active|paused|completed|abandoned`), `type` (optional: `long-term|short-term`)

**Response `200`**

```json
{
  "goals": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "type": "long-term|short-term",
      "category": "string",
      "priority": "low|medium|high",
      "status": "active|paused|completed|abandoned",
      "targetDate": "YYYY-MM-DD|null",
      "progress": 0,
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  ]
}
```

### `POST /goals`

**Body**

```json
{
  "title": "string",
  "description": "string",
  "type": "long-term|short-term",
  "category": "string",
  "priority": "low|medium|high",
  "targetDate": "YYYY-MM-DD"
}
```

**Response `201`**: created goal object (shape as above).
**Errors:** `422 VALIDATION_ERROR`

### `GET /goals/:id`

**Response `200`**: goal object. **Errors:** `404 NOT_FOUND`

### `PATCH /goals/:id`

**Body**: any subset of goal fields, including `status` and `progress`.
**Response `200`**: updated goal object. **Errors:** `404 NOT_FOUND`, `422 VALIDATION_ERROR`

### `DELETE /goals/:id`

**Response `204`** (no body). **Errors:** `404 NOT_FOUND`

---

## Habits

### `GET /habits`

**Query params:** `status` (optional: `active|archived`)

**Response `200`**

```json
{
  "habits": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "frequency": "daily",
      "currentStreak": 0,
      "longestStreak": 0,
      "status": "active|archived",
      "createdAt": "ISO8601",
      "updatedAt": "ISO8601"
    }
  ]
}
```

### `POST /habits`

**Body**

```json
{ "title": "string", "description": "string", "frequency": "daily" }
```

**Response `201`**: created habit object.

### `PATCH /habits/:id`

**Body**: any subset of `title`, `description`, `status`.
**Response `200`**: updated habit object. **Errors:** `404 NOT_FOUND`

### `DELETE /habits/:id`

**Response `204`**. **Errors:** `404 NOT_FOUND`

### `POST /habits/:id/complete`

Marks the habit complete for a given date (defaults to today, in user's timezone). Idempotent — calling twice for the same date does not double-count.

**Body**

```json
{ "date": "YYYY-MM-DD" }
```

**Response `200`**

```json
{
  "habitId": "string",
  "date": "YYYY-MM-DD",
  "completed": true,
  "currentStreak": 4,
  "longestStreak": 9
}
```

**Errors:** `404 NOT_FOUND`

---

## Journal

### `GET /journal`

**Query params:** `from` (YYYY-MM-DD), `to` (YYYY-MM-DD) — returns entries in range, most recent first. Defaults to last 7 days if omitted.

**Response `200`**

```json
{
  "entries": [
    {
      "date": "YYYY-MM-DD",
      "morning": {
        "intentions": "string",
        "topPriorities": ["string"],
        "energyLevel": 1
      },
      "evening": {
        "reflection": "string",
        "mood": 1,
        "energyLevel": 1,
        "notes": "string"
      }
    }
  ]
}
```

### `POST /journal`

Creates today's entry (or a specific date's, for backfilling). Fails if an entry already exists for that date — use `PATCH` to update.

**Body**

```json
{
  "date": "YYYY-MM-DD",
  "morning": { "...": "..." },
  "evening": { "...": "..." }
}
```

**Response `201`**: created entry. **Errors:** `409 ENTRY_EXISTS`

### `GET /journal/:date`

**Response `200`**: entry object for that date. **Errors:** `404 NOT_FOUND`

### `PATCH /journal/:date`

Partial update — commonly used to add the evening reflection to an entry that only has a morning plan so far.

**Body**

```json
{ "morning": { "...": "..." }, "evening": { "...": "..." } }
```

**Response `200`**: updated entry. **Errors:** `404 NOT_FOUND`

---

## Dashboard

### `GET /dashboard/today`

Aggregates everything the Daily Dashboard needs into one call.

**Response `200`**

```json
{
  "date": "YYYY-MM-DD",
  "goals": { "active": ["...goal objects, top few by priority..."] },
  "habits": [
    {
      "id": "string",
      "title": "string",
      "completedToday": true,
      "currentStreak": 4
    }
  ],
  "journalEntry": { "morning": { "...": "..." }, "evening": null },
  "aiDailySummary": "string"
}
```

---

## AI Coach

### `POST /ai/chat`

Sends a message to the AI Coach. The backend builds context (goals, habits, journal, profile) server-side before calling the AI provider — the client only sends the new message.

**Body**

```json
{ "message": "string" }
```

**Response `200`**

```json
{ "reply": "string", "conversationId": "string", "createdAt": "ISO8601" }
```

**Errors:** `429 RATE_LIMITED`, `502 AI_PROVIDER_ERROR`

### `GET /ai/daily-review`

Fetches the review for a given date (defaults to today).

**Query params:** `date` (optional, YYYY-MM-DD)

**Response `200`**

```json
{
  "date": "YYYY-MM-DD",
  "whatWentWell": "string",
  "whatNeedsImprovement": "string",
  "tomorrowPriorities": ["string", "string", "string"],
  "overallScore": 7,
  "motivation": "string",
  "generatedAt": "ISO8601"
}
```

**Errors:** `404 NOT_FOUND` (not yet generated for that date)

### `POST /ai/daily-review/generate`

Triggers generation of the nightly review for a given date (defaults to today). Typically called by a scheduled job or by the user tapping "Generate my review."

**Body**

```json
{ "date": "YYYY-MM-DD" }
```

**Response `201`**: same shape as `GET /ai/daily-review`.
**Errors:** `409 ALREADY_GENERATED` (regenerate not supported in MVP), `502 AI_PROVIDER_ERROR`

---

## Common error codes

| Code                  | HTTP Status | Meaning                                              |
| --------------------- | ----------- | ---------------------------------------------------- |
| `VALIDATION_ERROR`    | 422         | Request body failed schema validation                |
| `UNAUTHORIZED`        | 401         | Missing/invalid/expired JWT                          |
| `NOT_FOUND`           | 404         | Resource doesn't exist or doesn't belong to the user |
| `EMAIL_TAKEN`         | 409         | Registration with existing email                     |
| `INVALID_CREDENTIALS` | 401         | Login failure                                        |
| `ENTRY_EXISTS`        | 409         | Duplicate journal entry for a date                   |
| `ALREADY_GENERATED`   | 409         | Daily review already exists for that date            |
| `RATE_LIMITED`        | 429         | Too many requests (esp. AI endpoints)                |
| `AI_PROVIDER_ERROR`   | 502         | Upstream AI provider failed                          |

## Notes for implementation

- Every resource route (`goals`, `habits`, `journal`, `ai_conversations`, `daily_reviews`) must scope its query by the authenticated user's `userId` — a user should never be able to fetch or mutate another user's data, even by guessing an ID.
- Pagination is intentionally omitted from this spec for Phase 1 — data volumes per user (goals, habits, daily journal entries) are small enough that simple list-all-with-optional-filters is sufficient. Add pagination to `GET /journal` and `GET /ai/chat` history first if/when needed.
