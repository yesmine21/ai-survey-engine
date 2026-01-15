# Munich IT Feedback Tool

A full-stack web application that uses AI-powered personas to collect realistic feedback on Munich city services. Built for the Munich IT department to test and improve digital services through diverse user perspectives.

## Overview

This tool allows Munich IT staff to:
- Create and manage AI personas representing diverse Munich residents
- Collect feedback on city services from multiple personas simultaneously
- Generate AI-powered summaries of feedback trends and pain points
- Chat with individual personas for deeper insights
- Generate new personas on-demand using GPT-4

## Features

### ✅ Phase 1-3: Core Infrastructure
- FastAPI backend with RESTful API
- React + TypeScript frontend with Vite
- Persona management (CRUD operations)
- Service management system
- Form validation and error handling

### ✅ Phase 4-6: Feedback System
- Multi-persona feedback collection
- Real-time progress tracking
- Feedback storage and retrieval
- AI-powered feedback summarization
- Pain points and improvement suggestions extraction

### ✅ Phase 7-9: Enhanced Features
- 1:1 chat with individual personas
- Conversation history and context awareness
- Response length customization
- Persona profile views
- Service-persona assignment

### ✅ Phase 10: Multimodal Support
- Voice recording and transcription (OpenAI Whisper)
- Text-to-speech for persona responses
- File attachment support (images, PDFs, documents)
- Image analysis with GPT-4 Vision
- Multimodal chat interface

### ✅ Phase 11: AI Persona Generation
- GPT-4 powered persona generation
- Modal (Sauerkraut) support for German-language model
- Munich-specific demographic modeling with ethnicity support
- Batch persona generation (up to 50 at once)
- Automatic deduplication (85% similarity threshold)
- SQLite database migration for better performance
- Optional constraint-based generation (age, occupation, tech level, ethnicity)
- Bulk delete personas (card and list view)

### ✅ Additional Features
- **PDF Export**: Download feedback reports with color-coded summaries
- **CSV Import/Export**: Bulk import/export services via CSV files
- **View Persistence**: List/card view preferences saved across sessions
- **Selection Mode**: Multi-select personas for bulk operations
- **Clickable Names**: Navigate to persona details from list view
- **Ethnicity Diversity**: Full support for Munich's multicultural population

## Tech Stack

### Backend
- **Framework**: FastAPI (Python 3.12+)
- **Database**: SQLite with JSON file fallback
- **AI/LLM**:
  - OpenAI API (GPT-4, GPT-4o, Whisper, TTS-1, Vision)
  - Modal (Sauerkraut) - German LLM hosted on Modal serverless platform
- **PDF Generation**: ReportLab for feedback reports
- **File Processing**: Support for images, PDFs, and office documents

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **State Management**: React Hooks (localStorage for persistence)
- **Notifications**: React Hot Toast

## Project Structure

```
ai-survey-engine/
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── main.py              # FastAPI app & startup
│   │   │   └── routers/
│   │   │       ├── personas.py      # Persona endpoints + generation
│   │   │       ├── chat.py          # Chat endpoints
│   │   │       ├── services.py      # Service endpoints
│   │   │       ├── feedback.py      # Feedback collection
│   │   │       ├── voice.py         # Voice/TTS endpoints
│   │   │       └── attachments.py   # File upload handling
│   │   ├── llm_providers/
│   │   │   ├── factory.py           # LLM provider factory
│   │   │   ├── openai_provider.py   # OpenAI implementation
│   │   │   └── modal_provider.py    # Modal (Sauerkraut) implementation
│   │   ├── models.py                # Pydantic models
│   │   ├── database.py              # SQLite connection management
│   │   ├── persona_manager.py       # Persona CRUD with database
│   │   ├── persona_generator.py     # AI persona generation
│   │   ├── service_manager.py       # Service management
│   │   └── feedback_summarizer.py   # AI summarization
│   ├── data/
│   │   ├── input/                   # JSON storage
│   │   │   ├── personas.json
│   │   │   └── services.json
│   │   └── personas.db              # SQLite database
│   ├── migrations/
│   │   └── migrate_json_to_db.py    # Database migration script
│   └── main.py                      # Server entry point
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.tsx
│   │   │   ├── PersonasPage.tsx
│   │   │   ├── PersonaDetailPage.tsx
│   │   │   ├── CreatePersonaPage.tsx
│   │   │   ├── GeneratePersonaPage.tsx  # AI generation UI
│   │   │   ├── ServicesPage.tsx
│   │   │   ├── ServiceDetailPage.tsx
│   │   │   ├── ChatPage.tsx
│   │   │   └── MessengerPage.tsx
│   │   ├── components/
│   │   │   ├── layout/              # AppShell, Header, Sidebar
│   │   │   ├── personas/            # PersonaCard
│   │   │   ├── services/            # ServiceCard
│   │   │   ├── feedback/            # FeedbackSummaryCard
│   │   │   ├── chat/                # ChatMessage, ChatInput, VoiceRecorder
│   │   │   ├── forms/               # FormField, StepIndicator
│   │   │   └── ui/                  # ConfirmDialog, ErrorBoundary
│   │   ├── api/
│   │   │   └── client.ts            # API client functions
│   │   ├── hooks/
│   │   │   └── useConversationStorage.ts  # Chat persistence
│   │   ├── types/
│   │   │   └── index.ts             # TypeScript types
│   │   └── App.tsx                  # Main app component
│   └── package.json
│
└── README.md
```

