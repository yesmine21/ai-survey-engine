# Fullstack Architecture Workplan

**Project:** Munich Service Feedback Tool
**Last Updated:** 2026-01-07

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
| Phase 9: Feedback Intelligence | **Complete** | 2/2 tasks done |
| Phase 10: Voice & File Attachments | **In Progress** | 1/7 tasks done |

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

## Phase 9: Feedback Intelligence

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | AI Feedback Summarizer | DONE | Extracts pain points, positive feedback, suggestions, key themes |
| 2 | Clear Feedback Feature | DONE | Delete feedback with confirmation, clears summary too |

### Completed: 9.1 AI Feedback Summarizer

- Created `backend/src/feedback_summarizer.py` with FeedbackSummarizer class
- Uses OpenAI GPT with JSON mode for structured output
- Analyzes all persona responses and generates:
  - Pain points (common issues and concerns)
  - Positive feedback (appreciated features)
  - Improvement suggestions (actionable recommendations)
  - Key themes (recurring topics across all responses)
- Summary includes metadata: generation timestamp and model used
- Retry logic with exponential backoff for robustness
- Created `FeedbackSummaryCard` component in frontend
  - Collapsible sections for each insight category
  - Color-coded badges for different insight types
  - Displays generation metadata

### Completed: 9.2 Clear Feedback Feature

- Added DELETE endpoint: `/api/feedback/{service_id}`
- Clears all feedback responses and associated summary
- Frontend "Clear Feedback" button with confirmation dialog
- Toast notification on successful clear
- Feedback results section updates immediately after clear

### Backend Endpoints Added (Phase 9)

| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/feedback/{service_id} | GET | Retrieve stored feedback for a service |
| /api/feedback/{service_id} | PUT | Save feedback results to service |
| /api/feedback/{service_id} | DELETE | Clear all feedback and summary |
| /api/feedback/{service_id}/summary | POST | Generate AI summary from feedback |

### Files Created (Phase 9)

- `backend/src/feedback_summarizer.py` - AI-powered feedback analysis
- `frontend/src/components/feedback/FeedbackSummaryCard.tsx` - Summary display component
- `frontend/src/components/feedback/index.ts` - Feedback components barrel export

### Files Updated (Phase 9)

- `backend/src/api/routers/feedback.py` - Added summary and clear endpoints
- `backend/src/service_manager.py` - Added feedback persistence methods
- `backend/src/models.py` - Added FeedbackSummary model
- `frontend/src/api/client.ts` - Added summary and clear API methods
- `frontend/src/pages/ServiceDetailPage.tsx` - Integrated summary card and clear button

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
│   │   │       ├── services.py
│   │   │       └── feedback.py
│   │   ├── llm_providers/
│   │   │   ├── base.py
│   │   │   ├── openai_provider.py
│   │   │   ├── ollama_provider.py
│   │   │   └── factory.py
│   │   ├── utils/
│   │   │   └── prompt_builder.py
│   │   ├── models.py
│   │   ├── persona_manager.py
│   │   ├── service_manager.py
│   │   └── feedback_summarizer.py   # Phase 9
│   ├── tests/
│   ├── data/
│   │   ├── input/
│   │   │   ├── personas.json
│   │   │   ├── services.json
│   │   │   └── survey.json
│   │   └── output/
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
│   │   │   ├── services/
│   │   │   ├── chat/
│   │   │   ├── feedback/            # Phase 9
│   │   │   │   ├── FeedbackSummaryCard.tsx
│   │   │   │   └── index.ts
│   │   │   ├── forms/
│   │   │   └── ui/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── PersonasPage.tsx
│   │   │   ├── PersonaDetailPage.tsx
│   │   │   ├── CreatePersonaPage.tsx
│   │   │   ├── EditPersonaPage.tsx
│   │   │   ├── ServicesPage.tsx
│   │   │   ├── ServiceDetailPage.tsx
│   │   │   ├── CreateServicePage.tsx
│   │   │   ├── EditServicePage.tsx
│   │   │   ├── ChatPage.tsx
│   │   │   └── MessengerPage.tsx
│   │   ├── types/
│   │   ├── hooks/
│   │   │   ├── useConversationStorage.ts
│   │   │   ├── useFormDraft.ts
│   │   │   └── index.ts
│   │   ├── context/
│   │   └── utils/
│   │       └── errorHandler.ts
│   ├── specification/
│   │   ├── workplan.md
│   │   ├── functional spec.md
│   │   ├── technical spec.md
│   │   └── frontend_review.md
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

