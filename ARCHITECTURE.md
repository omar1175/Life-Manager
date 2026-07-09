# LifeOS AI — Architecture Document

---

## 1. Vision

LifeOS AI is an AI life coach designed to grow with the user over time. It is not a task manager — it is the seed of a personal operating system that gradually learns a person's goals, habits, routines, values, strengths, weaknesses, personality, and communication style, and uses that understanding to help them become a better version of themselves.

The long-term vision is a system that:

- Observes daily behavior through lightweight, low-friction inputs (goals, habits, journal entries).
- Builds an evolving model of the user's patterns, values, and personality.
- Uses that model to coach, reflect, and nudge — not just track.
- Expands over time into new surfaces (chat platforms, calendar, voice, wearables) without ever needing a rewrite.

The MVP intentionally does none of the "advanced" version of this. It builds the smallest possible skeleton — auth, goals, habits, journal, AI chat, and a daily review — that can be honestly extended into that vision. Every future capability (long-term memory, RAG, personality modeling, multi-agent orchestration) is a layer added _on top of_ this skeleton, not a redesign of it.

---

## 2. Design Principles

1. **Boring technology, on purpose.** Every technology choice in this document is deliberately mainstream and well-documented. The risk in a project like this is not "will the architecture scale to a million users" — it's "will a solo builder using AI coding tools actually finish it." Boring technology is fast to build, easy for AI coding assistants to reason about, and has abundant reference material.

2. **One backend, one database, no distributed systems.** A single Node.js/Express service backed by a single MongoDB instance can comfortably serve thousands of users doing goal tracking, journaling, and chat. There is no reason to introduce microservices, message queues, or event-driven pipelines at this stage — they add operational overhead and cognitive load without solving a real problem yet.

3. **Modular monolith, not a distributed one.** Complexity is managed through **clear module boundaries inside a single codebase** (auth, goals, habits, journal, AI, dashboard), not through network boundaries between services. This gives most of the organizational benefit of "services" with none of the deployment or debugging cost.

4. **The AI is a layer, not the architecture.** The AI coach is implemented as a well-defined service inside the backend that takes structured context in and returns structured guidance out. It is deliberately decoupled from any single AI provider so the underlying model can change without touching the rest of the system.

5. **Design for extension, not for prediction.** We do not try to guess every future feature and pre-build hooks for it. Instead, we keep module boundaries clean and the AI context-building process centralized, so that new capabilities (memory, RAG, new data sources) can be added as new modules or as enrichments to the existing AI context, rather than requiring architectural surgery.

6. **Optimize for a single builder using AI coding assistants.** Every folder, module, and endpoint should be understandable in isolation, in a single file or a small handful of files, so that an AI coding tool (or a human) can safely modify one piece without needing to hold the entire system in its head.

---

## 3. Tech Stack

**Frontend**

- **React (web) + React Native with Expo (mobile)** — sharing TypeScript types, business logic, and API clients across both lets one person credibly ship to iPhone, laptop, and web without maintaining two separate engineering stacks.
- **TypeScript** — catches an entire category of bugs before runtime, and dramatically improves the reliability of AI-assisted code generation because types double as inline documentation.
- **Tailwind CSS** — utility-first styling that works well on web and (via NativeWind-style approaches) keeps visual language consistent without hand-rolled design systems.
- **React Query** — handles server-state caching, refetching, and loading/error states, which removes a large class of hand-written boilerplate around API calls.
- **React Hook Form** — lightweight, performant form handling for the many small forms this app needs (goals, habits, journal entries, profile).

**Backend**

- **Node.js + Express + TypeScript** — a minimal, extremely well-understood web framework. Express avoids the opinionated overhead of larger frameworks while TypeScript keeps the codebase safe as it grows.

**Database**

- **MongoDB** — the domain data here (goals, habits, journal entries, AI conversation logs) is naturally document-shaped and evolves frequently in early development. A flexible schema is a better fit than a rigid relational one while the product is still being discovered.

**Cache**

- **Redis (optional)** — reserved for future use (session caching, rate-limit counters, caching AI context assembly). Not required for MVP correctness, but cheap to add later since it's a well-isolated concern.

**Authentication**

- **JWT** — stateless, simple to implement across web and mobile clients, and avoids the need for shared server-side session storage.

**AI**

- **OpenAI API**, accessed through an internal abstraction layer (see Section 9) so that swapping to Anthropic, a local model, or any other provider later is a matter of implementing one interface, not rewriting application logic.

