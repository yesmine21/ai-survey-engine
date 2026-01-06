## Functional specification ##

## 0. Introduction

The main purpose of this project is to develop a full-stack application for the Munich IT department. When the IT department begins requirement gathering for a new public service or updates an existing one, they need to collect feedback from end users to ensure the new service aligns with user expectations and needs.

The core idea is to simulate end users through AI Personas. This provides valuable insights to the IT department before starting development or service integration.

Each persona is configured based on specific demographic characteristics and requirements, representing different user types the service will serve.

## 1. Functional Overview

The application provides an intuitive UI for IT workers to systematically gather feedback from AI personas on public services. This enables efficient requirement validation before development starts. 

## 2. Key Definitions

- **Persona**: An AI-simulated user representing a specific demographic or user type. Each persona has defined characteristics including demographics, personality traits, technology preferences, values, and behavioral patterns. Personas provide contextual feedback based on these attributes.

- **Service**: A public service being developed or updated by the Munich IT department. Services are presented to personas for feedback collection and evaluation.

- **Feedback**: Response from a persona about a service. Can be collected in two modes: broadcast (all personas at once) or individual (one-on-one conversation).

- **Conversation**: A one-on-one chat session between an IT worker and a specific persona to explore feedback in more depth or clarify requirements.

- **Feedback Summary**: An AI-generated analysis of all persona feedback for a service. Contains pain points, positive feedback, improvement suggestions, and key themes extracted from responses.

## 3. Application Pages

- **Home Page**: Landing page that introduces the application and provides quick navigation to main workflows.
- **Personas Page**: Displays all available AI personas with their characteristics. Allows users to view persona details and create new personas.
- **Services Page**: Lists all public services. Enables users to create new services, view service details, and start feedback collection.
- **Chat Page**: Real-time conversation interface for one-on-one messaging with a specific persona. Can be accessed with or without service context.
- **Feedback Overview Page**: Displays aggregated feedback from all personas for a specific service in a structured format with filtering and export options.
- **Messenger Page**: Shows list of all ongoing and past conversations with different personas, sorted by recency or persona name.

## 4. Personas Page

**List View:**
- Displays all available personas in a list or card format
- Each persona shows: Name, Age, Occupation, Key Traits
- Actions: View Profile, Start Chat, Select for Feedback

**Persona Profile:**
- Full persona details: Demographics, Personality, Technology Profile, Values, Behavioral Patterns
- Actions: Start Chat, Edit, Delete

**Create Persona Workflow:**
1. Worker navigates to Personas page
2. Clicks "+" button to create new persona
3. Multi-step form appears with sections:
   - Demographics (age range, occupation, education)
   - Personality traits and communication style
   - Technology preferences and experience level
   - Values, goals, and motivations
   - Behavioral patterns (usage frequency, attention span, risk tolerance)
4. Worker fills in each section with persona details
5. Clicks "Generate Persona" button
6. Preview window displays the new persona overview with all configured attributes
7. Worker can:
   - Click "Add" to confirm and save the persona
   - Click "Cancel" to discard and return to form
8. Confirmed personas appear in the personas list immediately

## 5. Services Page

### Services List View
- Displays all created services in a list or card format
- Each service shows: Name, Description, Date Created, Number of Personas Surveyed
- Actions available per service:
  - View service details
  - Get feedback (if not yet gathered)
  - View feedback results (if feedback already exists)
  - Edit service
  - Delete service

### Create Service Workflow

**Option 1: Save Only (Add Service)**
1. Worker clicks "Create New Service" button
2. Service creation form appears with fields:
   - Service Name (required)
   - Description/Requirements (required)
   - Target Users (optional description)
   - Status (Draft/Active)
3. Worker fills in service details
4. Worker clicks "Save" button
5. Service is saved and added to Services list
6. Worker returns to Services list view

**Option 2: Save and Get Feedback Immediately**
1. (Steps 1-3 same as Option 1)
2. Worker clicks "Save & Get Feedback" button
3. System saves the service
4. Persona selection dialog appears
5. Worker can:
   - Select "All Personas" to survey every available persona, OR
   - Manually select specific personas from a checklist
6. Worker clicks "Generate Feedback" button
7. System sends service to selected personas
8. Personas generate contextual feedback
9. Once all responses received, system navigates to Feedback Overview page

### Service Details & Feedback Page

When worker clicks on a saved service from the Services list:
1. Service overview page displays:
   - Service Name and full Description
   - Creation date
   - Last modified date
   - Status
2. If feedback has NOT been gathered:
   - "Get Feedback" button is prominently displayed
   - Clicking it opens persona selection dialog
   - Worker can select personas or "All Personas"
   - After selection, feedback generation begins
   - Upon completion, shows Feedback Overview
3. If feedback HAS been gathered:
   - Feedback results are displayed directly (see Feedback Overview section)
   - "Generate Summary" button creates AI-powered analysis of all responses
   - Summary displays pain points, positive feedback, suggestions, and key themes
   - "Clear Feedback" button removes all feedback and summary (with confirmation)
   - "Get Updated Feedback" button allows re-surveying with same or different personas

