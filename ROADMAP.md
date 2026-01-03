# AI Survey Engine - Project Roadmap & Gap Analysis

**Project Goal:** Munich IT feedback tool that lets staff describe services and receive instant, diverse feedback from persona-based LLM responses.

**Current Status:** MVP works (fixed surveys with OpenAI), but not aligned with team vision.

---

## Current State vs. Vision

### ✅ What Works Today
- OpenAI API integration (gpt-3.5-turbo)
- Multi-persona execution (ThreadPoolExecutor)
- CSV + Markdown export
- Type-safe models (Pydantic v2)
- Full test coverage
- Clean codebase (mypy passes)

### ❌ What's Missing (Critical)
- **Form-based persona creation** (team vision requirement)
- **Freeform service input** (not fixed surveys)
- **Natural persona voices** (not JSON-structured)
- **Local Llama support** (privacy/cost)
- **German language** (Munich IT needs)
- **Actionable analysis** (not just distributions)

---

## Gap Analysis (Detailed)

### **Tier 1: MVP Blockers** (Must-Have for v1.0)

| # | Gap | Current | Needed | Impact | Effort | Priority |
|---|-----|---------|--------|--------|--------|----------|
| 1 | **Persona Input Mode** | Fixed JSON file | Form-based creation | Can't use in Munich without form | Medium | 🔴 P0 |
| 2 | **Service Description Input** | Fixed survey.json | Freeform text ("Describe a service") | Core workflow blocked | Medium | 🔴 P0 |
| 3 | **Response Format** | JSON (choice_id + reasoning) | Freeform natural text | Personas feel robotic, not human | Medium | 🔴 P0 |
| 4 | **Persona Model** | id, name, system_prompt, temp | +backstory, tone, constraints, example | Personas generic, not believable | Small | 🔴 P0 |
| 5 | **LLM Provider Support** | OpenAI only | Add Llama (local) as option | Privacy risk, recurring costs | Large | 🔴 P0 |
| 6 | **German Language** | English only | German personas + output + UI | Munich IT staff can't use | Small | 🔴 P0 |

### **Tier 2: Quality/UX** (Nice-to-Have for v1.0)

| # | Gap | Current | Needed | Impact | Effort | Priority |
|---|-----|---------|--------|--------|--------|----------|
| 7 | **Persona Selection** | Always use all | `--personas commuter,senior` | Targeted feedback runs | Small | 🟠 P1 |
| 8 | **Actionable Analysis** | Option distributions | Pain points, recommendations, insights | Reports not useful to stakeholders | Medium | 🟠 P1 |
| 9 | **Dry-run + Cost Est.** | None | Estimate tokens/cost before running | Safety, predictability | Small | 🟠 P1 |
| 10 | **Logging + Reproducibility** | None | Audit trail, run configs, hashes | Governance, debugging | Small | 🟠 P1 |
| 11 | **Multilingual Output** | English only | Report in DE/EN | Better for German staff | Small | 🟠 P1 |
| 12 | **Web UI** | CLI only | Simple web form + results viewer | Non-technical staff can use | Large | 🟠 P1 |

---

## Implementation Roadmap

### **Phase 1: Core Refactor (Weeks 1-2)** 🔴 **CRITICAL**

**Goal:** Enable "describe service → get freeform feedback" workflow

#### 1.1 Enrich Persona Model (2 hours)
```python
# src/models.py
class Persona(BaseModel):
    id: str
    name: str
    age_range: str  # NEW
    location: str   # NEW (Schwabing, etc.)
    backstory: str  # NEW (2-3 sentences)
    tone: List[str]  # NEW (["casual", "direct", "impatient"])
    constraints: Dict[str, Any]  # NEW (time_poor, accessibility, language)
    example_response: str  # NEW (few-shot example)
    system_prompt: str
    language: str = "en"  # NEW
    temperature_offset: float = 0.0
```

**Checklist:**
- [ ] Update Persona model in `src/models.py`
- [ ] Update `data/input/personas.json` with new fields
- [ ] Update tests in `tests/test_models.py`

---

#### 1.2 Create Persona Form Builder (4 hours)
Create `src/persona_form_builder.py`:
- Load form template JSON
- Interactive CLI questions
- Convert responses → Persona JSON
- Save to file

```python
class PersonaFormBuilder:
    def build_interactive() -> dict
    def convert_to_persona(responses: dict) -> dict
```

**Checklist:**
- [ ] Implement `PersonaFormBuilder` class
- [ ] Create form template `data/forms/persona_template.json`
- [ ] Test with manual form entry
- [ ] Add to main.py as `--mode create-persona`

---

#### 1.3 Switch to Freeform Response Mode (4 hours)
Modify `src/engine.py`:
- Remove JSON requirement
- Prompt LLM for natural text feedback
- Support both modes: survey (multiple choice) & freeform (text)