**Deployment**

- **Docker + Docker Compose** — packages the backend, database, and cache consistently for local development and simple single-host production deployment, without needing container orchestration.

**Storage**

- **Local file storage for MVP** — no user-generated files of consequence exist yet (no voice notes, no attachments). This is deliberately deferred rather than pre-solved with cloud storage.

---

## 4. High Level Architecture

```
┌─────────────────────┐   ┌─────────────────────┐
│   React (Web App)    │   │  React Native (Expo) │
│   Laptop / Browser    │   │      iPhone App       │
└──────────┬───────────┘   └───────────┬───────────┘
           │                            │
           └───────────────┬────────────┘
                            │  REST API (JSON, JWT auth)
                            ▼
                 ┌─────────────────────────┐
                 │   Backend (Node/Express)  │
                 │  ─────────────────────── │
                 │  Auth  Goals  Habits      │
                 │  Journal  Dashboard       │
                 │  AI Coach Module          │
                 └───────────┬───────────────┘
                             │
                 ┌───────────┴────────────┐
                 ▼                        ▼
        ┌────────────────┐      ┌──────────────────┐
        │    MongoDB       │      │   AI Provider      │
        │ (users, goals,   │      │  Abstraction Layer │
        │  habits, journal,│      │  → OpenAI API       │
        │  ai_logs)        │      │  (swappable)         │
        └────────────────┘      └──────────────────┘
                 │
                 ▼
          ┌──────────────┐
          │ Redis (opt.)  │
          └──────────────┘
```

Both frontend clients (web and mobile) talk to the **same backend** through the same REST API. There is no client-specific backend logic — differences between web and mobile are purely in presentation. The backend is a single deployable service with clearly separated internal modules, backed by one MongoDB database. The AI layer sits behind an internal interface so the rest of the backend never talks to OpenAI directly.

---

## 5. Folder Structure

```
lifeos-ai/
├── apps/
│   ├── web/                 # React web app
│   ├── mobile/              # React Native (Expo) app
│   └── backend/             # Node/Express API
│
├── packages/
│   ├── shared-types/        # Shared TypeScript types (User, Goal, Habit, JournalEntry, etc.)
│   └── api-client/          # Shared fetch/React Query client used by web + mobile
│
├── apps/backend/src/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── goals/
│   │   ├── habits/
│   │   ├── journal/
│   │   ├── dashboard/
│   │   └── ai/
│   ├── middleware/           # auth guard, error handler, rate limiter, validation
│   ├── config/                # env loading, DB connection, constants
│   └── server.ts              # app entrypoint
│
├── docker-compose.yml
├── ARCHITECTURE.md
└── README.md
```

Each module under `modules/` is self-contained: its routes, controllers, and data-access logic live together, making it easy for an AI coding assistant to work on one module without needing broad context from the rest of the app.

---

## 6. Backend Modules

- **Auth** — registration, login, JWT issuance/validation, password handling. Owns the authentication boundary for every other module.
- **Users** — user profile data: name, preferences, timezone, and the basic personal-context fields the AI Coach reads from (this is distinct from Auth, which only owns credentials).
- **Goals** — CRUD for long-term and short-term goals, including status, priority, and category. Supplies goal context to the Dashboard and AI Coach.
- **Habits** — CRUD for habits, daily completion tracking, and streak calculation. Supplies habit context to the Dashboard and AI Coach.
- **Journal** — morning planning and evening reflection entries, mood, energy level, and free-text notes. The richest source of qualitative context for the AI.
- **Dashboard** — a read-oriented module that aggregates today's goals, habits, and progress plus the AI daily summary into a single view. It does not own data; it composes data from Goals, Habits, Journal, and AI.
- **AI** — the coaching engine. Builds context from the other modules, sends it to the AI Provider Abstraction Layer, and produces the chat responses and the nightly Daily Review (what went well, what needs improvement, three priorities for tomorrow, an overall score, and short motivation).

---

## 7. Database Collections

- `users`
- `goals`
- `habits`
- `habit_logs`
- `journal_entries`
- `ai_conversations`
- `daily_reviews`

(Schemas are intentionally not designed here — collections are listed only to establish the data boundaries each module owns.)

---

## 8. API Structure

All routes are prefixed with `/api` and return JSON.

**Auth**

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

**Users**

- `GET /api/users/profile`
- `PATCH /api/users/profile`

