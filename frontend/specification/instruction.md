# Frontend Implementation Plan

Step-by-step guide to implement the Munich Service Feedback Tool frontend.

---

## Phase 1: Project Setup

**Goal:** Initialize the project with all necessary dependencies.

**Tasks:**
1. Create React + TypeScript + Vite project
2. Install and configure Tailwind CSS
3. Install React Router for navigation
4. Create API client module for backend communication
5. Set up project folder structure:
   - `/src/components` - Reusable UI components
   - `/src/pages` - Page components
   - `/src/api` - API client functions
   - `/src/types` - TypeScript interfaces

---

## Phase 2: Layout & Navigation

**Goal:** Create the app shell and basic navigation.

**Tasks:**
1. Create main layout component with header and navigation
2. Set up React Router with routes for all pages
3. Create placeholder pages (Home, Personas, Services, Chat, Messenger)
4. Implement navigation links
5. Add basic responsive design

---

## Phase 3: Personas Page (Read Only)

**Goal:** Display personas from the backend.

**Tasks:**
1. Create API function to fetch personas (`GET /api/personas`)
2. Build PersonaCard component (shows name, age, occupation, traits)
3. Build PersonaList component (grid/list of cards)
4. Create Personas page with list view
5. Add persona profile modal/page with full details
6. Add loading and empty states

---

## Phase 4: Chat Page (Basic)

**Goal:** Enable one-on-one conversation with a persona.

**Tasks:**
1. Create API function for chat (`POST /api/chat`)
2. Build ChatMessage component
3. Build ChatInput component
4. Build ChatPage with message thread
5. Add persona selector (dropdown or from URL param)
6. Handle message sending and response display
7. Add typing indicator / loading state

---

## Phase 5: Personas CRUD

**Goal:** Allow creating, editing, and deleting personas.

**Tasks:**
1. Create API functions for create/update/delete
2. Build PersonaForm component (multi-section form)
3. Add "Create Persona" button and modal/page
4. Implement form validation
5. Add preview before saving
6. Implement edit functionality (pre-fill form)
7. Implement delete with confirmation dialog

---

## Phase 6: Services Page

**Goal:** Manage services and their details.

**Tasks:**
1. Create API functions for services CRUD
2. Build ServiceCard component
3. Build ServiceList component
4. Create Services page with list view
5. Build ServiceForm component (name, description, status)
6. Add create service workflow
7. Add service detail view page

---

## Phase 7: Broadcast Feedback

**Goal:** Collect feedback from multiple personas at once.

**Tasks:**
1. Create API function for feedback (`POST /api/feedback`)
2. Build PersonaSelector component (checkbox list + "Select All")
3. Add "Save & Get Feedback" flow in service creation
4. Add "Get Feedback" button on existing services
5. Build FeedbackOverview page
6. Display feedback cards (persona + their feedback)
7. Add "Chat" button per feedback to continue one-on-one

---

## Phase 8: Messenger Page

**Goal:** Track all conversations.

**Tasks:**
1. Create API for conversation history (if backend supports)
2. Build ConversationList component
3. Show recent conversations sorted by date
4. Allow resuming past conversations
5. Add search/filter functionality

---

## Phase 9: Polish

**Goal:** Improve UX and handle edge cases.

**Tasks:**
1. Add error boundaries and error messages
2. Improve loading states with skeletons
3. Add toast notifications for actions
4. Ensure responsive design on mobile
5. Add keyboard shortcuts where helpful
6. Test all workflows end-to-end

---

## Implementation Order

Start with these phases in order:
1. **Phase 1** → Get project running
2. **Phase 2** → Navigation works
3. **Phase 3** → Can see personas
4. **Phase 4** → Can chat with personas
5. **Phase 5** → Can manage personas
6. **Phase 6** → Can manage services
7. **Phase 7** → Broadcast feedback works
8. **Phase 8** → Conversation history
9. **Phase 9** → Final polish

Each phase builds on the previous. Complete one phase before moving to the next.

---

## Starting Point

Begin with **Phase 1: Project Setup**. Run these commands:

```
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install -D tailwindcss postcss autoprefixer
npm install react-router-dom
```

Then proceed to configure Tailwind and create the folder structure.
