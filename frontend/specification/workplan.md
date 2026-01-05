# Fullstack Architecture Workplan

**Project:** Munich Service Feedback Tool
**Last Updated:** 2026-01-05

---

## Progress Overview

| Phase | Status | Progress |
|-------|--------|----------|
| Phase 1: Project Setup | **Complete** | 6/6 tasks done |
| Phase 2: Core Frontend | **Complete** | 3/3 tasks done |
| Phase 3: Backend + Services | **Complete** | 4/4 tasks done |
| Phase 4: Dashboard & Status | **Complete** | 3/3 tasks done |
| Phase 5: Critical Fixes | Not Started | 0/3 tasks |
| Phase 6: Core Improvements | Not Started | 0/4 tasks |
| Phase 7: UX Enhancements | Not Started | 0/3 tasks |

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

---

## Phase 2: Core Frontend

### Completed Tasks

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Personas Page | DONE | Professional cards with avatar, demographics, badges |
| 2 | Chat Page | DONE | Real-time chat with service context, conversation history |
| 3 | Create Persona | DONE | 5-step multi-step form with validation, API integration |

---

## Phase 3: Backend + Services

### Completed Tasks

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Services API | DONE | CRUD endpoints (GET, POST, PUT, DELETE /api/services) |
| 2 | Feedback API | DONE | Broadcast endpoint (POST /api/feedback) to all personas |
| 3 | Services Frontend | DONE | ServicesPage, CreateServicePage with persona selection |
| 4 | Service Detail & Feedback | DONE | ServiceDetailPage with feedback collection and display |

### Backend Endpoints Added

| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/services | GET | List all services |
| /api/services | POST | Create service |
| /api/services/{id} | GET | Get service details |
| /api/services/{id} | PUT | Update service |
| /api/services/{id} | DELETE | Delete service |
| /api/feedback | POST | Broadcast prompt to selected personas |

---

## Phase 4: Dashboard & Status

### Completed Tasks

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | HomePage Dashboard | DONE | Stats cards, quick actions, recent services, personas preview |
| 2 | Service Status Flow | DONE | Draft → Active → Completed with Mark as Completed/Reopen |
| 3 | Feedback Persistence | DONE | Feedback saved to service, survives page navigation |

### Additional Fixes

- Fixed sidebar scrolling (stays fixed while content scrolls)
- Fixed cancel buttons navigation
- Added service context auto-loading when clicking Chat from ServiceDetailPage

---

## Phase 5: Critical Fixes (Priority: High)

These are blocking issues that limit the tool's usefulness.

| # | Task | Description | Estimate |
|---|------|-------------|----------|
| 1 | Conversation Persistence | Save chat messages to localStorage so they survive page refresh | 2-3 hours |
| 2 | Persona Edit Page | Allow editing existing personas (reuse CreatePersonaPage form) | 3-4 hours |
| 3 | Service Edit Page | Allow editing existing services (reuse CreateServicePage form) | 3-4 hours |

### Task Details

**5.1 Conversation Persistence**
- Create `useConversationStorage` hook using localStorage
- Store conversations with: id, personaId, serviceContext, messages[], timestamps
- Limit to ~50 conversations to manage storage
- Load existing conversation when returning to ChatPage with same persona+context

**5.2 Persona Edit Page**
- Add route `/personas/:id/edit`
- Pre-populate form with existing persona data
- Reuse form components from CreatePersonaPage
- Add "Edit" button to PersonaDetailPage
- Use PUT /api/personas/{id} endpoint

**5.3 Service Edit Page**
- Add route `/services/:id/edit`
- Pre-populate form with existing service data
- Reuse form components from CreateServicePage
- Add "Edit" button to ServiceDetailPage
- Use PUT /api/services/{id} endpoint

---

## Phase 6: Core Improvements (Priority: Medium)