## Phase 10: Voice & File Attachments

**Goal:** Enable voice recording, text-to-speech, and file attachments in persona chat conversations for Munich IT Department.

**User Requirements:**
- Voice input: Record audio → Transcribe to text using OpenAI Whisper → Editable before sending
- Voice output: Text-to-speech responses from personas using OpenAI TTS
- File attachments: Support images (PNG, JPG, GIF) and documents (PDF, DOCX, TXT)
- Storage: Temporary processing only - files processed immediately and discarded

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Backend Foundation | ✅ Done | Voice & file APIs, LLM provider extensions, document processing |
| 2 | Frontend Types & API Client | ✅ Done | Extend types for attachments, add voice/file API methods |
| 3 | Voice Recording Feature | ✅ Done | MediaRecorder API, Whisper transcription |
| 4 | File Attachment Feature | ✅ Done | File upload, validation, image/document processing |
| 5 | Message Display Updates | ✅ Done | Show attachments in messages, TTS playback |
| 6 | Chat Integration | ✅ Done | Multimodal chat endpoint, conversation storage |
| 7 | Error Handling & Polish | ✅ Done | Browser compatibility, validation, loading states |

### 10.1 Backend Foundation

**Dependencies to Add:**
- python-docx (DOCX extraction), PyPDF2 (PDF extraction), Pillow (image processing), python-multipart (file uploads)

**New Files:**
- `backend/src/utils/document_processor.py` - Extract text from PDF/DOCX
- `backend/src/api/routers/voice.py` - Transcription and TTS endpoints
- `backend/src/api/routers/attachments.py` - File upload endpoint

**Files to Modify:**
- `backend/src/models.py` - Add Attachment, Transcription, TTS models
- `backend/src/llm_providers/base.py` - Add transcribe_audio(), text_to_speech(), analyze_image(), get_multimodal_feedback()
- `backend/src/llm_providers/openai_provider.py` - Implement Whisper, TTS, GPT-4V vision
- `backend/src/llm_providers/ollama_provider.py` - Implement LLaVA vision (audio/TTS not supported)
- `backend/src/api/routers/chat.py` - Add /api/chat/multimodal endpoint
- `backend/src/api/main.py` - Register new routers

### 10.2 Frontend Types & API Client

**Files to Modify:**
- `frontend/src/types/index.ts` - Add Attachment interface, extend ChatMessage with attachments/audioUrl
- `frontend/src/api/client.ts` - Add voiceApi (transcribe, tts), attachmentsApi (upload), extend chatApi

### 10.3 Voice Recording Feature

**New Files:**
- `frontend/src/hooks/useVoiceRecorder.ts` - MediaRecorder API integration
- `frontend/src/components/chat/VoiceRecorder.tsx` - Mic button, recording UI

**Flow:** Click mic → Record → Stop → Upload to /api/voice/transcribe → Insert text in ChatInput → User edits → Send

### 10.4 File Attachment Feature

**New Files:**
- `frontend/src/hooks/useFileUpload.ts` - File upload and validation
- `frontend/src/utils/fileUtils.ts` - Validation, formatting utilities
- `frontend/src/components/chat/FileAttachment.tsx` - Attachment button
- `frontend/src/components/chat/AttachmentPreview.tsx` - Preview before sending

**Flow:** Select file → Validate → Upload to /api/attachments/upload → Show preview → Send with message → LLM analyzes

