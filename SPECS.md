# Munich Service Feedback Tool - Specification

**Client:** Munich IT Department
**Version:** 1.0
**Date:** 2026-01-02

---

## 1. Overview

**Purpose:** A tool for Munich IT workers to get instant feedback on city services from AI personas representing diverse citizen demographics.

**Workflow:**
1. IT worker describes a service (free text)
2. System sends to selected personas
3. Each persona provides feedback from their perspective
4. IT worker reviews feedback and identifies issues

---

## 2. Features

### Persona Management
- Create, view, update, delete personas
- Filter by category, search by name

### Chat
- Interactive conversation with a single persona
- Maintain conversation history
- Select LLM provider (OpenAI or Ollama)

### Service Feedback
- Get feedback from multiple personas at once
- Structured output: concerns, suggestions, sentiment
- Summary of common issues across demographics

---

## 3. Personas Example

| Persona | Category | Key Traits |
|---------|----------|------------|
| Hans, 72 | Elderly | Low tech, German only, prefers in-person |
| Lena, 22 | Student | Tech-savvy, mobile-first, impatient |
| Yusuf, 29 | Immigrant | English speaker, new to German bureaucracy |
| Thomas, 45 | Disabled | Visually impaired, uses screen reader |
| Fatima, 38 | Parent | Time-poor, needs quick mobile solutions |

---

## 4. Architecture

```
Frontend (React) → REST API (FastAPI) → LLM Providers (OpenAI / Ollama)
```

### LLM Provider System
- Abstract base class defining interface
- Factory pattern for provider creation
- Implementations: OpenAIProvider, OllamaProvider

---

## 5. API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/personas | List personas |
| POST | /api/personas | Create persona |
| PUT | /api/personas/{id} | Update persona |
| DELETE | /api/personas/{id} | Delete persona |
| POST | /api/chat | Send message to persona |
| POST | /api/feedback | Get feedback from personas |
| GET | /api/providers | List LLM providers |

---

## 6. Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, TypeScript, Tailwind CSS |
| Backend | FastAPI, Python, Pydantic |
| LLM Cloud | OpenAI (gpt-4o-mini) |
| LLM Local | Ollama (llama3) |
| Storage | JSON (Phase 1), SQLite (Phase 2) |

---

## 7. Implementation Phases

**Phase 1 - Backend (2 weeks)**
- Data models, LLM providers, REST API, tests

**Phase 2 - Frontend (2 weeks)**
- Personas page, Chat page, Feedback page

**Phase 3 - Polish (1 week)**
- Error handling, responsive design, deployment

---

## 8. Future Enhancements

| Feature | Description |
|---------|-------------|
| **Feedback History** | Save past feedback sessions, compare over time |
| **Service Versioning** | Compare feedback between v1 and v2 of a service |
| **Export Reports** | PDF/CSV export of feedback reports |
| **Persona Templates** | Pre-built templates for common demographics |
| **Analytics Dashboard** | Trends, most common concerns, improvement tracking |
| **Bulk Testing** | Test multiple services in one batch |
| **API Integration** | External tools can request feedback via API |
| **Offline Mode** | Full functionality with Ollama, no internet needed |
| **Feedback Scoring** | Quantitative scores (1-10) alongside qualitative feedback |
| **Auto Language** | Detect service language, respond appropriately |

---

## 9. Additional Persona Ideas

| Persona | Category | Represents |
|---------|----------|------------|
| Klaus, 58 | Business Owner | Local shop owners, need B2B efficiency |
| Julia, 34 | Commuter | Lives outside Munich, mobile-first |
| Ahmed, 41 | Low Income | Limited data plan, uses library computers |
| Maria, 68 | Senior Immigrant | Italian, 40 years in Munich, prefers phone |
| Sophie, 28 | Young Professional | High income, expects premium UX |

---

## 10. Open Questions

| Question | Status |
|----------|--------|
| Hosting environment? | Open |
| Authentication required? | Open |
| German-only or multilingual UI? | Open |
| Save feedback to database? | Open |
| Max personas per feedback request? | Open |

---

**End of Specification**
