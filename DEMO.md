# AI Survey Engine - Demo

This demo walks through the complete AI Survey Engine workflow.

## Prerequisites

```bash
# Ensure dependencies are installed
pip install -r requirements.txt

# Set your OpenAI API key
export OPENAI_API_KEY="your_key_here"
```

---

## Step 1: Review Input Files

### Personas File (`data/input/personas.json`)

```json
[
  {
    "id": "introvert",
    "name": "Introverted Analyst",
    "system_prompt": "You are a quiet, analytical person who prefers working alone and thinking deeply before speaking.",
    "temperature_offset": -0.1
  },
  {
    "id": "extrovert",
    "name": "Extroverted Manager",
    "system_prompt": "You are an outgoing, people-focused person who thrives in social environments and quick decision-making.",
    "temperature_offset": 0.1
  },
  {
    "id": "pragmatist",
    "name": "Pragmatic Engineer",
    "system_prompt": "You are practical and results-oriented, focusing on efficiency and concrete solutions.",
    "temperature_offset": 0.0
  },
  {
    "id": "creative",
    "name": "Creative Designer",
    "system_prompt": "You are imaginative and visual, always seeking novel ideas and aesthetic solutions.",
    "temperature_offset": 0.15
  },
  {
    "id": "diplomat",
    "name": "Diplomatic Mediator",
    "system_prompt": "You are empathetic and balanced, considering multiple perspectives before making decisions.",
    "temperature_offset": -0.05
  }
]
```

**Key Features:**
- Each persona has a unique `id`, `name`, and `system_prompt`
- `temperature_offset` adjusts response randomness per persona
- Ranges from -0.1 (more consistent) to +0.15 (more creative)

### Survey File (`data/input/survey.json`)

```json
[
  {
    "id": "q_color",
    "text": "What is your favorite color?",
    "options": {
      "A": "Red - Bold and energetic",
      "B": "Blue - Calm and professional",
      "C": "Green - Natural and balanced"
    }
  },
  {
    "id": "q_work",
    "text": "Do you prefer working alone or in a team?",
    "options": {
      "A": "Alone - I focus better",
      "B": "Team - I thrive with others",
      "C": "Flexible - Depends on the task"
    }
  },
  {
    "id": "q_decision",
    "text": "How do you make important decisions?",
    "options": {
      "A": "Data-driven analysis",
      "B": "Gut feeling and intuition",
      "C": "Consensus and discussion"
    }
  },
  {
    "id": "q_change",
    "text": "How do you feel about change?",
    "options": {
      "A": "Embrace it eagerly",
      "B": "Prefer stability",
      "C": "Adapt gradually"
    }
  },
  {
    "id": "q_risk",
    "text": "What is your risk tolerance?",
    "options": {
      "A": "High - Go big or go home",
      "B": "Low - Play it safe",
      "C": "Moderate - Calculated risks"
    }
  },
  {
    "id": "q_creativity",
    "text": "In problem-solving, what matters most?",
    "options": {
      "A": "Novelty and innovation",
      "B": "Proven solutions",
      "C": "Practical and efficient"
    }
  }
]
```

**Key Features:**
- 6 personality-relevant questions
- Each has a unique `id` and 3 options (A, B, C)
- Options are descriptive to guide persona responses
- Questions designed to reveal persona differences

---

## Step 2: View Help Output

```bash
$ python3 main.py --help
usage: main.py [-h] [-p PERSONAS] [-s SURVEY] [-o OUTPUT] [-i ITERATIONS]

AI Survey Engine - Simulate surveys with LLM personas

optional arguments:
  -h, --help            show this help message and exit
  -p PERSONAS, --personas PERSONAS
                        Path to personas JSON file (default: data/input/personas.json)
  -s SURVEY, --survey SURVEY
                        Path to survey JSON file (default: data/input/survey.json)
  -o OUTPUT, --output OUTPUT
                        Output directory (default: data/output)
  -i ITERATIONS, --iterations ITERATIONS
                        Number of iterations per persona (default: 1)
```

---

## Step 3: Run Demo Survey

### Simple 2-Persona, 2-Question Survey

For a quick demo, we'll create a minimal survey:

**demo_personas.json:**
```json
[
  {
    "id": "p1_introvert",
    "name": "Introvert",
    "system_prompt": "You are introverted, analytical, and prefer working alone.",
    "temperature_offset": -0.1
  },
  {
    "id": "p2_extrovert",
    "name": "Extrovert",
    "system_prompt": "You are extroverted, people-focused, and thrive in groups.",
    "temperature_offset": 0.1
  }
]
```

**demo_survey.json:**
```json
[
  {
    "id": "q1_team",
    "text": "Do you prefer working alone or in a team?",
    "options": {
      "A": "Alone",
      "B": "Team"
    }
  },
  {
    "id": "q2_social",
    "text": "How do you feel about large social events?",
    "options": {
      "A": "Energizing",
      "B": "Draining"
    }
  }
]
```

### Run the Survey

```bash
$ python3 main.py \
  --personas demo_personas.json \
  --survey demo_survey.json \
  --output demo_output \
  --iterations 1
```

### Expected Output

```
=============================================================
|       AI Survey Engine - Synthetic Responses          |
=============================================================

Configuration:
  Personas: 2
  Questions: 2
  Iterations: 1
  Total API calls: 4

Proceed? [y/N]: y

Survey Progress: 100%|████████████████████| 4/4

Results saved to: demo_output/20260102_143022/
  - raw_data.csv
  - analysis_summary.md
```

---

## Step 4: Review Output Files

