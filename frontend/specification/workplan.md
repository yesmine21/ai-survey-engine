# Fullstack Architecture Workplan

**Project:** Munich Service Feedback Tool
**Last Updated:** 2026-01-04

---

## Progress Overview

| Phase | Status | Progress |
|-------|--------|----------|
| Phase 1: Project Setup | **Complete** | **6/6 tasks done** |
| Phase 2: Core Frontend | In Progress | **1/3 tasks done** |
| Phase 3: Backend + Services | Not Started | 0/4 tasks done |
| Phase 4: Polish | Not Started | 0/5 tasks done |

---

## Phase 1: Project Setup

### Completed Tasks

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Create monorepo structure | DONE | Backend at /backend, frontend at /frontend |
| 2 | Initialize React + TypeScript + Vite | DONE | React 19.2, Vite 7.3, React Router 7.11 |
| 3 | Configure Tailwind CSS | DONE | Tailwind 4.1, @tailwindcss/postcss, custom classes |
| 4.1 | Create AppShell | DONE | Sidebar (collapsible) + Header with user icon |
| 4.2 | Set up routing | DONE | 9 pages created with placeholder content |
| 5 | Create API client | DONE | TypeScript types + API client with error handling |

### Phase 1 Complete!

---

## Current Project Structure

```
ai-survey-engine/
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── main.py
│   │   │   └── routers/
│   │   │       ├── personas.py
│   │   │       └── chat.py
│   │   ├── llm_providers/
│   │   ├── models.py
│   │   └── persona_manager.py
│   ├── tests/
│   ├── data/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts         # API client with error handling
│   │   │   └── index.ts
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── AppShell.tsx
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   ├── Header.tsx
│   │   │   │   └── index.ts
│   │   │   └── personas/
│   │   │       ├── PersonaCard.tsx
│   │   │       └── index.ts
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── PersonasPage.tsx  # Functional - fetches from API
│   │   │   ├── PersonaDetailPage.tsx
│   │   │   ├── CreatePersonaPage.tsx
│   │   │   ├── ServicesPage.tsx
│   │   │   ├── ServiceDetailPage.tsx
│   │   │   ├── CreateServicePage.tsx
│   │   │   ├── ChatPage.tsx
│   │   │   ├── MessengerPage.tsx
│   │   │   └── index.ts
│   │   ├── types/
│   │   │   └── index.ts          # TypeScript interfaces
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── specification/
│   │   ├── workplan.md
│   │   └── e2e-test-plan.md      # E2E test documentation
│   ├── package.json
│   ├── vite.config.ts
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── venv/
├── .gitignore
└── README.md
```

---

## Tech Stack (Actual Versions)

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | React | 19.2.0 |
| Frontend | TypeScript | 5.9.3 |
| Frontend | Vite | 7.3.0 |
| Routing | React Router DOM | 7.11.0 |
| Styling | Tailwind CSS | 4.1.18 |
| Backend | FastAPI | 0.109+ |
| Backend | Python | 3.12 |
| Backend | Pydantic | 2.0+ |

---

## Routes Implemented

| Route | Page | Status |
|-------|------|--------|
| `/` | HomePage | Placeholder |
| `/personas` | PersonasPage | **Functional** - Fetches and displays persona cards |
| `/personas/new` | CreatePersonaPage | Placeholder |
| `/personas/:id` | PersonaDetailPage | Placeholder |
| `/services` | ServicesPage | Placeholder |
| `/services/new` | CreateServicePage | Placeholder |
| `/services/:id` | ServiceDetailPage | Placeholder |
| `/chat/:personaId` | ChatPage | Placeholder |
| `/messenger` | MessengerPage | Placeholder |

---

## Phase 2: Core Frontend

### Completed Tasks

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Personas Page | DONE | Professional cards with avatar, demographics, badges, E2E verified |

### Next Tasks

| # | Task | Description |
|---|------|-------------|
| 2 | Chat Page | Real-time chat with persona using API |
| 3 | Create/Edit Persona | Multi-step form with validation |

---

## Commands

**Run Frontend:**
```bash
cd frontend
npm run dev
# → http://localhost:5173
```

**Run Backend:**
```bash
cd backend
source ../venv/bin/activate
uvicorn src.api.main:app --reload --port 8000
# → http://localhost:8000
```

---

## Phase 1 Summary

Phase 1 is now complete:
- ✅ Monorepo structure
- ✅ React + TypeScript + Vite
- ✅ Tailwind CSS
- ✅ AppShell with sidebar + header
- ✅ All routes with placeholder pages
- ✅ API client with types

**Ready for Phase 2**: Building real functionality into the pages.

---

**End of Workplan**
