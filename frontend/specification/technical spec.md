# Technical Specification (Concise)

## 1. Stack
- React 18 + TypeScript + Vite; Tailwind CSS; React Router; HTTP via fetch (axios optional)

## 2. Routing
- /, /personas, /services, /services/:id, /feedback/:serviceId, /chat/:personaId, /messenger

## 3. API (FastAPI backend)
- POST /api/chat
- CRUD /api/personas
- (Optional) CRUD /api/services

## 4. Data Models (frontend)
- Persona { id, name, demographics, personality, technology, values, behavior }
- Service { id, name, description, status, createdAt, updatedAt }
- FeedbackItem { personaId, serviceId, content, createdAt }
- ChatMessage { id, personaId, serviceId?, sender, text, createdAt }

## 5. State & Storage
- Local state for forms; Context for selected service/persona and conversations
- Cache personas/services in memory; lightweight persistence in localStorage

## 6. Error & Validation
- Inline form validation; toast for API errors; friendly empty states

## 7. Testing
- Unit (helpers), Component (forms/lists), Integration (mock API)

## 8. Open Decisions
- fetch vs axios
- Whether to add services endpoints now or later
- Any auth needs (currently none)