## Installation & Setup

### Prerequisites
- Python 3.12 or higher
- Node.js 18+ and npm
- OpenAI API key (for GPT-4 models)
- Modal token (optional, for Sauerkraut German LLM)

### Backend Setup

1. **Navigate to backend directory**:
```bash
cd backend
```

2. **Create virtual environment**:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**:
```bash
pip install -r requirements.txt
```

4. **Set up environment variables**:
```bash
# Create .env file in backend directory
echo "OPENAI_API_KEY=your_api_key_here" > .env
```

5. **Run database migration** (first time only):
```bash
python3 src/migrations/migrate_json_to_db.py --overwrite
```

6. **Start the backend server**:
```bash
uvicorn main:app --reload --port 8000
# Or: python3 -m uvicorn src.api.main:app --reload --port 8000
```

Backend will be available at: http://localhost:8000

### Frontend Setup

1. **Navigate to frontend directory**:
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Start the development server**:
```bash
npm run dev
```

Frontend will be available at: http://localhost:5173

## Usage Guide

### Managing Personas

1. **View all personas**: Navigate to `/personas`
2. **Create manually**: Click "New Persona" and fill out the form
3. **Generate with AI**: Click "Generate AI Personas"
   - Choose single or batch mode
   - Optionally set constraints (age, occupation, tech level)
   - Generate up to 50 personas at once
4. **View details**: Click on any persona card
5. **Edit/Delete**: Use buttons on persona detail page

### Managing Services

1. **View services**: Navigate to `/services`
2. **Create service**: Click "New Service"
3. **Assign personas**: Edit service and select personas to test with
4. **Collect feedback**: Click "Collect Feedback" on service detail page
5. **View results**: See individual responses and AI-generated summary

### Chatting with Personas

1. **Navigate to Messenger**: Click "Messenger" in sidebar
2. **Select a persona**: Click on any persona to start chatting
3. **Send messages**: Type or use voice recording
4. **Attach files**: Upload images or documents for context
5. **Listen to responses**: Click speaker icon for text-to-speech

### Generating Personas

**Single Generation**:
```
1. Go to /personas/generate
2. Select "Single Persona" mode
3. Optionally set constraints:
   - Age range (18-24, 25-34, etc.)
   - Occupation sector
   - Tech savviness level
4. Click "Generate Persona"
```

**Batch Generation**:
```
1. Go to /personas/generate
2. Select "Batch Generation" mode
3. Choose number of personas (1-50)
4. Click "Generate Personas"
5. System automatically ensures diversity
```

## API Documentation

### Persona Endpoints

- `GET /api/personas` - List all personas
- `GET /api/personas/{id}` - Get persona by ID
- `POST /api/personas` - Create new persona
- `PUT /api/personas/{id}` - Update persona
- `DELETE /api/personas/{id}` - Delete persona
- `POST /api/personas/generate` - Generate single persona with AI
- `POST /api/personas/generate-batch` - Generate multiple personas

### Service Endpoints

