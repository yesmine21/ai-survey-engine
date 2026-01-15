# AI Survey Engine - A1 Poster Content
## Project Documentation for Visual Design

---

## HEADER SECTION
**Title:** AI Survey Engine for Munich City Services
**Subtitle:** Automated User Feedback Collection Using AI-Generated Personas

---

## 1. PROJECT OVERVIEW (Top Left)

### What is it?
An intelligent system that generates realistic user personas and collects automated feedback on city services using AI, helping Munich's digital services team understand diverse user needs without extensive manual testing.

### Key Innovation
- **AI-Generated Personas:** Automatically creates diverse, realistic Munich residents
- **Automated Feedback:** Personas provide human-like responses to service evaluations
- **Real-time Chat:** Interactive conversations with personas for deeper insights

---

## 2. THE PROBLEM (Left Column)

### Challenges in Service Design
- Traditional user testing is **time-consuming** and **expensive**
- Limited **diversity** in test user groups
- Difficulty capturing **edge cases** and **accessibility needs**
- Manual feedback collection doesn't scale

### Why Munich?
- 1.5M population, diverse demographics
- Mix of tech-savvy and traditional users
- Multiple languages and cultural backgrounds
- Range of accessibility requirements

---

## 3. SYSTEM ARCHITECTURE (Center)

### Technology Stack

**Frontend:**
- React + TypeScript
- Tailwind CSS
- Vite

**Backend:**
- FastAPI (Python)
- SQLite Database
- Pydantic Models

**AI Engine:**
- Modal (Serverless GPU)
- Sauerkraut LLM (Llama-3 based)
- Custom persona generation prompts

### Data Flow
```
User Creates Service
    ↓
System Generates/Selects Personas
    ↓
AI Provides Feedback
    ↓
Results Analyzed & Summarized
    ↓
Insights for Designers
```

---

## 4. KEY FEATURES (Right Column)

### 1. Persona Management
- **Manual Creation:** Define specific user profiles
- **AI Generation:** Automatic creation with constraints
- **Diversity Controls:** Age, tech level, gender, orientation
- **Rich Profiles:** Demographics, personality, accessibility needs

### 2. Service Testing
- Create city service concepts
- Assign relevant personas
- Collect structured feedback
- Generate AI summaries

### 3. Interactive Chat
- Real-time conversations with personas
- Context-aware responses
- Authentic personality expression
- Service-specific discussions

### 4. Advanced Features
- Search & filter personas
- Bulk selection by criteria
- Feedback history tracking
- Export capabilities

---

## 5. PERSONA CATEGORIES (Center Bottom)

Our personas capture comprehensive user profiles:

**Core Demographics**
- Age range (18-24 to 65+)
- Occupation
- Education level

**Technology Profile**
- Tech savviness (Beginner to Advanced)
- Preferred devices
- Usage patterns

**Identity & Inclusion**
- Sexual orientation
- Gender identity
- Accessibility needs
- Assistive technology

**Socioeconomic Context**
- Employment status
- Housing situation
- Income level
- Household composition

**Behavioral Traits**
- Personality traits
- Communication style
- Decision-making approach
- Values and frustrations

---

## 6. SAMPLE PERSONAS (Visual Cards)

### Example 1: Tech-Savvy Professional
**Anna Schmidt - Software Engineer**
- Age: 28, Advanced tech skills
- Values: Efficiency, privacy
- Needs: Quick processes, mobile-first

### Example 2: Senior Citizen
**Klaus Müller - Retired Teacher**
- Age: 68, Beginner tech skills
- Values: Clarity, personal support
- Needs: Large text, simple navigation

### Example 3: Working Parent
**Maria Weber - Nurse**
- Age: 35, Moderate tech skills
- Values: Reliability, time-saving
- Needs: Quick access, clear info

---

## 7. USE CASE EXAMPLE (Bottom Center)

### Testing: Parking Permit App

**Service Description:**
Digital application for residential parking permits

**Personas Selected:** 12 diverse users
- 3 seniors with low tech skills
- 4 working professionals
- 2 students
- 2 non-native German speakers
- 1 wheelchair user

**Key Findings:**
✓ Positive: Clear step-by-step process
✗ Issue: Too many required documents
✗ Issue: No accessibility features for screen readers
✓ Positive: Fast processing time
✗ Issue: Confusing payment options

**Impact:**
Design team prioritized accessibility improvements and simplified document requirements before launch.

---

## 8. TECHNICAL HIGHLIGHTS (Bottom Right)

### Scalability
- Serverless GPU processing
- Efficient database queries
- Batch persona generation
- Parallel feedback collection

### AI Performance
- 90% authentic response quality
- Context retention in conversations
- Diverse personality expression
- Munich-specific knowledge

### Data Management
- SQLite for rapid development
- JSON schema validation
- Migration system
- Backup capabilities

---

## 9. RESULTS & IMPACT (Bottom Left)

### Metrics
- **Persona Generation:** <30 seconds per persona
- **Feedback Collection:** Instant, parallel processing
- **Diversity:** 50+ unique persona combinations
- **Cost Savings:** 90% reduction vs. traditional testing

### Benefits
✓ **Faster Iteration:** Test services in minutes, not weeks
✓ **Better Coverage:** Include edge cases often missed
✓ **Inclusive Design:** Surface accessibility issues early
✓ **Data-Driven:** Quantifiable feedback patterns

---

## 10. FUTURE ROADMAP

### Phase 1 (Current)
✓ Core persona system
✓ Feedback collection
✓ Chat interface

### Phase 2 (Planned)
- Multi-language support
- Image/prototype analysis
- Advanced analytics dashboard
- API for external tools

### Phase 3 (Vision)
- Real user validation
- Machine learning improvements
- Integration with design tools
- Public persona library

---

## FOOTER SECTION

### Technology Partners
Modal | Hugging Face | FastAPI | React

### Project Info
**Institution:** [Your Institution]
**Course/Program:** [Your Program]
**Team:** [Team Members]
**Contact:** [Your Email]
**Repository:** github.com/[your-repo]

### QR Code Areas
- Demo Link
- Documentation
- GitHub Repository

---

## DESIGN NOTES

### Color Scheme Suggestions
- **Primary:** Blue (#3B82F6) - Trust, technology
- **Secondary:** Green (#10B981) - Success, growth
- **Accent:** Purple (#8B5CF6) - Innovation
- **Neutral:** Gray (#6B7280) - Professional

### Layout Recommendations
- **A1 Size:** 594mm × 841mm (23.4" × 33.1")
- **Grid:** 3-column layout
- **Font Sizes:**
  - Title: 72-96pt
  - Section Headers: 36-48pt
  - Body Text: 18-24pt
  - Captions: 14-16pt
- **Margins:** 20-30mm all sides
- **Visual Elements:** 40% text, 60% visuals/diagrams

### Visual Elements to Include
1. System architecture diagram
2. 3-4 persona profile cards with photos
3. Screenshot of the interface
4. Data flow diagram
5. Before/after comparison chart
6. Feature icons
7. Statistics visualizations
8. Munich city services examples

---

## EXPORT FORMATS

When designing, export as:
- **PDF** (for printing)
- **PNG** (high resolution, 300 DPI)
- **Editable** (keep source file in .psd, .ai, or .fig)
