# Munich IT Feedback Tool - Technical Specification

**Version:** 1.0  
**Date:** 2 January 2026  
**Project:** AI Persona Feedback & Chat System  
**Target:** Munich IT Department

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Overview](#2-system-overview)
3. [Functional Requirements](#3-functional-requirements)
4. [System Architecture](#4-system-architecture)
5. [Data Models](#5-data-models)
6. [API Specification](#6-api-specification)
7. [Frontend Requirements](#7-frontend-requirements)
8. [Technology Stack](#8-technology-stack)
9. [Implementation Phases](#9-implementation-phases)
10. [Success Criteria](#10-success-criteria)

---

## 1. Executive Summary

### 1.1 Project Goal
Transform the existing CLI-based survey tool into a full-stack web application enabling Munich IT staff to create, manage, and interact with AI personas for service feedback simulation.

### 1.2 Key Capabilities
- **Persona Management:** CRUD operations via web interface
- **Interactive Chat:** Real-time conversations with AI personas
- **Multi-LLM Support:** OpenAI (cloud) and Llama (local) providers
- **Bilingual Support:** German and English interfaces
- **Privacy-First:** Option to run entirely locally using Ollama

### 1.3 Target Users
- Munich IT staff (service designers, product managers, administrators)
- Non-technical users requiring no coding skills
- German-speaking primary audience

---

## 2. System Overview

### 2.1 Current State
- ✅ CLI-based survey tool with OpenAI integration
- ✅ Fixed multiple-choice surveys with JSON configuration
- ✅ Multi-persona parallel execution
- ✅ CSV and Markdown report generation
- ✅ Type-safe models with Pydantic v2
- ✅ Full test coverage (pytest, mypy)

### 2.2 Target State
- 🎯 Web-based interface (React frontend)
- 🎯 RESTful API backend (FastAPI)
- 🎯 Interactive persona chat functionality
- 🎯 Form-based persona creation (no JSON editing)
- 🎯 Support for multiple LLM providers
- 🎯 Freeform service feedback (not just surveys)
- 🎯 Natural language responses (not JSON-structured)

### 2.3 Gap Analysis

| Feature | Current | Required | Priority |
|---------|---------|----------|----------|
| User Interface | CLI | Web (React) | P0 |
| Persona Input | Manual JSON | Web Form | P0 |
| LLM Providers | OpenAI only | OpenAI + Llama | P0 |
| Interaction Mode | Fixed surveys | Chat + Surveys | P0 |
| Response Format | JSON structured | Natural text | P0 |
| Language | English | German + English | P1 |
| Persona Fields | Basic (4 fields) | Enriched (15+ fields) | P1 |

---

## 3. Functional Requirements

### 3.1 Persona Management

#### FR-1: View Personas
- **Description:** Display list of all available personas
- **Input:** None
- **Output:** Grid/list view with persona cards showing name, avatar, brief description
- **Acceptance Criteria:**
  - All personas loaded from storage displayed
  - Search/filter by tags or name
  - Visual indicators for language (DE/EN)

#### FR-2: Create Persona
- **Description:** Create new persona via guided form
- **Input:** Multi-step form with demographics, background, personality traits
- **Output:** New persona saved to storage, visible in persona list
- **Acceptance Criteria:**
  - Form validation for required fields
  - Auto-generate persona ID from name
  - Preview persona before saving
  - Support German and English personas

#### FR-3: Edit Persona
- **Description:** Modify existing persona attributes
- **Input:** Persona ID, updated fields
- **Output:** Persona updated in storage
- **Acceptance Criteria:**
  - Load existing persona data into form
  - Validate changes before saving
  - Cannot change persona ID (immutable)

#### FR-4: Delete Persona
- **Description:** Remove persona from system
- **Input:** Persona ID
- **Output:** Persona removed from storage
- **Acceptance Criteria:**
  - Confirmation dialog before deletion
  - Cannot delete if persona has active conversations

#### FR-5: View Persona Details
- **Description:** Display complete persona profile
- **Input:** Persona ID
- **Output:** Full persona information including backstory, constraints, example responses
- **Acceptance Criteria:**
  - All fields displayed in readable format
  - Option to edit or delete from detail view
  - Show persona statistics (chat count, last used)

### 3.2 Chat Functionality

#### FR-6: Start Conversation
- **Description:** Initiate chat with selected persona
- **Input:** Persona ID, optional initial message
- **Output:** New conversation created, conversation ID returned
- **Acceptance Criteria:**
  - Conversation history initialized
  - Persona context loaded (system prompt)
  - Real-time response from LLM

#### FR-7: Send Message
- **Description:** Send user message to persona and receive response
- **Input:** Conversation ID, user message text
- **Output:** Persona response in natural language
- **Acceptance Criteria:**
  - Response stays in character (persona personality)
  - Response in correct language (German for German personas)
  - Conversation history maintained
  - Response time < 10 seconds

#### FR-8: View Conversation History
- **Description:** Display complete conversation between user and persona
- **Input:** Conversation ID
- **Output:** List of messages with timestamps
- **Acceptance Criteria:**
  - Messages displayed in chronological order
  - Clear visual distinction between user and persona messages
  - Auto-scroll to latest message

#### FR-9: Export Conversation
- **Description:** Save conversation for documentation
- **Input:** Conversation ID, format (PDF/Markdown/CSV)
- **Output:** Downloaded file with conversation transcript
- **Acceptance Criteria:**
  - Includes persona name and conversation metadata
  - Formatted for readability
  - Timestamp for each message

### 3.3 LLM Provider Management

#### FR-10: List Available Providers
- **Description:** Show configured LLM providers and their models
- **Input:** None
- **Output:** List of providers (OpenAI, Ollama) with available models
- **Acceptance Criteria:**
  - Detect if Ollama is running locally
  - Show OpenAI API status (authenticated or not)
  - Display available models per provider

#### FR-11: Select Provider
- **Description:** Choose LLM provider for chat session
- **Input:** Provider name (openai/ollama), model name
- **Output:** Provider activated for subsequent conversations
- **Acceptance Criteria:**
  - Provider switch without losing conversation context
  - Validation that provider is available
  - Display cost estimate (for OpenAI) or "Free (Local)" for Ollama

#### FR-12: Provider Health Check
- **Description:** Verify provider connectivity and availability
- **Input:** Provider name
- **Output:** Status (online/offline), latency, error messages if any
- **Acceptance Criteria:**
  - Test API connectivity
  - Check authentication (for OpenAI)
  - Check model availability

---

## 4. System Architecture

### 4.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  Frontend (React)                       │
│                  Port: 3000                             │
│  - Persona List/Grid                                    │
│  - Persona Form (Create/Edit)                           │
│  - Chat Interface                                       │
│  - Provider Selector                                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     │ HTTP/REST + WebSocket (optional)
                     │
┌────────────────────▼────────────────────────────────────┐
│              Backend API (FastAPI)                      │
│              Port: 8000                                 │
│  ┌──────────────────────────────────────────────┐      │
│  │  API Routers                                 │      │
│  │  - /api/personas (CRUD)                      │      │
│  │  - /api/chat (Messages)                      │      │
│  │  - /api/providers (LLM Management)           │      │
│  └──────────────────────────────────────────────┘      │
│  ┌──────────────────────────────────────────────┐      │
│  │  Business Logic                              │      │
│  │  - PersonaManager (CRUD operations)          │      │
│  │  - ChatEngine (Conversation management)      │      │
│  │  - LLMProviderFactory (Provider selection)   │      │
│  └──────────────────────────────────────────────┘      │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼────────┐      ┌─────────▼─────────┐
│  OpenAI API    │      │  Ollama (Local)   │
│  (External)    │      │  Port: 11434      │
│  - GPT-3.5     │      │  - Llama 2        │
│  - GPT-4       │      │  - Llama 3.1      │
└────────────────┘      └───────────────────┘
```

### 4.2 Component Descriptions

#### Frontend Layer
- **Technology:** React 18+ with TypeScript
- **Responsibilities:**
  - User interface rendering
  - Form validation and submission
  - Real-time chat updates
  - State management (React Query)
  - Routing (React Router)

#### API Layer
- **Technology:** FastAPI with Pydantic v2
- **Responsibilities:**
  - Request validation
  - Authentication/authorization (future)
  - Route handling
  - Error handling and logging
  - API documentation (auto-generated)

#### Business Logic Layer
- **PersonaManager:**
  - CRUD operations for personas
  - JSON file persistence (Phase 1)
  - Database persistence (Phase 2+)
  - Validation and duplicate detection

- **ChatEngine:**
  - Conversation lifecycle management
  - Message history tracking
  - Context window management
  - Provider integration

- **LLMProviderFactory:**
  - Abstract provider interface
  - Provider instantiation
  - Configuration management
  - Fallback logic

#### LLM Provider Layer
- **OpenAIProvider:**
  - OpenAI API integration
  - Retry logic and error handling
  - Cost tracking
  - Rate limiting

- **OllamaProvider:**
  - Local Ollama API integration
  - Model selection
  - Streaming support (optional)
  - Performance monitoring

### 4.3 Data Flow

#### Persona Creation Flow
1. User fills form in React frontend
2. Frontend validates input and sends POST to `/api/personas`
3. API validates request with Pydantic model
4. PersonaManager checks for duplicate ID
5. Persona saved to storage (JSON/database)
6. Response with created persona returned to frontend
7. Frontend updates persona list

#### Chat Message Flow
1. User types message in chat interface
2. Frontend sends POST to `/api/chat` with persona_id and message
3. ChatEngine retrieves conversation history
4. LLMProviderFactory creates/retrieves provider instance
5. Provider formats request with system prompt + conversation history
6. LLM generates response
7. Response added to conversation history
8. Response returned to frontend and displayed

---

## 5. Data Models

### 5.1 Persona Model (Enriched)

#### Current Fields (4)
- `id` (string) - Unique identifier
- `name` (string) - Display name
- `system_prompt` (string) - LLM instruction
- `temperature_offset` (float) - Temperature adjustment

#### New Fields Required (11)
- `age_range` (string) - e.g., "35-45", "65+"
- `location` (string) - e.g., "Schwabing, Munich"
- `occupation` (string) - e.g., "Retired Teacher"
- `backstory` (string) - 2-3 sentence background
- `tone` (array of strings) - e.g., ["direct", "impatient", "casual"]
- `constraints` (object) - Accessibility needs, preferences
  - `time_poor` (boolean)
  - `mobile_first` (boolean)
  - `tech_literacy` (string) - "low", "medium", "high"
  - `accessibility_needs` (array) - e.g., ["large_text", "screen_reader"]
  - `prefers_german` (boolean)
- `example_response` (string) - Sample response for few-shot learning
- `language` (string) - "en" or "de"
- `avatar_url` (string, optional) - Path to avatar image
- `tags` (array of strings) - e.g., ["senior", "commuter", "expat"]

#### Validation Rules
- `id`: Required, unique, alphanumeric + underscore
- `name`: Required, 2-100 characters
- `age_range`: Optional, format "XX-YY" or "XX+"
- `tone`: Minimum 1 value, maximum 5 values
- `language`: Must be "en" or "de"
- `temperature_offset`: Range -0.5 to +0.5

### 5.2 Chat Message Model

#### Fields
- `role` (string) - "user" or "assistant"
- `content` (string) - Message text
- `timestamp` (datetime) - When message was sent

#### Example
```
{
  "role": "user",
  "content": "We're launching a new online appointment system.",
  "timestamp": "2026-01-02T14:30:00Z"
}
```

### 5.3 Conversation Model

#### Fields
- `conversation_id` (string) - Unique identifier
- `persona_id` (string) - Associated persona
- `messages` (array) - List of Message objects
- `provider` (string) - LLM provider used
- `model` (string) - Specific model used
- `created_at` (datetime) - Conversation start time
- `updated_at` (datetime) - Last message time

### 5.4 Provider Configuration Model

#### Fields
- `name` (string) - "openai" or "ollama"
- `models` (array) - Available models for this provider
- `status` (string) - "online", "offline", "error"
- `base_url` (string, optional) - For Ollama
- `api_key` (string, optional) - For OpenAI
- `default_model` (string) - Default model selection

---

## 6. API Specification

### 6.1 Base Configuration

**Base URL:** `http://localhost:8000/api`  
**Content-Type:** `application/json`  
**Authentication:** None (Phase 1), JWT (Phase 2+)

### 6.2 Persona Endpoints

#### GET /api/personas
**Description:** Retrieve all personas  
**Parameters:** 
- `language` (query, optional) - Filter by language ("en", "de")
- `tags` (query, optional) - Filter by tags (comma-separated)

**Response:** `200 OK`
```json
[
  {
    "id": "munich_commuter",
    "name": "Sabine - München Pendlerin",
    "age_range": "35-45",
    "language": "de",
    "tags": ["commuter", "time-sensitive"],
    ...
  }
]
```

#### GET /api/personas/{persona_id}
**Description:** Retrieve single persona by ID  
**Parameters:** `persona_id` (path, required)

**Response:** `200 OK`
```json
{
  "id": "munich_commuter",
  "name": "Sabine - München Pendlerin",
  "backstory": "Sabine commutes 45 minutes daily...",
  ...
}
```

**Error:** `404 Not Found` if persona doesn't exist

#### POST /api/personas
**Description:** Create new persona  
**Request Body:** Complete Persona object

**Response:** `201 Created`
```json
{
  "id": "new_persona_id",
  "name": "New Persona",
  ...
}
```

**Errors:**
- `400 Bad Request` - Validation error
- `409 Conflict` - Persona ID already exists

#### PUT /api/personas/{persona_id}
**Description:** Update existing persona  
**Parameters:** `persona_id` (path, required)  
**Request Body:** Complete Persona object

**Response:** `200 OK` with updated persona

**Errors:**
- `400 Bad Request` - Validation error
- `404 Not Found` - Persona doesn't exist

#### DELETE /api/personas/{persona_id}
**Description:** Delete persona  
**Parameters:** `persona_id` (path, required)

**Response:** `204 No Content`

**Error:** `404 Not Found` if persona doesn't exist

### 6.3 Chat Endpoints

#### POST /api/chat
**Description:** Send message to persona and get response

**Request Body:**
```json
{
  "persona_id": "munich_commuter",
  "message": "What do you think about our new service?",
  "conversation_id": "optional_existing_conversation_id"
}
```

**Response:** `200 OK`
```json
{
  "conversation_id": "munich_commuter_1704204000",
  "response": "Honestly, if it takes more than 3 clicks, I'm out...",
  "persona_name": "Sabine - München Pendlerin",
  "model_used": "gpt-3.5-turbo",
  "timestamp": "2026-01-02T14:30:00Z"
}
```

**Errors:**
- `404 Not Found` - Persona doesn't exist
- `503 Service Unavailable` - LLM provider error

#### GET /api/chat/history/{conversation_id}
**Description:** Retrieve conversation history

**Response:** `200 OK`
```json
{
  "conversation_id": "munich_commuter_1704204000",
  "persona_id": "munich_commuter",
  "messages": [
    {
      "role": "user",
      "content": "What do you think about our new service?",
      "timestamp": "2026-01-02T14:30:00Z"
    },
    {
      "role": "assistant",
      "content": "Honestly, if it takes more than 3 clicks...",
      "timestamp": "2026-01-02T14:30:05Z"
    }
  ],
  "created_at": "2026-01-02T14:30:00Z",
  "updated_at": "2026-01-02T14:30:05Z"
}
```

#### DELETE /api/chat/history/{conversation_id}
**Description:** Clear conversation history  
**Response:** `204 No Content`

### 6.4 Provider Endpoints

#### GET /api/providers
**Description:** List available LLM providers and their status

**Response:** `200 OK`
```json
{
  "providers": [
    {
      "name": "openai",
      "status": "online",
      "models": ["gpt-3.5-turbo", "gpt-4", "gpt-4o-mini"],
      "default_model": "gpt-3.5-turbo",
      "cost_estimate": "$0.002 per message"
    },
    {
      "name": "ollama",
      "status": "offline",
      "models": [],
      "default_model": null,
      "cost_estimate": "Free (local)"
    }
  ],
  "active_provider": "openai",
  "active_model": "gpt-3.5-turbo"
}
```

#### POST /api/providers/set
**Description:** Set active provider and model

**Request Body:**
```json
{
  "provider": "ollama",
  "model": "llama2:7b"
}
```

**Response:** `200 OK`
```json
{
  "provider": "ollama",
  "model": "llama2:7b",
  "status": "active"
}
```

**Errors:**
- `400 Bad Request` - Invalid provider or model
- `503 Service Unavailable` - Provider not available

#### GET /api/providers/{provider_name}/health
**Description:** Check provider health status  
**Response:** `200 OK` if healthy, `503 Service Unavailable` if not

---

## 7. Frontend Requirements

### 7.1 Pages/Views

#### Home Page
- Welcome message and system overview
- Quick actions: "Create Persona", "Start Chat", "View Personas"
- Recent conversations list
- System status (LLM providers online/offline)

#### Personas Page
- Grid/list view of all personas
- Search bar (by name, tags, language)
- Filter options (language, tags)
- Sort options (name, recently used, created date)
- Create button (opens persona form)
- Click persona card to view details

#### Persona Detail Page
- Full persona information display
- Edit button (opens persona form)
- Delete button (with confirmation)
- "Start Chat" button
- Recent conversations with this persona

#### Persona Form (Create/Edit)
- Multi-step wizard or single scrollable form
- Sections:
  1. Basic Information (name, age_range, location, occupation)
  2. Background & Personality (backstory, tone)
  3. Constraints & Preferences (time_poor, tech_literacy, language)
  4. Technical Settings (system_prompt, temperature_offset, example_response)
- Field validation with helpful error messages
- Live preview of persona
- Save/Cancel buttons

#### Chat Page
- Persona selector dropdown
- Provider/model selector
- Chat window with message history
- Message input field with send button
- Clear conversation button
- Export conversation button
- Timestamp for each message
- Typing indicator while waiting for response
- Error handling (display error messages)

### 7.2 UI Components

#### PersonaCard
- Avatar image
- Persona name
- Brief description or backstory preview
- Language badge (DE/EN)
- Tags (visual chips/badges)
- Quick action buttons (Chat, Edit, Delete)

#### ChatMessage
- User vs assistant visual distinction
- Message content
- Timestamp
- Avatar (persona avatar for assistant messages)

#### ProviderSelector
- Dropdown with available providers
- Model dropdown (changes based on provider)
- Status indicator (green/red dot)
- Cost estimate display

#### ConversationHistory
- Scrollable message list
- Auto-scroll to bottom on new message
- Load more (pagination) if conversation is long
- Clear button at top

### 7.3 User Experience Requirements

#### Responsiveness
- Desktop-first design (1920x1080 primary)
- Support tablet (iPad) landscape mode
- Mobile responsive (optional Phase 2)

#### Performance
- Persona list loads in < 500ms
- Chat response displays in < 10 seconds
- Smooth scrolling (no janky animations)
- Optimistic UI updates (show user message immediately)

#### Accessibility
- Keyboard navigation support
- ARIA labels for screen readers
- High contrast mode support
- Minimum font size 14px
- Focus indicators on interactive elements

#### Language Support
- German UI strings (primary)
- English UI strings (secondary)
- Language toggle in settings
- Persona responses respect persona language setting

---

## 8. Technology Stack

### 8.1 Backend

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Framework** | FastAPI | 0.109+ | REST API framework |
| **Language** | Python | 3.12 | Core language |
| **Validation** | Pydantic | 2.0+ | Data validation |
| **LLM - Cloud** | OpenAI SDK | 1.0+ | OpenAI API client |
| **LLM - Local** | Ollama + requests | Latest | Local Llama integration |
| **Testing** | pytest | 8.0+ | Unit/integration tests |
| **Type Checking** | mypy | 1.8+ | Static type analysis |
| **Server** | Uvicorn | 0.27+ | ASGI server |
| **Storage** | JSON files → SQLite | - | Persona persistence |

### 8.2 Frontend

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| **Framework** | React | 18.2+ | UI framework |
| **Language** | TypeScript | 5.0+ | Type safety |
| **State Management** | React Query | 5.0+ | Server state |
| **HTTP Client** | Axios | 1.6+ | API requests |
| **Routing** | React Router | 6.20+ | Client-side routing |
| **UI Library** | Material-UI or Tailwind | Latest | Components/styling |
| **Build Tool** | Vite | 5.0+ | Development server |
| **Forms** | React Hook Form | 7.0+ | Form management |
| **Validation** | Zod | 3.0+ | Schema validation |

### 8.3 Infrastructure

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **LLM Local Runtime** | Ollama | Run Llama models locally |
| **Development** | Docker Compose (optional) | Local environment setup |
| **API Documentation** | OpenAPI/Swagger | Auto-generated from FastAPI |
| **Version Control** | Git | Source control |

### 8.4 Development Tools

- **IDE:** VS Code with Python + TypeScript extensions
- **Linting:** ruff (Python), ESLint (TypeScript)
- **Formatting:** black (Python), Prettier (TypeScript)
- **Package Managers:** pip/poetry (Python), npm/yarn (JavaScript)

---

## 9. Implementation Phases

### 9.1 Phase 1: Backend Foundation (Weeks 1-2)

#### Week 1: Core Backend
**Objectives:**
- Enrich Persona data model
- Create LLM provider abstraction
- Implement OpenAI and Ollama providers
- Create provider factory

**Deliverables:**
- Updated `Persona` model with 15 fields
- Abstract `LLMProvider` base class
- `OpenAIProvider` implementation (refactored from existing)
- `OllamaProvider` implementation (new)
- `LLMProviderFactory` class
- Unit tests for providers

**Estimated Effort:** 20-24 hours

#### Week 2: API Layer
**Objectives:**
- Setup FastAPI project structure
- Implement PersonaManager (CRUD logic)
- Create REST API endpoints for personas
- Implement ChatEngine
- Create REST API endpoints for chat

**Deliverables:**
- FastAPI app with CORS configuration
- `/api/personas` endpoints (GET, POST, PUT, DELETE)
- `/api/chat` endpoints (POST, GET history)
- `/api/providers` endpoints (GET, POST set)
- PersonaManager with JSON file storage
- ChatEngine with conversation management
- API documentation (auto-generated at `/docs`)
- Integration tests for all endpoints

**Estimated Effort:** 24-28 hours

**Phase 1 Total:** 44-52 hours (2 weeks)

### 9.2 Phase 2: Frontend & Integration (Weeks 3-4)

#### Week 3: React Setup & Personas
**Objectives:**
- Initialize React + TypeScript project
- Setup API client and state management
- Build persona management UI
- Implement persona CRUD operations

**Deliverables:**
- React project with Vite
- Axios API client with React Query hooks
- `PersonaList` component (grid view)
- `PersonaCard` component
- `PersonaForm` component (create/edit)
- `PersonaDetail` page
- Search and filter functionality
- Form validation with error messages

**Estimated Effort:** 24-28 hours

#### Week 4: Chat Interface
**Objectives:**
- Build chat UI components
- Implement real-time messaging
- Add provider selection
- Polish UI/UX

**Deliverables:**
- `ChatPage` layout
- `ChatWindow` component
- `MessageBubble` component
- `ProviderSelector` component
- Message sending/receiving functionality
- Conversation history display
- Export conversation feature
- Loading states and error handling
- Responsive design
- UI styling and polish

**Estimated Effort:** 24-28 hours

**Phase 2 Total:** 48-56 hours (2 weeks)

### 9.3 Phase 3: Polish & Deploy (Week 5)

**Objectives:**
- German language support (i18n)
- Comprehensive error handling
- Performance optimization
- Documentation
- Deployment preparation

**Deliverables:**
- German translations for UI strings
- Error boundaries and user-friendly error messages
- Loading states for all async operations
- User guide documentation
- API documentation
- Deployment scripts
- Docker configuration (optional)

**Estimated Effort:** 20-24 hours

### 9.4 Total Implementation Time

| Phase | Duration | Effort | Completion |
|-------|----------|--------|------------|
| Phase 1 | 2 weeks | 44-52 hours | Week 2 |
| Phase 2 | 2 weeks | 48-56 hours | Week 4 |
| Phase 3 | 1 week | 20-24 hours | Week 5 |
| **Total** | **5 weeks** | **112-132 hours** | **End Week 5** |

---

## 10. Success Criteria

### 10.1 Phase 1 Success Criteria (Backend)

- [ ] FastAPI server runs on `http://localhost:8000`
- [ ] All API endpoints functional and tested
- [ ] Can create, read, update, delete personas via API
- [ ] Can send chat messages and receive persona responses
- [ ] Both OpenAI and Ollama providers working
- [ ] Provider switching without data loss
- [ ] API response times < 500ms (excluding LLM calls)
- [ ] 90%+ test coverage for backend
- [ ] API documentation accessible at `/docs`
- [ ] Zero mypy type errors

### 10.2 Phase 2 Success Criteria (Frontend)

- [ ] React app runs on `http://localhost:3000`
- [ ] Can view list of all personas
- [ ] Can create new persona via form
- [ ] Can edit existing persona
- [ ] Can delete persona with confirmation
- [ ] Can select persona and initiate chat
- [ ] Can send messages and receive responses
- [ ] Can switch between OpenAI and Ollama providers
- [ ] Conversation history persists during session
- [ ] Can export conversation
- [ ] No console errors in browser
- [ ] Responsive design works on desktop and tablet
- [ ] Loading states visible for all async operations

### 10.3 End-to-End Success Criteria

- [ ] Non-technical user can create persona without coding
- [ ] Staff can chat with persona and get in-character responses
- [ ] German personas respond in German
- [ ] System works offline with Ollama (no internet required)
- [ ] Chat response time < 10 seconds
- [ ] Can switch providers mid-conversation
- [ ] Personas maintain consistent personality across conversations
- [ ] UI is intuitive (no training required)
- [ ] System stable (no crashes during testing)
- [ ] All core features documented

### 10.4 Quality Criteria

**Performance:**
- API response time < 500ms (excluding LLM)
- LLM response time < 10 seconds
- Frontend bundle size < 1MB (gzipped)
- Time to interactive < 3 seconds

**Reliability:**
- 99% uptime during business hours
- Graceful error handling (no crashes)
- Automatic retry on LLM failures
- Data persistence (no lost conversations)

**Usability:**
- User completes persona creation in < 5 minutes
- User initiates chat in < 3 clicks from home page
- Zero training required for basic usage
- Error messages helpful and actionable

**Security:**
- API keys stored in environment variables (not code)
- Input validation on all endpoints
- CORS properly configured
- No sensitive data in browser console

---

## 11. Open Questions & Decisions Needed

### 11.1 For Munich IT Team

1. **Hosting Infrastructure**
   - Where will this be deployed? (Munich IT servers, cloud, local machines)
   - What are the hardware specifications available?

2. **User Authentication**
   - Single-user tool or multi-user with login?
   - If multi-user, what authentication system? (LDAP, OAuth, custom)

3. **Data Privacy**
   - Is local-only LLM (Ollama) required from day 1?
   - Can we use OpenAI API for development/testing?
   - What data can be sent to external APIs?

4. **Initial Personas**
   - How many personas should be created initially? (5-10 recommended)
   - Who will define persona characteristics? (UX team, stakeholders)
   - Should we provide persona templates?

5. **Language Priority**
   - Primary language: German or English?
   - Should all UI elements be bilingual?
   - Should personas support both languages?

6. **Budget**
   - Any budget for OpenAI API usage? (estimate $10-30 for development)
   - Budget for hosting/infrastructure?

### 11.2 Technical Decisions

1. **Storage**
   - Phase 1: JSON files sufficient? → Yes
   - Phase 2: When to migrate to SQLite/PostgreSQL? → Based on scale

2. **UI Framework**
   - Material-UI (pre-built components, faster) or Tailwind CSS (custom design)?
   - Recommendation: Material-UI for speed

3. **Real-time Communication**
   - WebSockets needed immediately or HTTP polling acceptable?
   - Recommendation: HTTP for Phase 1, WebSockets Phase 2+ if needed

4. **Deployment**
   - Docker containers or native installation?
   - Recommendation: Docker for easier deployment

5. **Ollama Models**
   - Which Llama model to use? (Llama 2 7B, Llama 3.1 8B, other?)
   - Recommendation: Llama 3.1 8B for better quality

---

## 12. Risk Assessment

### 12.1 Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| OpenAI API costs too high | Medium | High | Prioritize Ollama, set usage limits |
| Llama quality insufficient | Medium | Medium | Test multiple models, fine-tune if needed |
| M2 MacBook too slow for Llama | Low | Medium | Use smaller models (7B vs 13B) |
| Browser compatibility issues | Low | Low | Test on Chrome, Firefox, Safari |
| API rate limiting | Low | Medium | Implement retry logic, caching |

### 12.2 Process Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Scope creep (feature requests) | High | Medium | Strict phase planning, defer to Phase 3+ |
| Unclear requirements | Medium | High | Weekly stakeholder demos, iterative feedback |
| Timeline slippage | Medium | Medium | Weekly progress tracking, buffer time |
| Staff don't create good personas | Medium | High | Provide templates, examples, training |

### 12.3 User Adoption Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| UI too complex for non-technical users | Medium | High | User testing, simplified workflows |
| German responses feel unnatural | Medium | High | Native speaker testing, prompt tuning |
| Personas don't reflect reality | Medium | High | Real user research, validation |
| Staff prefer existing manual methods | Low | Medium | Demonstrate time savings, ease of use |

---

## 13. Appendix

### 13.1 Glossary

- **Persona:** AI character with defined personality, background, and constraints
- **LLM:** Large Language Model (e.g., GPT-3.5, Llama 2)
- **Provider:** Service that hosts/runs LLM (OpenAI, Ollama)
- **Ollama:** Local LLM runtime for running Llama models
- **System Prompt:** Instructions that define persona behavior
- **Temperature:** LLM parameter controlling response randomness
- **Few-shot Learning:** Providing examples to guide LLM responses

### 13.2 References

- **FastAPI Documentation:** https://fastapi.tiangolo.com/
- **React Documentation:** https://react.dev/
- **Ollama Documentation:** https://ollama.ai/
- **OpenAI API Documentation:** https://platform.openai.com/docs/
- **Pydantic Documentation:** https://docs.pydantic.dev/

### 13.3 Document Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-02 | AI Agent | Initial specification document |

---

**End of Technical Specification**