### Generated Files Structure

```
demo_output/20260102_143022/
├── raw_data.csv              # All survey responses in tabular format
└── analysis_summary.md       # Markdown report with analysis
```

### raw_data.csv

```csv
timestamp,persona_id,iteration,question_id,chosen_option,reasoning,model_used
2026-01-02 14:30:22.123456,p1_introvert,1,q1_team,A,As an introvert I focus better working alone,gpt-3.5-turbo
2026-01-02 14:30:23.456789,p1_introvert,1,q2_social,B,Large events drain my social energy,gpt-3.5-turbo
2026-01-02 14:30:24.789012,p2_extrovert,1,q1_team,B,I thrive collaborating with others in teams,gpt-3.5-turbo
2026-01-02 14:30:25.012345,p2_extrovert,1,q2_social,A,Social events are energizing for me,gpt-3.5-turbo
```

**What each column means:**
- `timestamp`: When the response was generated
- `persona_id`: Which persona answered
- `iteration`: Which run (1, 2, 3...)
- `question_id`: Which question (q1_team, q2_social...)
- `chosen_option`: The selected answer (A or B)
- `reasoning`: LLM's explanation for the choice
- `model_used`: Which model generated the response

### analysis_summary.md

```markdown
# Survey Analysis Report

## Summary
- **Total Responses**: 4
- **Number of Personas**: 2
- **Number of Questions**: 2

## Response Distribution per Question

### Question ID: q1_team
- Option A: 50.00%
- Option B: 50.00%

### Question ID: q2_social
- Option A: 50.00%
- Option B: 50.00%

## Agreement / Disagreement

Most agreement (highest single-option share): q1_team, q2_social
Most disagreement (lowest single-option share): None
```

---

## Step 5: Interpretation & Analysis

### Key Insights from the Demo

#### 1. Persona Consistency
- **Introvert (p1)** chose:
  - "Alone" for teamwork (consistent with persona)
  - "Draining" for social events (consistent)
  
- **Extrovert (p2)** chose:
  - "Team" for teamwork (consistent with persona)
  - "Energizing" for social events (consistent)

✅ **Finding:** Personas are responding authentically per their definitions

#### 2. Perfect Disagreement (50/50 Split)
- Both questions show 50/50 splits because we have exactly 2 personas with opposite traits
- This demonstrates the "diversity of perspectives" the tool is designed to capture

#### 3. Reasoning Quality
- Each response includes human-like reasoning
- Shows LLM understands the persona's motivation
- Example: "As an introvert I focus better working alone" demonstrates character understanding

### Running Larger Surveys

For real analysis, run with more personas and iterations:

```bash
python3 main.py --iterations 2

# This creates:
# 5 personas × 6 questions × 2 iterations = 60 API calls
# Total cost: ~$0.02 USD

# Results show:
# - Response distributions (which options are popular)
# - Agreement levels (consensus vs disagreement)
# - Persona characteristics (who chose what)
```

---

## Architecture Overview

```
┌─────────────────┐
│   Input JSON    │
│ (personas.json) │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│  LLMClient.ask_question │ ◄─── OpenAI API (gpt-3.5-turbo)
│  - Validates response   │
│  - Retries 3x on error  │
│  - JSON parsing         │
└────────┬────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Orchestrator.run()      │
│  - ThreadPoolExecutor    │
│  - 4 parallel workers    │
│  - Progress bar (tqdm)   │
└────────┬─────────────────┘
         │
         ▼
┌─────────────────────────────┐
│  Analyzer                   │
│  - DataFrame conversion     │
│  - Distribution analysis    │
│  - Report generation        │
└────────┬────────────────────┘
         │
         ▼
┌──────────────────────┐
│  Output Files        │
│  - raw_data.csv      │
│  - analysis.md       │
└──────────────────────┘
```

---

## Performance Notes

### Speed
- 4 parallel threads = fast execution
- 60 questions (~60 API calls) take ~30-60 seconds
- OpenAI rate limits: 3,500 requests/min (plenty of headroom)

### Cost
- gpt-3.5-turbo: ~$0.0005/1K tokens
- Average response: ~100 tokens
- Cost per survey: $0.05-$0.10 (very affordable)

### Accuracy
- JSON validation ensures valid responses
- 3 automatic retries handle edge cases
- Temperature adjustment on retry improves success rate

---

## Troubleshooting Common Issues

### Issue: "API call failed" after 3 retries
**Solution:** Check OpenAI API key and rate limits
```bash
# Verify API key is set
echo $OPENAI_API_KEY
```

### Issue: "Invalid choice_id" errors
**Solution:** Ensure survey.json options match LLM responses
- LLM might return "Option A" instead of "A"
- Check response format in ask_question()

### Issue: Slow execution
**Solution:** Reduce iterations or personas
```bash
python3 main.py --iterations 1  # Default is faster
```

---

## Next Steps

1. **Customize Personas**: Edit `data/input/personas.json` with your own personas
2. **Create Custom Surveys**: Design questions in `data/input/survey.json`
3. **Analyze Results**: Load CSV in Excel/Pandas for deeper analysis
4. **Scale Up**: Run with many personas/iterations for statistical significance
5. **Export to Reports**: Use analysis_summary.md as a base for presentations

---

## Summary

The AI Survey Engine successfully:
✅ Creates diverse AI personas with different perspectives  
✅ Runs parallel API calls efficiently  
✅ Captures authentic persona responses  
✅ Generates actionable analysis reports  
✅ Exports data for further analysis  

Perfect for market research, persona development, and understanding diverse viewpoints!