**Goals**

- `GET /api/goals`
- `POST /api/goals`
- `GET /api/goals/:id`
- `PATCH /api/goals/:id`
- `DELETE /api/goals/:id`

**Habits**

- `GET /api/habits`
- `POST /api/habits`
- `PATCH /api/habits/:id`
- `DELETE /api/habits/:id`
- `POST /api/habits/:id/complete`

**Journal**

- `GET /api/journal`
- `POST /api/journal`
- `GET /api/journal/:date`
- `PATCH /api/journal/:date`

**Dashboard**

- `GET /api/dashboard/today`

**AI Coach**

- `POST /api/ai/chat`
- `GET /api/ai/daily-review`
- `POST /api/ai/daily-review/generate`

---

## 9. AI Layer

The AI layer is built around one core idea: **the rest of the backend never talks to an AI provider directly.** It talks to an internal `AIService` interface, and only one implementation of that interface knows anything about OpenAI.

**Prompt organization**
Prompts are organized by purpose, not scattered inline: a `chat` prompt template for the AI Coach conversation, and a `daily-review` prompt template for the nightly summary. Each template is a plain, versioned text/markdown file with clearly marked placeholders, kept separate from application logic so prompts can be iterated on without touching code.

**Context building**
A single `ContextBuilder` component is responsible for assembling everything the AI is allowed to see for a given user: their profile, active goals, habit status and streaks, and recent journal entries. This is the only place in the codebase that gathers cross-module data for the AI, which keeps "what the AI knows" auditable and easy to reason about. For the MVP, context is simply today's and recent days' data — no long-term memory or retrieval yet.

**Memory injection (future-facing, kept simple for now)**
For the MVP, "memory" is just recent structured data pulled fresh from MongoDB on each request — there is no persistent memory store yet. The `ContextBuilder` is designed as the single seam where, later, a memory or retrieval step (e.g., a vector store for RAG, or a summarized long-term profile) can be inserted before the prompt is assembled, without changing how the rest of the AI module works.

**Provider abstraction**
An `AIProvider` interface defines the minimal contract the system needs (send a conversation + context, get back a structured response). The OpenAI implementation is the only piece that imports the OpenAI SDK. Swapping providers later means writing one new implementation of this interface — nothing else in the codebase changes.

---

## 10. Security

- **Authentication**: JWT-based, with tokens validated on every protected route via middleware.
- **Rate limiting**: basic per-IP/per-user rate limiting on auth and AI endpoints to prevent abuse and control API costs.
- **Input validation**: schema-based validation (e.g., request body validation) on every write endpoint before it touches the database or the AI layer.
- **Environment variables**: all secrets (JWT secret, OpenAI API key, DB connection string) loaded from environment variables, never committed to source control.

No advanced security tooling (OAuth providers, WAFs, secrets managers, audit logging pipelines) is included at this stage — these are reasonable additions for a later phase once there are real users and real risk to justify them.

---

## 11. Deployment

A simple three-container Docker Compose setup:

```
docker-compose.yml
├── backend    (Node/Express API, port 4000)
├── mongo      (MongoDB, persistent volume)
└── redis      (optional, for caching/rate limiting)
```

The web app is built as a static bundle and can be served separately (e.g., via any static host) or from the same backend container. The mobile app is built and distributed through Expo's standard build/publish flow and talks to the backend over the same REST API. There is no orchestration layer — Compose is sufficient for local development and for a single-host production deployment.

---

## 12. Roadmap

**Phase 1 — MVP (this document's scope)**
Auth, user profile, goals, habits, daily journal, dashboard, AI Coach chat, and nightly AI Daily Review — all built on the modular monolith described above.

**Phase 2 — Deeper personalization**
Introduce long-term memory for the AI (a persistent, evolving summary of the user derived from goals/habits/journal history), basic RAG over the user's own journal history, and the beginning of personality/pattern modeling (recurring themes in mood, energy, and productivity). Calendar integration and richer analytics on the dashboard also fit here.

**Phase 3 — Expansion beyond the app**
Additional surfaces such as a WhatsApp assistant, voice assistant, or browser extension, all built as thin clients against the same backend and AI layer. This phase may also introduce multiple specialized AI agents (e.g., a communication coach, a relationship-insights agent) orchestrated on top of the existing AI Provider Abstraction, plus deeper knowledge-graph-style modeling of the user's goals, values, and relationships as the data and use cases justify it.