**Processing:**
- Images: Generate 200x200 thumbnail, extract dimensions
- PDF/DOCX: Extract text, get page count
- TXT: Direct UTF-8 read

### 10.5 Message Display Updates

**New Files:**
- `frontend/src/components/chat/MessageAttachments.tsx` - Display images/documents in messages
- `frontend/src/components/chat/AudioPlayer.tsx` - TTS playback UI

**Files to Modify:**
- `frontend/src/components/chat/ChatMessage.tsx` - Render attachments, add "Listen" button for TTS
- `frontend/src/components/chat/ChatInput.tsx` - Add VoiceRecorder and FileAttachment buttons

**Features:**
- Image thumbnails with lightbox for full view
- Document icons with filename
- TTS generation on click, cached for instant replay
- LRU cache: Keep last 20 TTS audio clips

### 10.6 Chat Integration

**Files to Modify:**
- `frontend/src/pages/ChatPage.tsx` - Handle attachments in messages, call multimodal endpoint
- `frontend/src/hooks/useConversationStorage.ts` - Store attachment metadata and cached TTS audio

**Storage Strategy:**
- Store: Thumbnails (~20KB), extracted text (~1KB), metadata, cached TTS audio
- Don't store: Full images, original documents, raw audio recordings
- Migration: Add attachments/audioUrl fields to existing messages (backward compatible)

### 10.7 Error Handling & Polish

**Features:**
- Browser compatibility checks (MediaRecorder API)
- Graceful degradation for unsupported browsers
- File validation (size <10MB, type whitelist)
- Clear error messages with retry options
- Loading states for all async operations
- Drag-and-drop file upload
- Mobile-responsive design

### Backend Endpoints Added (Phase 10)

| Endpoint | Method | Description |
|----------|--------|-------------|
| /api/voice/transcribe | POST | Transcribe audio using Whisper |
| /api/voice/tts | POST | Convert text to speech |
| /api/attachments/upload | POST | Upload and process files |
| /api/chat/multimodal | POST | Chat with attachments and optional TTS |

### Files Created (Phase 10)

**Backend:**
- `backend/src/utils/document_processor.py`
- `backend/src/api/routers/voice.py`
- `backend/src/api/routers/attachments.py`

**Frontend:**
- `frontend/src/hooks/useVoiceRecorder.ts`
- `frontend/src/hooks/useFileUpload.ts`
- `frontend/src/utils/fileUtils.ts`
- `frontend/src/components/chat/VoiceRecorder.tsx`
- `frontend/src/components/chat/FileAttachment.tsx`
- `frontend/src/components/chat/AttachmentPreview.tsx`
- `frontend/src/components/chat/MessageAttachments.tsx`
- `frontend/src/components/chat/AudioPlayer.tsx`

### Files Updated (Phase 10)

**Backend:**
- `backend/requirements.txt` - Added dependencies
- `backend/src/models.py` - Added multimodal models
- `backend/src/llm_providers/base.py` - Added abstract methods
- `backend/src/llm_providers/openai_provider.py` - Implemented Whisper/TTS/Vision
- `backend/src/llm_providers/ollama_provider.py` - Implemented vision
- `backend/src/api/routers/chat.py` - Added multimodal endpoint
- `backend/src/api/main.py` - Registered routers

**Frontend:**
- `frontend/src/types/index.ts` - Extended types
- `frontend/src/api/client.ts` - Added API methods
- `frontend/src/components/chat/ChatInput.tsx` - Added voice/file buttons
- `frontend/src/components/chat/ChatMessage.tsx` - Added attachments/TTS
- `frontend/src/pages/ChatPage.tsx` - Multimodal chat handling
- `frontend/src/hooks/useConversationStorage.ts` - Store attachments/audio

---

## Next Steps

**Current Phase: Phase 10 - Voice & File Attachments (Pending)**

