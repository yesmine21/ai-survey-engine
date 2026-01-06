# Fullstack Architecture Workplan

**Project:** Munich Service Feedback Tool
**Last Updated:** 2026-01-06

---

## Progress Overview

| Phase | Status | Progress |
|-------|--------|----------|
| Phase 1: Project Setup | **Complete** | 6/6 tasks done |
| Phase 2: Core Frontend | **Complete** | 3/3 tasks done |
| Phase 3: Backend + Services | **Complete** | 4/4 tasks done |
| Phase 4: Dashboard & Status | **Complete** | 3/3 tasks done |
| Phase 5: Critical Fixes | **Complete** | 3/3 tasks done |
| Phase 6: Core Improvements | **Complete** | 4/4 tasks done |
| Phase 7: UX Enhancements | **Complete** | 3/3 tasks done |
| Phase 8: Persona Realism | **Complete** | 2/2 tasks done |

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

## Phase 5: Critical Fixes

### Completed Tasks

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Conversation Persistence | DONE | `useConversationStorage` hook saves to localStorage, 50 conversation limit |
| 2 | Persona Edit Page | DONE | Route `/personas/:id/edit`, 5-step form pre-populated with data |
| 3 | Service Edit Page | DONE | Route `/services/:id/edit`, form pre-populated with data |

### Files Created

- `src/hooks/useConversationStorage.ts` - Persistence hook with conversation management
- `src/hooks/index.ts` - Hooks barrel export
- `src/pages/EditPersonaPage.tsx` - Full edit form reusing CreatePersonaPage patterns
- `src/pages/EditServicePage.tsx` - Full edit form reusing CreateServicePage patterns

### Files Updated

- `src/pages/ChatPage.tsx` - Integrated persistence hook, added Clear button
- `src/pages/PersonaDetailPage.tsx` - Now fully functional with all persona details
- `src/pages/ServiceDetailPage.tsx` - Added Edit link in header

---

## Phase 6: Core Improvements (Priority: Medium)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Feedback Export | DONE | CSV export with download button on ServiceDetailPage |
| 2 | Confirmation Dialogs | DONE | Reusable ConfirmDialog component with variants |
| 3 | Toast Notifications | DONE | react-hot-toast with success/error toasts |
| 4 | Error Handling | DONE | ErrorBoundary + errorHandler utility |

### Completed: 6.1 Feedback Export

- Added `exportFeedbackToCSV` utility function to ServiceDetailPage
- Export button appears in Feedback Results header
- CSV includes: Service name, Prompt, Export date, Persona Name, Persona ID, Response, Error
- Proper CSV escaping for commas, quotes, and newlines

### Completed: 6.2 Confirmation Dialogs

- Created `ConfirmDialog` component in `src/components/ui/`
- Supports 3 variants: danger (red), warning (yellow), info (blue)
- Features: Escape key to close, click backdrop to close, focus management
- Replaced native `confirm()` in:
  - PersonaDetailPage (delete persona)
  - ServiceDetailPage (delete service)
  - ChatPage (clear conversation)

### Completed: 6.3 Toast Notifications

- Installed `react-hot-toast` package
- Added `Toaster` provider to App.tsx with custom styling
- Success toasts on: Create/Edit/Delete persona, Create/Edit/Delete service, Collect feedback
- Error toasts on all API failures

### Completed: 6.4 Error Handling

- Created `src/utils/errorHandler.ts` with:
  - `getErrorMessage()` - User-friendly messages from errors
  - `categorizeError()` - Categorize by type (network, validation, server, etc.)
  - `handleError()` - Unified error handling with toast support
  - HTTP status code message mapping (400, 401, 403, 404, 500, etc.)
- Created `ErrorBoundary` component in `src/components/ui/`
  - Catches unhandled React errors
  - Shows friendly error UI with "Try again" and "Refresh page" buttons
  - Shows error details in development mode
- Wrapped Routes in App.tsx with ErrorBoundary

---

## Phase 7: UX Enhancements (Priority: Low)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Form Draft Saving | DONE | useFormDraft hook + DraftRestorePrompt component |
| 2 | Feedback Progress | DONE | Progress bar + live results during collection |
| 3 | Messenger Page | DONE | Full conversation list with Continue/Delete actions |

### Completed: 7.1 Form Draft Saving

- Created `useFormDraft<T>` hook in `src/hooks/useFormDraft.ts`
  - Debounced auto-save to localStorage (1 second)
  - Checks for existing draft on mount
  - Returns: saveDraft, loadDraft, clearDraft, dismissRestorePrompt
- Created `DraftRestorePrompt` component in `src/components/ui/`
  - Shows when unsaved draft is found
  - "Restore draft" and "Start fresh" buttons
  - Shows relative time since save ("5 minutes ago")
- Updated `CreatePersonaPage` with draft functionality
- Updated `CreateServicePage` with draft functionality
- Drafts cleared on successful form submission

### Completed: 7.2 Feedback Progress