- `GET /api/services` - List all services
- `GET /api/services/{id}` - Get service by ID
- `POST /api/services` - Create new service
- `PUT /api/services/{id}` - Update service
- `DELETE /api/services/{id}` - Delete service

### Feedback Endpoints

- `POST /api/feedback` - Collect feedback from personas
- `PUT /api/feedback/{service_id}` - Save feedback to service
- `DELETE /api/feedback/{service_id}` - Clear service feedback
- `POST /api/feedback/{service_id}/summary` - Generate AI summary

### Chat Endpoints

- `POST /api/chat` - Send message to persona (text-only)
- `POST /api/chat/multimodal` - Send message with attachments

### Voice Endpoints

- `POST /api/voice/transcribe` - Transcribe audio to text
- `POST /api/voice/tts` - Convert text to speech

### Attachment Endpoints

- `POST /api/attachments/process` - Process uploaded file
- `GET /api/attachments/{attachment_id}` - Get attachment metadata

## Configuration

### Response Length
Persona responses can be controlled via `response_length` parameter:
- `short`: 1-2 sentences (100 tokens max)
- `medium`: 2-3 sentences (150 tokens max)
- `long`: 3-5 sentences (500 tokens max)
- `auto`: Based on persona's attention span (200 tokens max)

### LLM Providers
Switch between providers in API calls:
```json
{
  "provider": "openai",
  "model": "gpt-4o"
}
```

Supported providers:
- **OpenAI**: `gpt-3.5-turbo`, `gpt-4-turbo`, `gpt-4o`
  - Best for: General purpose, multimodal (images), voice transcription/TTS
  - Requires: `OPENAI_API_KEY` in `.env` file

- **Modal (Sauerkraut)**: `sauerkraut`
  - Best for: German language understanding, Munich-specific context
  - Hosted on Modal serverless platform
  - Requires: Modal token and deployed Modal server (see `backend/modal_server.py`)
  - To deploy: `modal deploy backend/modal_server.py`

## Database

### SQLite Schema
```sql
CREATE TABLE personas (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    system_prompt TEXT NOT NULL,
    temperature_offset REAL DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_ai_generated BOOLEAN DEFAULT FALSE,
    generation_model TEXT,
    demographics_json TEXT,
    personality_json TEXT,
    technology_json TEXT,
    values_goals_json TEXT,
    behavior_json TEXT
);
```

### Migration
To migrate from JSON to database:
```bash
cd backend
python3 src/migrations/migrate_json_to_db.py --overwrite
```

This creates a backup at `data/input/personas.json.backup`

## Development

### Running Tests
```bash
# Backend tests
cd backend
pytest

# Frontend tests (if configured)
cd frontend
npm test
```

### Type Checking
```bash
# Backend
mypy backend/src/

# Frontend
npm run type-check
```

### Building for Production
```bash
# Frontend
cd frontend
npm run build

# Backend - use uvicorn without --reload
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Troubleshooting

**Port already in use**:
```bash
# Kill process on port 8000 (backend)
lsof -ti:8000 | xargs kill -9

# Kill process on port 5173 (frontend)
lsof -ti:5173 | xargs kill -9
```

**Database locked**:
- Close any other processes accessing the database
- Restart the backend server

**OPENAI_API_KEY not found**:
- Ensure `.env` file exists in `backend/` directory
- Check that the key is properly formatted

**Slow persona loading**:
- Database initialization is cached after first startup
- Restart backend if experiencing delays

**Generation fails**:
- Check OpenAI API key and credits
- Verify internet connection
- Check backend logs for detailed error messages

## Performance

- **Persona loading**: ~24ms with database (previously seconds with JSON)
- **Feedback collection**: Parallel execution for multiple personas
- **Database queries**: Indexed for fast lookups
- **API response time**: <100ms for most endpoints

## Contributing

This is a Munich IT internal tool. For questions or issues, contact the development team.

## License

Proprietary - Munich IT Department

## Version History

- **v1.0** (Phase 1-3): Core persona and service management
- **v1.5** (Phase 4-6): Feedback collection and summarization
- **v2.0** (Phase 7-9): Chat interface and messenger
- **v2.5** (Phase 10): Multimodal support (voice, images, files)
- **v3.0** (Phase 11): AI persona generation and database migration
