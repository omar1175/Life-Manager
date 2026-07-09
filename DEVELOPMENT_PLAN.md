# LifeOS AI — Development Plan

This plan sequences Phase 1 (MVP) from `ARCHITECTURE.md` into concrete, buildable steps. It's written for a solo builder using AI coding assistants (e.g., OpenCode) — each step is small enough to hand to an AI assistant as a self-contained task, and ordered so that every step produces something runnable/testable before moving on.

Guiding rule: **never start a step that depends on an untested previous step.** Build vertically (one thin slice end-to-end) before building horizontally (all features at once).

---

## Step 0 — Project Scaffolding

- Initialize monorepo structure from `ARCHITECTURE.md` §5 (`apps/web`, `apps/mobile`, `apps/backend`, `packages/shared-types`, `packages/api-client`).
- Set up TypeScript configs across all packages, sharing a base `tsconfig.json`.
- Set up `docker-compose.yml` with `backend`, `mongo`, and `redis` (redis unused for now, just present).
- Set up environment variable handling (`.env.example` with `JWT_SECRET`, `MONGO_URI`, `OPENAI_API_KEY`, `PORT`).
- Get an empty Express server running in Docker, hitting a `GET /health` route.

**Done when:** `docker-compose up` starts the backend and `GET /api/health` returns `200`.

---

## Step 1 — Auth Module (Backend)

- Implement `users` collection connection.
- Build `POST /auth/register`, `POST /auth/login`, `GET /auth/me` per `API_SPEC.md`.
- Add JWT signing/verification middleware.
- Add input validation and the standard error shape.
- Add basic rate limiting on auth routes.

**Done when:** you can register, log in, and call `/auth/me` with a valid token using a REST client (Postman/curl/Thunder Client) — no frontend yet.

---

## Step 2 — Auth Module (Frontend, Web First)

- Scaffold the React web app with Tailwind and React Query.
- Build register/login forms with React Hook Form.
- Wire up `packages/api-client` to call the auth endpoints.
- Store JWT (e.g., in memory + localStorage) and attach it to subsequent requests.
- Build a minimal "logged in" placeholder screen.

**Done when:** you can register and log in through the actual web UI and land on a placeholder authenticated screen.

---

## Step 3 — Users Module

- Backend: `GET/PATCH /users/profile`.
- Frontend: a simple profile screen (name, timezone, preferences, AI persona notes).

**Done when:** profile data round-trips correctly through the UI.

---

## Step 4 — Goals Module (Vertical Slice)

- Backend: `goals` collection + full CRUD per `API_SPEC.md`.
- Frontend: goals list screen + create/edit form + status/priority controls.

**Done when:** you can create, edit, complete, and delete goals end-to-end through the UI.

---

## Step 5 — Habits Module (Vertical Slice)

- Backend: `habits` + `habit_logs` collections, CRUD, and `POST /habits/:id/complete` with streak calculation logic.
- Frontend: habits list with a "mark done today" control and visible streaks.

**Done when:** completing a habit updates its streak correctly and persists across days (test by manually adjusting dates in the DB if needed).

---

## Step 6 — Journal Module (Vertical Slice)

- Backend: `journal_entries` collection, `POST/GET/PATCH` endpoints.
- Frontend: a simple daily journal screen with morning-plan fields and evening-reflection fields (can be two sections on one screen, or two prompts shown at appropriate times of day).

**Done when:** a user can write a morning plan, come back later, and add an evening reflection to the same day's entry.

---

## Step 7 — Dashboard

- Backend: `GET /dashboard/today`, composing data from Goals, Habits, and Journal (AI summary field can return a placeholder string for now).
- Frontend: the Daily Dashboard screen showing today's goals, habits, and journal status.

**Done when:** the dashboard accurately reflects real data created in Steps 4–6, without yet involving the AI.

---

## Step 8 — AI Layer Foundation

- Implement the `AIProvider` interface and the OpenAI implementation (per `ARCHITECTURE.md` §9).
- Implement the `ContextBuilder`: pulls active goals, today's habit status, and recent journal entries for a user.
- Add prompt templates for `chat` and `daily-review` as separate files.
- No user-facing feature yet — just the internal service, testable via a script or a temporary debug endpoint.

**Done when:** calling the internal AI service with a real `userId` produces a coherent, context-aware response using real data from Steps 4–6.

---

## Step 9 — AI Coach Chat

- Backend: `POST /ai/chat`, storing messages in `ai_conversations`.
- Frontend: a simple chat screen (message list + input box).

**Done when:** you can have a real conversation with the AI Coach and it correctly references your actual goals/habits/journal content.

---

## Step 10 — Daily Review

- Backend: `POST /ai/daily-review/generate` and `GET /ai/daily-review`, using the `daily-review` prompt template.
- Frontend: a Daily Review screen (or a card on the dashboard) showing what went well, what needs improvement, tomorrow's three priorities, score, and motivation.
- Wire the dashboard's `aiDailySummary` field to a short version of the latest review (replacing the Step 7 placeholder).

**Done when:** triggering review generation at the end of a day produces a real, useful review based on that day's actual data, and it shows up correctly on the dashboard the next morning.

---

## Step 11 — Mobile (Expo) Pass

- Scaffold the Expo app reusing `packages/shared-types` and `packages/api-client`.
- Port each web screen to React Native in the same order built above: Auth → Profile → Goals → Habits → Journal → Dashboard → AI Chat → Daily Review.
- Reuse logic, not pixels — mobile screens don't need to look identical to web, just functionally equivalent.

**Done when:** the full Phase 1 feature set works on an iPhone (via Expo Go or a dev build) against the same backend.

---

## Step 12 — Hardening Pass

- Review and tighten input validation across all endpoints.
- Confirm every resource query is properly scoped to `userId` (see `API_SPEC.md` implementation notes).
- Add/adjust rate limiting on AI endpoints specifically (these are the most expensive to abuse).
- Basic error-boundary handling on both frontends (no unhandled crashes on API errors).
- Write a short manual test pass across the full user journey: register → set up goals/habits → journal for a couple of days → chat with AI → generate a daily review.

**Done when:** you can walk through the entire MVP user journey on both web and mobile without hitting an unhandled error.

---

## Suggested pacing

This is intentionally not date-boxed, since solo/AI-assisted development speed varies a lot. As a rough guide for scoping conversations with your AI coding assistant:

- **Steps 0–3** (scaffolding + auth + profile): foundational, get this solid before moving on — everything else depends on it.
- **Steps 4–7** (goals, habits, journal, dashboard): the "boring CRUD" backbone of the app. These are the most parallelizable/independent steps.
- **Steps 8–10** (AI layer, chat, daily review): the actual differentiator of the product — don't start this until Steps 4–6 are producing real, reliable data for the AI to use.
- **Step 11** (mobile): deliberately last, so mobile screens are ports of already-working, already-tested logic rather than a second place where bugs are discovered.
- **Step 12** (hardening): a short but non-skippable pass before calling Phase 1 "done."

## When to stop and reconsider scope

If, while implementing any step, you find yourself wanting to add things explicitly deferred in `ARCHITECTURE.md` (long-term memory, multiple AI agents, calendar integration, etc.), that's a signal to note it in a `FUTURE_IDEAS.md` and keep moving — not to expand the current step. The value of this plan comes from finishing Phase 1 completely before Phase 2 begins.