```python
# Instead of:
response = ask_question(persona, question)  # Returns: {"choice_id": "A", "reasoning": "..."}

# New:
response = get_feedback(persona, service_description)  # Returns: {"feedback": "Natural text..."}
```

**Checklist:**
- [ ] Add `FeedbackResponse` model (just `feedback: str`)
- [ ] Rename `ask_question()` → `ask_question_survey()` (keep for surveys)
- [ ] Add `get_service_feedback()` for freeform mode
- [ ] Update Orchestrator to support both modes
- [ ] Update analysis to handle text feedback

---

#### 1.4 Add German Language Support (2 hours)
- Add `--language de|en` flag to main.py
- Create German personas in `data/input/personas_de.json`
- Translate system prompts, form labels, output

**Checklist:**
- [ ] Add language argument to LLMClient
- [ ] Translate persona system prompts to German
- [ ] Add German form template
- [ ] Translate CLI output strings

---

### **Phase 2: LLM Flexibility (Week 3)** 🟠 **HIGH**

**Goal:** Support local Llama + cost control

#### 2.1 Create LLM Provider Interface (4 hours)
Abstract LLM client to support multiple providers:

```python
# src/llm_providers/base.py
class LLMProvider(ABC):
    def ask_question_survey(self, persona, question) -> dict
    def get_service_feedback(self, persona, description) -> dict

# src/llm_providers/openai_client.py
class OpenAIProvider(LLMProvider):
    ...

# src/llm_providers/ollama_client.py
class OllamaProvider(LLMProvider):
    ...
```

**Checklist:**
- [ ] Create abstract LLMProvider base class
- [ ] Move OpenAI logic → OpenAIProvider
- [ ] Create OllamaProvider (calls local Ollama API)
- [ ] Add factory: `get_provider(--provider openai|ollama --model gpt-4o-mini|llama2:7b)`

---

#### 2.2 Add Ollama Integration (3 hours)
Support local Llama 3.1 on M2 MacBook:

```python
# src/llm_providers/ollama_client.py
class OllamaProvider:
    def __init__(self, model="llama2:7b", base_url="http://localhost:11434"):
        self.client = requests.Session()
        self.model = model
        self.base_url = base_url
    
    def get_service_feedback(self, persona, description):
        prompt = f"{persona.system_prompt}\n\nService: {description}\n\nGive honest feedback."
        response = requests.post(f"{self.base_url}/api/generate", json={...})
        return {"feedback": response.json()["response"]}
```

**Checklist:**
- [ ] Install Ollama locally (brew install ollama)
- [ ] Pull model (ollama pull llama2:7b)
- [ ] Implement OllamaProvider
- [ ] Test: `python3 main.py --provider ollama --model llama2:7b`

---

#### 2.3 Add Dry-run + Cost Estimation (2 hours)
```bash
python3 main.py \
  --mode freeform \
  --service "Describe service" \
  --dry-run  # Shows: estimated tokens, cost, personas, WITHOUT calling API
```

**Checklist:**
- [ ] Add `--dry-run` flag
- [ ] Calculate token estimates (rough: 1 token ≈ 4 chars)
- [ ] Show cost breakdown per provider
- [ ] Require confirmation before actual run

---

### **Phase 3: Analysis & Insights (Week 4)** 🟠 **MEDIUM**

**Goal:** Transform raw feedback into actionable insights

#### 3.1 Extract Themes & Pain Points (4 hours)
From freeform feedback, extract:
- Common pain points (using keyword matching or LLM)
- Positive feedback
- Actionable recommendations
- Risk flags (accessibility, privacy, language barriers)

```python
# src/analysis.py
class Analyzer:
    def extract_themes(self) -> Dict[str, List[str]]
        # Returns: {"pain_points": [...], "positives": [...], "recommendations": [...]}
    
    def get_action_summary(self) -> str
        # Returns: Concise 1-page report for decision-makers
```

**Checklist:**
- [ ] Implement theme extraction
- [ ] Create action summary report
- [ ] Export as PDF or HTML (for presentations)

---

#### 3.2 Persona Comparison View (2 hours)
Show where personas agree/disagree:

```markdown
## Persona Alignment

| Aspect | Commuter | Senior | Expat |
|--------|----------|--------|-------|
| Likes app? | ✅ Quick | ⚠️ Confusing | ✅ Good |
| Would use again? | ✅ Yes | ❌ No | ✅ Yes |
| Key issue | Delays | Navigation | Language |
```

**Checklist:**
- [ ] Parse feedback to extract key attributes
- [ ] Build comparison table
- [ ] Highlight consensus vs. outliers

---

