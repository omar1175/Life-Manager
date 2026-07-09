# LifeOS AI

An AI life coach that grows with you over time — not a task manager, but the seed of a personal operating system that gradually learns your goals, habits, values, and patterns, and uses that understanding to help you become a better version of yourself.

This repository contains the Phase 1 MVP: authentication, goals, habits, a daily journal, a daily dashboard, an AI Coach chat, and a nightly AI-generated Daily Review.

For the full design rationale and roadmap, see the docs below.

---

## Documentation

| Doc                                            | Contents                                                                                                                                       |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md)         | Vision, design principles, tech stack rationale, high-level architecture, module breakdown, AI layer design, security, deployment, and roadmap |
| [`DATABASE.md`](./DATABASE.md)                 | MongoDB collection schemas, fields, indexes, and relationships                                                                                 |
| [`API_SPEC.md`](./API_SPEC.md)                 | Full REST API contract — endpoints, request/response bodies, error codes                                                                       |
| [`DEVELOPMENT_PLAN.md`](./DEVELOPMENT_PLAN.md) | Step-by-step build sequence for Phase 1, designed for solo/AI-assisted development                                                             |

---

## Tech Stack

**Frontend:** React (web), React Native + Expo (mobile), TypeScript, Tailwind CSS, React Query, React Hook Form
**Backend:** Node.js, Express, TypeScript
**Database:** MongoDB
**Cache:** Redis (optional, reserved for future use)
**Auth:** JWT
**AI:** OpenAI API, behind a provider-agnostic internal abstraction
**Deployment:** Docker + Docker Compose

See `ARCHITECTURE.md` §3 for the reasoning behind each choice.

---

## Project Structure

```
lifeos-ai/
├── apps/
│   ├── web/          # React web app
│   ├── mobile/        # React Native (Expo) app
│   └── backend/       # Node/Express API
├── packages/
│   ├── shared-types/   # Shared TypeScript types
│   └── api-client/     # Shared API client used by web + mobile
├── docker-compose.yml
├── ARCHITECTURE.md
├── DATABASE.md
├── API_SPEC.md
├── DEVELOPMENT_PLAN.md
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js (LTS)
- Docker + Docker Compose
- An OpenAI API key
- Expo CLI (for mobile development) — `npm install -g expo-cli` or use `npx expo`

### Setup

1. Clone the repo and install dependencies in each app (`apps/web`, `apps/mobile`, `apps/backend`).
2. Copy `.env.example` to `.env` in `apps/backend` and fill in:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `OPENAI_API_KEY`
   - `PORT`
3. Start the backend + database services:
   ```
   docker-compose up
   ```
4. Start the web app:
   ```
   cd apps/web && npm run dev
   ```
5. Start the mobile app:
   ```
   cd apps/mobile && npx expo start
   ```

### Verifying it's running

- Backend health check: `GET http://localhost:4000/api/health` → should return `200`.
- Web app should load the login/register screen.
- Mobile app should open in Expo Go (or a dev build) pointed at the same backend.

---

## Development Workflow

This project is built incrementally following `DEVELOPMENT_PLAN.md` — each step is a small, testable vertical slice (backend + frontend together) rather than building all backend modules first and all frontend screens after. Follow the step order in that document, especially:

- Get **Auth working end-to-end** before anything else.
- Build **Goals → Habits → Journal → Dashboard** (the CRUD backbone) before touching the AI layer.
- Build the **AI Coach and Daily Review** only once there's real goal/habit/journal data to give it context.
- Port to **mobile last**, once the web flows are proven.

---

## Scope Discipline

This MVP deliberately excludes: microservices, event-driven architecture, CQRS, DDD, long-term AI memory, RAG, multi-agent orchestration, calendar/WhatsApp/voice integrations, and wearables support. These are real parts of the long-term vision (see `ARCHITECTURE.md` §12 for the phased roadmap) but are intentionally out of scope until Phase 1 is complete and stable. If you find yourself wanting to add one of these mid-build, write it down and keep going — don't expand the current scope.

---

## License

Not yet decided — add a license before making this repository public.