- Added `broadcastWithProgress` method to feedbackApi
  - Calls each persona individually via chat API
  - Provides progress callbacks: `onProgress` and `onPersonaComplete`
- Updated `ServiceDetailPage` with progress UI:
  - Progress bar showing X of Y personas completed
  - Percentage display
  - Current persona being queried indicator
  - Live results panel showing responses as they arrive
  - Success (green) and error (red) indicators for each response
  - Scrollable container for many responses

### Completed: 7.3 Messenger Page

- Fully implemented `MessengerPage` with:
  - List of all stored conversations sorted by last updated
  - Persona avatar with initial letter
  - Persona name and service name display
  - Last message preview (truncated to 100 chars)
  - Relative date formatting (Today time, Yesterday, weekday, or date)
  - Message count per conversation
  - "Continue Chat" link that preserves service context
  - Delete button with confirmation dialog
  - Empty state with call-to-action to browse personas

---

## Phase 8: Persona Realism

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Enhanced Prompt Builder | DONE | Rich prompts from all persona attributes |
| 2 | Munich Context | DONE | Personas know they are Munich residents helping IT dept |

### Completed: 8.1 Enhanced Prompt Builder

- Created `backend/src/utils/prompt_builder.py` with PromptBuilder class
- Builds rich system prompts (4000+ chars) from all persona attributes:
  - Identity (name, age, occupation, education)
  - Background story
  - Personality traits and communication style
  - Values and goals
  - Frustrations
  - Technology relationship
  - Roleplay instructions
- Updated OpenAI provider to use PromptBuilder
- Personas now respond with distinct voices and personal anecdotes

### Completed: 8.2 Munich Context

- Added Munich IT Department context to all persona prompts
- Personas now know they are:
  - Real residents of Munich, Germany
  - Invited by IT-Referat der Landeshauptstadt München for feedback
  - Helping improve city services that affect their daily life
- Added Munich-specific life context:
  - City services: MVV, Bürgerbüro, KVR
  - Local references: Marienplatz, Englischer Garten, U-Bahn/S-Bahn
  - Common frustrations: bureaucracy, Termin booking, German-only forms
- Enhanced roleplay instructions for authentic responses
- Increased max_tokens to 500 for more detailed responses
- Adjusted length guidance to be less restrictive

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
│   │   ├── utils/                     # NEW
│   │   │   └── prompt_builder.py      # NEW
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
│   │   │   ├── PersonaDetailPage.tsx # Functional
│   │   │   ├── CreatePersonaPage.tsx # Functional
│   │   │   ├── EditPersonaPage.tsx  # Functional (NEW)
│   │   │   ├── ServicesPage.tsx     # Functional
│   │   │   ├── ServiceDetailPage.tsx # Functional
│   │   │   ├── CreateServicePage.tsx # Functional
│   │   │   ├── EditServicePage.tsx  # Functional (NEW)
│   │   │   ├── ChatPage.tsx         # Functional (with persistence)
│   │   │   └── MessengerPage.tsx    # Functional (NEW)
│   │   ├── types/
│   │   ├── hooks/
│   │   │   ├── useConversationStorage.ts
│   │   │   ├── useFormDraft.ts           # NEW
│   │   │   └── index.ts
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
| `/personas/:id` | PersonaDetailPage | **Functional** - Full details + Edit/Delete |
| `/personas/:id/edit` | EditPersonaPage | **Functional** - 5-step edit form |
| `/services` | ServicesPage | **Functional** - Grid with cards |
| `/services/new` | CreateServicePage | **Functional** - Form with persona selection |
| `/services/:id` | ServiceDetailPage | **Functional** - Feedback collection + Edit/Delete |
| `/services/:id/edit` | EditServicePage | **Functional** - Edit form |
| `/chat/:personaId` | ChatPage | **Functional** - Chat with persistence |
| `/messenger` | MessengerPage | **Functional** - Conversation list with actions |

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

**All planned phases complete!**

Possible future enhancements:
1. User authentication and multi-user support
2. Database migration (from JSON files to PostgreSQL/SQLite)
3. Search and filtering for personas/services/conversations
4. Batch operations (delete multiple, export all)
5. Analytics dashboard with feedback insights
6. Persona comparison view
7. Dark mode theme support

---

### Files Created/Updated in Phase 7

- `src/hooks/useFormDraft.ts` - Form draft persistence hook
- `src/hooks/index.ts` - Added useFormDraft export
- `src/components/ui/DraftRestorePrompt.tsx` - Draft restore prompt UI
- `src/components/ui/index.ts` - Added DraftRestorePrompt export
- `src/pages/CreatePersonaPage.tsx` - Added draft saving
- `src/pages/CreateServicePage.tsx` - Added draft saving
- `src/api/client.ts` - Added broadcastWithProgress with callbacks
- `src/api/index.ts` - Added FeedbackProgressCallback export
- `src/pages/ServiceDetailPage.tsx` - Added progress bar and live results UI
- `src/pages/MessengerPage.tsx` - Full implementation with conversation list

---

**End of Workplan**