### **Phase 4: Web UI (Week 5+)** 🟡 **OPTIONAL**

**Goal:** Non-technical staff can use without CLI

#### 4.1 Streamlit Web App (6 hours)
```bash
streamlit run src/app.py
# Opens: http://localhost:8501
```

Features:
- Create persona (form)
- Describe service (text area)
- Select LLM provider & model
- Run survey
- View results + themes
- Download report

**Checklist:**
- [ ] Install streamlit
- [ ] Build multi-page app (personas, service, results)
- [ ] Integrate PersonaFormBuilder
- [ ] Deploy locally or to cloud

---

## Timeline & Effort Estimate

| Phase | Duration | Effort | Ready By |
|-------|----------|--------|----------|
| Phase 1 (Core) | 2 weeks | 40 hours | Week 2 |
| Phase 2 (LLM) | 1 week | 20 hours | Week 3 |
| Phase 3 (Analysis) | 1 week | 15 hours | Week 4 |
| Phase 4 (Web UI) | 2 weeks | 30 hours | Week 6 |
| **Total** | **6 weeks** | **105 hours** | **Mid-Feb** |

---

## Priority Order (Recommended)

### **MVP v1.0 (Must-Have)** - 3 weeks
1. Enrich Persona model ✅
2. Create Persona Form Builder ✅
3. Switch to Freeform mode ✅
4. Add German support ✅
5. Integrate Ollama ✅
6. Extract themes & insights ✅

→ **Result:** Team can describe service in German, get freeform feedback from diverse personas, see actionable insights. Privacy-first (local Llama). Zero API costs.

### **Enhancement v1.1** - 2 weeks
7. Web UI (Streamlit)
8. Persona comparison
9. HTML reports for presentations
10. Dry-run + cost estimation

### **Long-term** (Nice-to-Have)
- Database for storing runs
- CI/CD pipeline
- Advanced analytics (sentiment, NLP)
- Multi-language personas (EN, DE, IT)

---

## Success Criteria (v1.0)

- [ ] Team can create personas via form (no coding)
- [ ] Staff can describe a service in German
- [ ] Get feedback from 5+ personas in <30 seconds
- [ ] Receive actionable pain points + recommendations
- [ ] All data stays local (Llama on M2)
- [ ] Zero ongoing API costs
- [ ] Works on MacBook without GPU
- [ ] Reports ready for stakeholders

---

## Resources Needed

**Team:**
- 1 engineer (80%) - implement phases 1-3
- 1 UX/PM (20%) - form design, feedback
- Munich IT staff - validate personas, test workflows

**Infrastructure:**
- M2 MacBook Air (already have)
- Ollama running locally (free)
- No cloud services needed

**Budget:**
- Phase 1-3: ~$0 (OpenAI experiments optional)
- Llama locally: ~$0/month
- If using OpenAI temporarily: ~$10-20 for testing

---

## Next Steps (This Week)

1. **Form Design** (2 hours)
   - Team meeting: finalize persona form categories/questions
   - Create `data/forms/persona_template.json`

2. **Persona Model Update** (1 hour)
   - Add new fields to `src/models.py`
   - Update `personas.json`

3. **Implement Phase 1.2** (4 hours)
   - Code PersonaFormBuilder
   - Test locally

4. **Test with Real Data** (1 hour)
   - Create 1-2 personas via form
   - Run freeform feedback
   - Validate outputs

---

## Questions for Team

1. **Form categories:** Demographics? Behavior? Constraints? Tone? (See section 1.2 for example)
2. **Personas count:** How many distinct personas for Munich? (5-7 recommended)
3. **Primary language:** German or bilingual DE/EN?
4. **Analysis needs:** What makes a report "actionable"? (Specific to Munich IT services?)
5. **Timeline:** Weeks 1-3 (Phase 1-2) vs. full 6 weeks?

---

## Running the Project Now

**Current (Broken for Munich IT):**
```bash
python3 main.py  # Needs fixed survey + English
```

**After Phase 1 (Working MVP):**
```bash
# Create personas via form
python3 -c "from src.persona_form_builder import PersonaFormBuilder; ..."

# Get feedback on a service
python3 main.py \
  --mode freeform \
  --service "Unser Bürgerbüro ist langsam. Feedback?" \
  --personas data/input/personas_de.json \
  --language de \
  --provider ollama

# Output: pain_points.md, recommendations.md, persona_comparison.md
```

---

## Conclusion

**Current state:** Working tech demo, not production-ready for Munich IT.

**Gaps:** Persona input, freeform mode, natural voices, German, local LLM.

**Solution:** 3-week sprint on Phase 1-2 → production-ready feedback tool.

**Success:** Staff describe service in German, get insights from 5 diverse personas in seconds, all private & free. ✅

