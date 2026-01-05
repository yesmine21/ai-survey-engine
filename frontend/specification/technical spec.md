# Technical Specification (Concise)

## 1. Stack
- React 18 + TypeScript + Vite; Tailwind CSS; React Router; HTTP via fetch (axios optional)
- react-hot-toast for notifications

## 2. Routing
| Route | Page | Description |
|-------|------|-------------|
| / | HomePage | Dashboard with stats and quick actions |
| /personas | PersonasPage | List all personas |
| /personas/new | CreatePersonaPage | Multi-step persona creation form |
| /personas/:id | PersonaDetailPage | Persona profile with actions |
| /personas/:id/edit | EditPersonaPage | Edit existing persona |
| /services | ServicesPage | List all services (table view) |
| /services/new | CreateServicePage | Service creation with persona selection |
| /services/:id | ServiceDetailPage | Service details + feedback collection |
| /services/:id/edit | EditServicePage | Edit existing service |
| /chat/:personaId | ChatPage | One-on-one chat with persona |
| /messenger | MessengerPage | Conversation history list |

## 3. API (FastAPI backend)
- POST /api/chat - Send message to persona
- CRUD /api/personas - Persona management
- CRUD /api/services - Service management
- POST /api/feedback - Broadcast feedback to multiple personas

## 4. Data Models (frontend)

```typescript
// Core entities
Persona { id, name, system_prompt, demographics, personality, technology, values, behavior }
Service { id, name, description, prompt, persona_ids, status, last_feedback, created_at, updated_at }
FeedbackItem { persona_id, persona_name, response, error }
FeedbackResponse { service_id, prompt, responses[], total_personas, successful, failed }
ChatMessage { id, sender, content, timestamp }

// Conversation storage (one per persona - WhatsApp style)
StoredConversation {
  personaId,
  personaName,
  messages: ChatMessage[],
  createdAt,
  updatedAt
}
```

## 5. State & Storage

### React State
- Local state for forms and UI
- Context for global state (if needed)

### localStorage Persistence
| Key | Purpose | Limit |
|-----|---------|-------|
| `chat-conversations` | Conversation history | 50 conversations max |
| `form_draft_*` | Auto-saved form drafts | Per form key |

### Custom Hooks
- `useConversationStorage(personaId, personaName)` - Manages conversation persistence (one per persona)
- `useFormDraft<T>(formKey)` - Auto-saves form data with debounce

## 6. Key Components

### UI Components
- `ConfirmDialog` - Reusable confirmation modal (danger/warning/info variants)
- `DraftRestorePrompt` - Prompt to restore saved form drafts
- `ErrorBoundary` - Catches React errors with friendly UI

### Form Components
- `FormField`, `TextInput`, `TextArea`, `Select`, `TagInput`, `CheckboxGroup`
- `StepIndicator` - Multi-step form progress

## 7. Messenger Page Technical Details (WhatsApp-style)

### Data Flow
1. On mount: `getAllConversations()` loads from localStorage
2. Conversations sorted by `updatedAt` (most recent first)
3. Click conversation → navigates to `/chat/{personaId}`
4. Search personas → filter list, click to navigate
5. Delete → `deleteConversation(personaId)` removes from storage

### Storage Structure (Simplified)
```json
{
  "chat-conversations": [
    {
      "personaId": "persona_1",
      "personaName": "Maria Schmidt",
      "messages": [
        { "id": "...", "sender": "user", "content": "...", "timestamp": "..." },
        { "id": "...", "sender": "persona", "content": "...", "timestamp": "..." }
      ],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T01:30:00.000Z"
    }
  ]
}
```

### Key Design Decisions
- **One conversation per persona** (no service context splitting)
- **No required context** - user includes context in message text
- **Last 10 messages** sent to API for conversation continuity
- **Keyed by personaId only** - simpler storage model

## 8. Error & Validation
- Inline form validation with error messages
- Toast notifications for API success/errors
- Friendly empty states with CTAs
- ErrorBoundary for unhandled React errors
- `errorHandler.ts` utility for consistent error handling

## 9. Testing
- Unit (helpers), Component (forms/lists), Integration (mock API)

## 10. Resolved Decisions
- Using native fetch (not axios)
- Services endpoints implemented
- No auth (single-user application)
- JSON file storage on backend (not database)
