from dotenv import load_dotenv
load_dotenv()  # Load .env file


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api.routers import personas, chat, services, feedback, voice, attachments, persona_feedback
from src.database import init_database

app = FastAPI(
    title="AI Survey Engine API",
    description="API for managing personas and surveys with multimodal support",
    version="1.0.0"
)

# Initialize database once at startup
@app.on_event("startup")
async def startup_event():
    """Initialize database on application startup."""
    init_database()
    print("Database initialized")
# Include the persona router
app.include_router(personas.router, prefix="/api", tags=["Personas"])
# Include the chat router
app.include_router(chat.router, prefix="/api", tags=["Chat"])
# Include the services router
app.include_router(services.router, prefix="/api", tags=["Services"])
# Include the feedback router
app.include_router(feedback.router, prefix="/api", tags=["Feedback"])
# Include the voice router (Phase 10: Voice & File Attachments)
app.include_router(voice.router, prefix="/api", tags=["Voice"])
# Include the attachments router (Phase 10: Voice & File Attachments)
app.include_router(attachments.router, prefix="/api", tags=["Attachments"])
# Include the persona feedback router
app.include_router(persona_feedback.router, prefix="/api", tags=["Persona Feedback"])

# CORS - allows frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, PUT, DELETE)
    allow_headers=["*"],  # Allow all headers
)

# Basic endpoint to test if API is running
@app.get("/")
def root():
    return {"message": "AI Survey Engine API", "status": "running"}

@app.get("/health")
def health():
    return {"status": "healthy"}