| # | Task | Description | Estimate |
|---|------|-------------|----------|
| 1 | Feedback Export | Export feedback as CSV and optionally PDF | 2-4 hours |
| 2 | Confirmation Dialogs | Replace native confirm() with custom modal for delete actions | 1-2 hours |
| 3 | Toast Notifications | Add react-hot-toast for success/error feedback | 1 hour |
| 4 | Error Handling | Centralized error handler with user-friendly messages | 2 hours |

### Task Details

**6.1 Feedback Export**
- Add "Export CSV" button to ServiceDetailPage
- CSV columns: Persona Name, Persona ID, Response, Error (if any)
- Optional: PDF export using jsPDF

**6.2 Confirmation Dialogs**
- Create reusable ConfirmDialog component
- Use for: Delete persona, Delete service, Clear conversation
- Show clear consequences ("This will permanently delete...")

**6.3 Toast Notifications**
- Install react-hot-toast
- Show success toast after: Create persona, Create service, Collect feedback
- Show error toast on API failures

---

## Phase 7: UX Enhancements (Priority: Low)

| # | Task | Description | Estimate |
|---|------|-------------|----------|
| 1 | Form Draft Saving | Auto-save persona/service forms to localStorage | 2 hours |
| 2 | Feedback Progress | Show progress bar during feedback collection | 2 hours |
| 3 | Messenger Page | List all conversations, allow switching between them | 3-4 hours |

### Task Details

**7.1 Form Draft Saving**
- Save form state to localStorage on every change (debounced)
- On page load, prompt to restore draft if exists
- Clear draft after successful submission

**7.2 Feedback Progress**
- Show "Collecting from X of Y personas" during broadcast
- Display completed personas as they finish
- Show which persona is currently being queried

**7.3 Messenger Page**
- List all stored conversations from localStorage
- Show: Persona name, service context preview, last message date
- Click to open conversation in ChatPage
- Delete conversation option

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
│   │   │       ├── chat.py
│   │   │       ├── services.py      # NEW
│   │   │       └── feedback.py      # NEW
│   │   ├── llm_providers/
│   │   ├── models.py
│   │   ├── persona_manager.py
│   │   └── service_manager.py       # NEW
│   ├── tests/
│   ├── data/
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   └── index.ts
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── personas/
│   │   │   ├── services/            # NEW
│   │   │   ├── chat/
│   │   │   └── forms/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx         # Functional
│   │   │   ├── PersonasPage.tsx     # Functional
│   │   │   ├── PersonaDetailPage.tsx
│   │   │   ├── CreatePersonaPage.tsx # Functional
│   │   │   ├── ServicesPage.tsx     # Functional
│   │   │   ├── ServiceDetailPage.tsx # Functional
│   │   │   ├── CreateServicePage.tsx # Functional
│   │   │   ├── ChatPage.tsx         # Functional
│   │   │   └── MessengerPage.tsx    # Placeholder
│   │   ├── types/
│   │   ├── hooks/
│   │   ├── context/
│   │   └── utils/
│   ├── specification/
│   │   ├── workplan.md
│   │   ├── functional spec.md
│   │   ├── technical spec.md
│   │   └── frontend_review.md       # NEW
│   └── package.json
```

---

## Routes Status

| Route | Page | Status |
|-------|------|--------|
| `/` | HomePage | **Functional** - Dashboard with stats |
| `/personas` | PersonasPage | **Functional** - Grid with cards |
| `/personas/new` | CreatePersonaPage | **Functional** - 5-step form |
| `/personas/:id` | PersonaDetailPage | Placeholder (needs edit) |
| `/services` | ServicesPage | **Functional** - Grid with cards |
| `/services/new` | CreateServicePage | **Functional** - Form with persona selection |
| `/services/:id` | ServiceDetailPage | **Functional** - Feedback collection |
| `/chat/:personaId` | ChatPage | **Functional** - Chat (no persistence) |
| `/messenger` | MessengerPage | Placeholder |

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

## Next Steps

1. **Start Phase 5** - Focus on conversation persistence first, then edit pages
2. Add toast notifications early (quick win, improves UX immediately)
3. Keep Phase 7 for later - nice to have but not blocking

---

**End of Workplan**