## 6. Feedback Collection Modes

### Broadcast Mode (All-at-Once)
Worker creates a service with a detailed description/prompt, submits it to all personas simultaneously, and receives structured feedback from each persona. Useful for quick validation and comprehensive perspectives.

### One-on-One Mode
Worker engages in a live chat conversation with a specific persona to explore feedback in depth, ask follow-up questions, and discuss specific aspects of the service. 

### Broadcast Mode Workflow

1. IT worker navigates to Services page
2. Clicks "Create New Service" button OR selects existing service and clicks "Get Feedback"
3. If creating new service:
   - Form appears with fields: Service Name, Description, Status
   - Worker fills in service details
   - Worker clicks "Save & Get Feedback" button
4. Persona selection dialog appears
5. Worker selects either "All Personas" or specific personas from checklist
6. Worker clicks "Generate Feedback" button
7. System sends the service description to all selected personas
8. Personas generate contextual feedback based on their characteristics
9. Once all responses are received, system navigates to Feedback Overview page
10. All feedback displayed in structured format (table or cards) showing: Persona Name, Persona Profile Summary, Feedback Content
11. Worker can:
    - Generate AI summary to extract insights from all feedback
    - Start one-on-one chat with any persona to discuss feedback
    - Export feedback results to CSV
    - Clear all feedback (with confirmation dialog)
    - Get updated feedback from different personas

### AI-Powered Feedback Summary

After collecting feedback from personas, workers can generate an AI-powered summary that analyzes all responses and extracts actionable insights.

**Summary Generation Workflow:**
1. Worker collects feedback from multiple personas (broadcast mode)
2. Worker clicks "Generate Summary" button in the Feedback Results section
3. System sends all feedback responses to the AI summarizer
4. AI analyzes responses and generates structured summary containing:
   - **Pain Points**: Common issues and concerns raised by personas
   - **Positive Feedback**: Features and aspects personas appreciated
   - **Improvement Suggestions**: Specific recommendations from personas
   - **Key Themes**: Recurring topics and patterns across all feedback
5. Summary is displayed in a dedicated card with collapsible sections
6. Summary includes metadata: generation timestamp and model used
7. Summary is persisted with the service for future reference

**Feedback Management:**
- Worker can clear all feedback using "Clear Feedback" button
- Confirmation dialog prevents accidental deletion
- Clearing feedback also removes the associated summary
- Worker can regenerate summary after collecting new feedback

**Future Enhancements:**
- Filter personas based on service characteristics
- Compare summaries across different feedback rounds
- Export summary as PDF report

#### One-on-One Mode Workflows

**Path 1: From Feedback Overview Page**
- After broadcast feedback collection, each persona card displays a "Chat" button
- Clicking the button opens the Chat page with service context pre-loaded
- Worker and persona can discuss the specific service feedback

**Path 2: From Personas Page**
1. Worker opens Personas page
2. Selects a specific persona from the list
3. Clicks "Start Chat" option
4. Chat page opens (without service context)
5. Worker types message in the input field
6. Clicks "Send" button
7. Persona response appears in conversation thread
8. Conversation continues
9. Worker can save conversation or delete it

**Future Enhancements:**
- Filter personas by characteristics for targeted conversations
- Suggest creating new persona if needs aren't met by existing personas
- Save conversation templates for reusable questions

## 7. Messenger Page (WhatsApp-style)

The Messenger page works exactly like WhatsApp or Facebook Messenger - one continuous conversation per persona, no service context required.

### Key Features

- **One conversation per persona** - just like chatting with a real person
- **No service context required** - worker includes any context in their message
- **Persistent history** - conversations saved and restored automatically
- **Search bar** - find any persona to start or continue chatting

### Conversation List View

- Displays all conversations sorted by most recently updated
- Each conversation shows:
  - Persona avatar (initial letter with gradient)
  - Persona name
  - Last message preview (truncated)
  - Relative timestamp (e.g., "2:30 PM", "Yesterday")
  - Message count
  - Delete button

### Search Bar (New Chat)

- Search input at top of page
- Type to filter personas by name
- Shows all personas with existing conversations first
- Personas with conversations show message count and last active time
- Personas without conversations show "+" icon
- Click to open chat (existing or new)

### Messenger Page Workflow

1. Worker opens Messenger page
2. Worker can:
   - **Click existing conversation** → Opens chat with full history
   - **Search for persona** → Type name, select from dropdown
   - **Delete conversation** → Click trash icon, confirm
3. In chat:
   - Worker types message including any context they want
   - Example: "For the new parking app, what features would you want?"
   - Conversation continues naturally like messaging a real person

### Technical Notes

- Conversations stored in browser localStorage
- Maximum 50 conversations (oldest removed when limit exceeded)
- One conversation per persona (keyed by personaId only)
- Last 10 messages sent as context to AI for continuity

**Future Enhancements:**
- Search within conversation messages
- Export conversation history
- Pin important conversations
- Bulk delete functionality


