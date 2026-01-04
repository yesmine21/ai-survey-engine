# E2E Test Plan - Frontend-Backend Connection

## Overview
This document outlines the E2E test plan for verifying the frontend-backend integration of the Munich Service Feedback Tool.

---

## Prerequisites

### Backend Running
```bash
cd backend
source ../venv/bin/activate
uvicorn src.api.main:app --reload --port 8000
```

### Frontend Running
```bash
cd frontend
npm run dev
# → http://localhost:5173
```

---

## Manual E2E Tests

### Test 1: Personas List API
**Endpoint:** `GET /api/personas`

**Direct Backend Test:**
```bash
curl -s http://localhost:8000/api/personas | jq
```

**Through Vite Proxy:**
```bash
curl -s http://localhost:5173/api/personas | jq
```

**Expected Result:** JSON array of persona objects

**Verification:**
- [ ] Returns HTTP 200
- [ ] Returns array with persona objects
- [ ] Each persona has: id, name, system_prompt, demographics, personality, technology, values_and_goals, behavior

---

### Test 2: Single Persona API
**Endpoint:** `GET /api/personas/{id}`

**Test:**
```bash
curl -s http://localhost:8000/api/personas/busy_parent | jq
```

**Expected Result:** Single persona object

---

### Test 3: Chat API
**Endpoint:** `POST /api/chat`

**Test:**
```bash
curl -s -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "persona_id": "busy_parent",
    "question": "What do you think about this new service?",
    "service_context": "A mobile app for city services"
  }' | jq
```

**Expected Result:** Chat response with persona_id, question, and response

---

### Test 4: Frontend UI Integration

**Steps:**
1. Open browser to http://localhost:5173/personas
2. Verify loading spinner appears briefly
3. Verify persona cards display correctly
4. Verify each card shows:
   - Avatar with initials
   - Name and role
   - Age range and occupation
   - Tech savviness badge
   - Usage frequency badge
   - Communication style badge
   - Personality traits
   - Preferred devices

**Verification:**
- [ ] No console errors
- [ ] Data matches backend response
- [ ] Cards are clickable (link to detail page)

---

## Error Handling Tests

### Test 5: Backend Down
1. Stop the backend server
2. Refresh http://localhost:5173/personas
3. Verify error message displays: "Failed to load personas. Please check if the backend is running."

### Test 6: Invalid Persona ID
```bash
curl -s http://localhost:8000/api/personas/nonexistent
```
**Expected:** HTTP 404 with error detail

---

## Test Results Log

| Date | Test | Result | Notes |
|------|------|--------|-------|
| 2026-01-04 | Personas List API | PASS | Returns 2 personas |
| 2026-01-04 | Vite Proxy | PASS | Frontend proxy works |

---

## Future Automation

Consider adding:
- Playwright or Cypress for browser automation
- Vitest for component testing
- MSW (Mock Service Worker) for API mocking in tests

---

**End of E2E Test Plan**
