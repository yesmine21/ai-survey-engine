# Lovable.dev Prompt: AI Survey Engine

## Project Overview
Build a full-stack web application called "AI Survey Engine" that allows users to create AI-generated personas and collect automated feedback on city services. The system is designed for Munich city services testing but should be adaptable to any context.

---

## Core Concept
The application generates realistic user personas (using AI) who can provide feedback on proposed city services. Users can chat with these personas, collect structured feedback, and analyze results to improve service design before launch.

---

## Tech Stack Requirements

### Frontend
- React with TypeScript
- Tailwind CSS for styling
- React Router for navigation
- React Hot Toast for notifications
- Modern, clean UI with cards and modals

### Backend
- FastAPI (Python)
- SQLite database
- Pydantic models for validation
- RESTful API architecture
- CORS enabled for local development

### AI Integration
- Integration with LLM API (OpenAI or similar)
- Structured JSON outputs from AI
- Context-aware conversations

---

## Database Schema

### Personas Table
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
    behavior_json TEXT,
    accessibility_json TEXT,
    identity_json TEXT,
    family_json TEXT,
    socioeconomic_json TEXT
);
```

### Services Table
```sql
CREATE TABLE services (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    prompt TEXT NOT NULL,
    status TEXT DEFAULT 'draft',
    persona_ids TEXT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### Feedback Table
```sql
CREATE TABLE feedback (
    id TEXT PRIMARY KEY,
    service_id TEXT,
    persona_id TEXT,
    question TEXT,
    response TEXT,
    reasoning TEXT,
    created_at TIMESTAMP,
    FOREIGN KEY (service_id) REFERENCES services(id),
    FOREIGN KEY (persona_id) REFERENCES personas(id)
);
```

---

## Main Features

### 1. Persona Management

#### Persona Data Model
Each persona includes:
- **Basic Info:** id, name, system_prompt
- **Demographics:** age_range (18-24, 25-34, 35-44, 45-54, 55-64, 65+), occupation, education
- **Personality:** traits (list), communication_style, decision_making_style
- **Technology:** tech_savviness (Beginner/Intermediate/Advanced), preferred_devices (list)
- **Values & Goals:** values (list), goals (list), frustrations (list), background
- **Behavior:** usage_frequency, attention_span, risk_tolerance
- **Accessibility:** accessibility_needs, assistive_technology
- **Identity:** sexual_orientation, gender_identity
- **Family:** household_type, dependents
- **Socioeconomic:** employment_status, housing_situation, income_level

#### Pages Needed:
1. **Personas List Page** (`/personas`)
   - Grid/list view of all personas
   - Filter by: age range, tech savviness
   - Search by name, occupation, or ID
   - Actions: View, Edit, Delete, Chat, View History
   - "Create New" and "Generate with AI" buttons

2. **Create Persona Page** (`/personas/new`)
   - Multi-step form (5 steps):
     - Step 1: Basic Info (name, system prompt)
     - Step 2: Demographics (age, occupation, education, identity, family, socioeconomic)
     - Step 3: Personality (traits, communication style, decision style, background)
     - Step 4: Technology & Behavior (tech level, devices, usage patterns)
     - Step 5: Review & Submit
   - Step indicator at top
   - Validation on each step
   - Form uses: text inputs, textareas, selects, tag inputs (for lists), checkboxes

3. **Generate Persona Page** (`/personas/generate`)
   - Two modes: Single or Batch
   - Single mode constraints:
     - Age range (dropdown)
     - Occupation (text input)
     - Tech savviness (dropdown)
     - Sexual orientation (dropdown with "Other" + custom input)
     - Gender identity (dropdown with "Other" + custom input)
   - Batch mode: Just number of personas (1-50)
   - Provider selector (dropdown for different LLM providers)
   - "Generate" button (shows loading state)
   - Display generated personas with cards
   - Option to view details of each

4. **Persona Detail Page** (`/personas/:id`)
   - Display all persona information in organized sections
   - Actions: Edit, Delete, Chat, View Feedback History
   - Show when created (manual vs AI-generated)
   - Sections: Demographics, Personality, Technology, Values & Goals, Behavior, Accessibility, Identity, Family, Socioeconomic

5. **Edit Persona Page** (`/personas/:id/edit`)
   - Same multi-step form as create
   - Pre-populated with existing data
   - "Save Changes" instead of "Create"

6. **Persona Feedback History** (`/personas/:id/history`)
   - List all feedback given by this persona
   - Show: service name, question, response, date
   - Filter by service
   - "View Full Conversation" button for each

### 2. Service Management

#### Service Data Model
- id, name, description, prompt (question for personas)
- status (draft/active/completed)
- persona_ids (list of selected personas)
- created_at, updated_at

#### Pages Needed:
1. **Services List Page** (`/services`)
   - Grid/list view of services
   - Filter by status (All/Draft/Active/Completed)
   - Show: name, description, number of personas, status
   - Actions: View, Edit, Delete, Collect Feedback

2. **Create Service Page** (`/services/new`)
   - Form with sections:
     - Service Details: name, description
     - Feedback Prompt: question for personas
     - Persona Selection:
       - Search box (by name, occupation, ID)
       - Filters: age range, tech level
       - "Select All" and "Deselect All" buttons
       - Scrollable list (max-height with 2-column grid)
       - Show count: "X selected"
       - Each persona shows: name, age, tech level
   - Auto-generate ID from name
   - Draft saving (localStorage)
   - "Create Service" button

3. **Edit Service Page** (`/services/:id/edit`)
   - Same form as create, pre-populated
   - "Save Changes" button

4. **Service Detail Page** (`/services/:id`)
   - Show service info
   - List assigned personas
   - Actions:
     - Collect Feedback (button)
     - Generate Summary (button)
     - Clear Feedback (button with confirmation)
     - Edit, Delete
   - Display collected feedback in expandable cards
   - Show AI-generated summary if available

5. **Feedback Collection Page** (`/services/:id/feedback`)
   - Progress indicator (X of Y personas)
   - Show each persona as card while collecting
   - Loading states with spinners
   - Display responses as they arrive
   - "Back to Service" when complete
   - Handle errors gracefully

### 3. Chat Interface

#### Chat Data Model
- Conversation history (array of messages)
- Context: service being discussed (optional)
- Response length setting

#### Pages Needed:
1. **Chat Page** (`/personas/:id/chat`)
   - Split layout:
     - Left: Persona info card (compact)
     - Right: Chat interface
   - Chat features:
     - Message history display
     - Input box at bottom
     - "Send" button
     - Optional: Service context selector
     - Optional: Response length slider
     - "Clear History" button
     - Auto-scroll to latest message
   - Message bubbles:
     - User messages: right-aligned, blue
     - Persona messages: left-aligned, gray
     - Show timestamps
   - Persona responds authentically based on their profile
   - If service context provided, persona evaluates it critically

### 4. Dashboard/Home Page (`/`)
- Welcome message
- Quick stats:
  - Total personas
  - Total services
  - Recent feedback count
- Quick actions:
  - Create persona
  - Generate persona
  - Create service
- Recent activity feed

---

## API Endpoints

### Personas
- `GET /api/personas` - Get all personas
- `POST /api/personas` - Create persona
- `GET /api/personas/:id` - Get persona by ID
- `PUT /api/personas/:id` - Update persona
- `DELETE /api/personas/:id` - Delete persona
- `POST /api/personas/generate` - Generate single persona (with constraints)
- `POST /api/personas/generate-batch` - Generate multiple personas
- `GET /api/personas/:id/feedback-history` - Get feedback history

### Services
- `GET /api/services` - Get all services
- `POST /api/services` - Create service
- `GET /api/services/:id` - Get service by ID
- `PUT /api/services/:id` - Update service
- `DELETE /api/services/:id` - Delete service
- `POST /api/services/:id/collect-feedback` - Collect feedback from all personas
- `GET /api/services/:id/feedback` - Get all feedback for service

### Feedback
- `POST /api/feedback/:service_id/summary` - Generate AI summary of feedback
- `DELETE /api/feedback/:service_id` - Clear all feedback for service

### Chat
- `POST /api/chat` - Send message to persona
  - Body: { persona_id, message, conversation_history?, service_context?, response_length? }
  - Returns: { response }

---

## UI/UX Requirements

### Design System
- **Colors:**
  - Primary: Blue (#3B82F6)
  - Success: Green (#10B981)
  - Warning: Orange (#F59E0B)
  - Error: Red (#EF4444)
  - Gray scale for text/backgrounds

- **Components:**
  - Cards with shadow and rounded corners
  - Buttons: Primary (blue), Secondary (gray), Danger (red)
  - Form inputs: Clean with focus rings
  - Dropdowns: Styled selects
  - Tag inputs: Pills with X to remove
  - Loading states: Spinners and skeleton screens
  - Toast notifications: Success/Error/Info
  - Modals: Confirmation dialogs

- **Layout:**
  - Sidebar navigation (left side, collapsible on mobile)
  - Top bar with logo and user info
  - Content area: max-width centered, padded
  - Responsive: Mobile, tablet, desktop breakpoints

### Navigation Structure
```
- Home (Dashboard)
- Personas
  - All Personas
  - Create Persona
  - Generate Persona
- Services
  - All Services
  - Create Service
- (Current persona in chat - when chatting)
```

### Key UX Features
1. **Loading States:** Show spinners/skeletons during async operations
2. **Error Handling:** Display friendly error messages with retry options
3. **Confirmation Dialogs:** For delete actions
4. **Form Validation:** Real-time with clear error messages
5. **Auto-save:** Draft saving for create forms
6. **Keyboard Shortcuts:** Enter to send in chat, Ctrl+K for search
7. **Empty States:** Friendly messages when no data exists
8. **Success Feedback:** Toast notifications for completed actions
9. **Progress Indicators:** For multi-step processes

---

## AI Integration Details

### Persona Generation
When user clicks "Generate Persona":
1. Build prompt with constraints:
```
Create a detailed, realistic user persona for a Munich city services app.
Context: Munich is the capital of Bavaria, Germany with 1.5M residents.
Requirements:
- Age range: [user input or random]
- Occupation: [user input or random]
- Tech savviness: [user input or random]
- Sexual orientation: [user input or random]
- Gender identity: [user input or random]

Generate a JSON object with ALL these fields:
{
  "name": "Full name - German surname",
  "system_prompt": "Detailed character description",
  "age_range": "25-34",
  "occupation": "Software Engineer",
  "education": "Bachelor's degree",
  "tech_savviness": "Advanced",
  "traits": ["Analytical", "Impatient"],
  "values": ["Efficiency", "Privacy"],
  "frustrations": ["Slow processes", "Unclear instructions"],
  "sexual_orientation": "Heterosexual",
  "gender_identity": "Male",
  "household_type": "Single",
  "employment_status": "Employed full-time",
  "housing_situation": "Renter",
  "income_level": "Middle"
}
```

2. Call LLM API with structured output
3. Parse JSON response
4. Save to database
5. Show generated persona to user

### Feedback Collection
When collecting feedback for a service:
1. For each assigned persona:
```
IDENTITY: You are [persona.name]
TRAITS: [persona.system_prompt]
DEMOGRAPHICS: Age [age], Job: [occupation]
PERSONALITY: [traits]
TECH SKILL: [tech_savviness]

TASK: You are evaluating: "[service.name] - [service.description]"
QUESTION: [service.prompt]

Respond authentically based on YOUR personality and frustrations.
Be critical if something doesn't work for YOU.
Do NOT be artificially polite.

Provide answer as JSON:
{
  "response": "Your detailed response",
  "reasoning": "Why you feel this way"
}
```

2. Call LLM API for each persona in parallel
3. Save responses to feedback table
4. Display results

### Chat Conversations
When user sends message to persona:
1. Build rich profile from persona data
2. Include conversation history
3. If service context provided, add critical evaluation instructions
```
IDENTITY: You are [persona.name]
CORE TRAITS: [system_prompt]
DEMOGRAPHICS: [all persona details]
FRUSTRATIONS: [frustrations list]

[If service context:]
SCENE: You are evaluating '[service_context]'
CRITICAL INSTRUCTIONS:
- React AUTHENTICALLY based on YOUR personality
- If something doesn't work for YOU, be critical
- Express frustration when appropriate
- DO NOT be artificially polite

[Else:]
SCENE: You are having a conversation.
CRITICAL INSTRUCTIONS:
- Stay true to YOUR character
- Express genuine opinions
- Disagree when appropriate
- Show impatience/skepticism if that matches your personality

HISTORY:
[Previous messages]

User: [new message]
Assistant:
```

4. Get LLM response
5. Display in chat

### Feedback Summary
When generating summary:
```
Analyze this feedback from multiple personas about "[service.name]":

[All feedback responses]

Generate a JSON summary:
{
  "pain_points": ["Issue 1", "Issue 2"],
  "positive_feedback": ["Good point 1", "Good point 2"],
  "improvement_suggestions": ["Suggestion 1", "Suggestion 2"],
  "key_themes": ["Theme 1", "Theme 2"]
}
```

---

## Special Features

### 1. Persona Selection UI (Create/Edit Service)
- Search input at top (searches name, occupation, ID)
- Two filter dropdowns side by side: Age Range and Tech Level
- Action buttons row: "Select All (X)" and "Deselect All", with count on right
- Scrollable container (max-height: 384px, border, rounded)
- Inside: 2-column grid of persona cards
- Each card: checkbox, name, "age • tech level"
- Selected cards have blue border and blue background
- If no matches: "No personas match your filters" message

### 2. Multi-step Forms
- Progress indicator showing step X of Y
- Each step has title
- "Continue" button (validates before proceeding)
- "Back" button (no validation)
- Final step: "Review" with summary, then submit
- Can't skip steps

### 3. Draft Saving (Create Service)
- Auto-save to localStorage every 2 seconds if form has content
- On page load: Check for draft
- If found: Show banner "You have a draft from [time ago]. Restore or Discard?"
- Restore: Load draft into form
- Discard: Delete from localStorage

### 4. Tag Input Component
Used for: traits, values, goals, frustrations, preferred_devices
- Input field with placeholder
- Press Enter to add tag
- Tags shown as pills with X button to remove
- Validation: no duplicates, no empty tags

### 5. Real-time Updates
- Feedback collection: Update UI as each persona responds
- Chat: Show "..." while persona is typing
- Form validation: Show errors immediately on blur

---

## Error Handling

### Display Errors For:
- Network failures: "Could not connect. Check your internet."
- API errors: Show specific error message from backend
- Validation errors: Inline below each field
- Not found: "This [persona/service] doesn't exist"
- Generation failures: "Failed to generate. Try again."

### Retry Mechanisms:
- Feedback collection: Skip failed personas, show which failed
- Chat: "Retry" button on failed messages
- Generation: "Regenerate" button

---

## Initial Data

### Sample Personas (seed database with 3-5)
1. Klaus Müller - 68, Retired Teacher, Beginner tech
2. Anna Schmidt - 28, Software Engineer, Advanced tech
3. Maria Weber - 35, Nurse, Moderate tech
4. Lukas Fischer - 22, Student, Advanced tech

### Sample Service
- Name: "Parking Permit Application"
- Description: "Digital application for residential parking permits"
- Prompt: "What features would make this service easy for you to use?"

---

## Additional Requirements

### Responsive Design
- Mobile: Stack layouts, full-width forms
- Tablet: 2-column grids where appropriate
- Desktop: Full layout with sidebar

### Performance
- Lazy load persona list if > 50 items
- Debounce search inputs (300ms)
- Cache API responses where appropriate
- Show loading states immediately

### Accessibility
- All interactive elements keyboard accessible
- ARIA labels on icons
- Focus management in modals
- Color contrast WCAG AA compliant

### SEO & Meta
- Descriptive page titles
- Meta descriptions
- OpenGraph tags for sharing

---

## Development Priorities

### Phase 1 (MVP):
1. Database setup and models
2. Basic persona CRUD
3. Manual persona creation form
4. Service CRUD
5. Basic feedback collection
6. Simple chat interface

### Phase 2:
7. AI persona generation
8. Advanced filtering/search
9. Feedback summaries
10. Draft saving
11. Feedback history

### Phase 3:
12. Enhanced chat with service context
13. Batch generation
14. Analytics/insights
15. Export features

---

## Testing Scenarios

Users should be able to:
1. ✅ Create a persona manually in under 2 minutes
2. ✅ Generate an AI persona in under 30 seconds
3. ✅ Create a service and assign 5 personas in under 1 minute
4. ✅ Collect feedback from 10 personas in under 30 seconds
5. ✅ Chat with a persona and get authentic responses
6. ✅ Filter personas by age and tech level
7. ✅ Search for personas by keyword
8. ✅ Select all personas matching criteria with one click
9. ✅ View feedback history for any persona
10. ✅ Generate AI summary of feedback

---

## Notes for Implementation

- Use TypeScript for type safety
- Implement proper error boundaries in React
- Use React Query or SWR for API state management
- Follow REST conventions for API
- Use Pydantic for backend validation
- Implement proper CORS configuration
- Add request logging for debugging
- Use environment variables for API keys
- Implement rate limiting on AI endpoints
- Add database migrations for schema changes

---

## Success Criteria

The application is successful if:
- Users can create and manage personas easily
- AI generates realistic, diverse personas
- Feedback collection is fast and reliable
- Chat conversations feel natural and authentic
- UI is intuitive and requires no documentation
- Mobile experience is fully functional
- No critical bugs in core workflows