Possible future enhancements:
1. User authentication and multi-user support
2. Database migration (from JSON files to PostgreSQL/SQLite)
3. Search and filtering for personas/services/conversations
4. Batch operations (delete multiple, export all)
5. Persona comparison view
6. Dark mode theme support
7. Compare summaries across different feedback rounds
8. Export summary as PDF report
9. Multi-language support (German/English toggle)

---

### Files Created/Updated in Phase 9

- `backend/src/feedback_summarizer.py` - FeedbackSummarizer class with AI analysis
- `frontend/src/components/feedback/FeedbackSummaryCard.tsx` - Summary display component
- `frontend/src/components/feedback/index.ts` - Barrel export
- `backend/src/api/routers/feedback.py` - Added GET, PUT, DELETE, and summary endpoints
- `backend/src/models.py` - Added FeedbackSummary model with pain_points, positive_feedback, suggestions, themes
- `frontend/src/api/client.ts` - Added generateSummary, getFeedback, saveFeedback, clearFeedback methods
- `frontend/src/pages/ServiceDetailPage.tsx` - Integrated summary generation and clear functionality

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

## Phase 11: Random Persona Generation with Database Migration

**Goal:** Enable AI-powered random persona generation for Munich IT staff, with database migration to support scalability and concurrent operations.

**User Requirements:**
- AI generates diverse personas (GPT creates demographics, traits, backgrounds, etc.)
- On-demand generation by Munich IT staff via UI
- Support for hundreds of personas
- Purpose: Increase feedback diversity, reduce bias, enable testing

**Critical Decision:** Migrate to SQLite database first (current JSON cannot handle concurrent generation)

| # | Task | Status | Notes |
|---|------|--------|-------|
| 1 | Create database setup | Pending | Add SQLite connection management |
| 2 | Create migration script | Pending | Transfer existing personas from JSON |
| 3 | Update PersonaManager | Pending | Replace file I/O with database queries |
| 4 | Test migration | Pending | Verify data integrity, test CRUD |
| 5 | Create persona generator | Pending | GPT-4 prompts for diverse personas |
| 6 | Add generation API endpoints | Pending | `/generate` and `/generate-batch` |
| 7 | Create generation UI | Pending | Frontend page with constraints |
| 8 | Add deduplication logic | Pending | Prevent similar personas (85% threshold) |

### 11.1 Database Migration (Tasks 1-4)

**New Files:**
- `backend/src/database.py` - SQLite connection and session management
- `backend/src/migrations/migrate_json_to_db.py` - One-time migration script

**Files to Modify:**
- `backend/src/persona_manager.py` - Replace file I/O with database queries (keep API identical)

**Database Schema:**
```sql
CREATE TABLE personas (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    system_prompt TEXT NOT NULL,
    temperature_offset REAL DEFAULT 0.0,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    is_ai_generated BOOLEAN DEFAULT FALSE,
    generation_model TEXT,
    demographics_json TEXT,
    personality_json TEXT,
    technology_json TEXT,
    values_goals_json TEXT,
    behavior_json TEXT
);
```

**Migration Strategy:**
1. Create SQLite database alongside JSON
2. Backup `personas.json` → `personas.json.backup`
3. Import all existing personas to database
4. Update PersonaManager to use database
5. Zero downtime - API unchanged

### 11.2 AI Persona Generation (Tasks 5-8)

**New Files:**
- `backend/src/persona_generator.py` - PersonaGenerator class with GPT-4 integration
- `frontend/src/pages/GeneratePersonaPage.tsx` - UI for persona generation

**Files to Modify:**
- `backend/src/api/routers/personas.py` - Add `POST /api/personas/generate` and `/generate-batch`

**Generation Strategy:**
- Model: GPT-4 for quality
- Validation: Pydantic model validation
- Deduplication: 85% similarity threshold
- Munich-specific context in prompts

**API Endpoints:**
- `POST /api/personas/generate` - Single persona with constraints
- `POST /api/personas/generate-batch` - Multiple personas

---

**End of Workplan**

