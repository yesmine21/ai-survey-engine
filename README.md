# AI Survey Engine - Synthetic Responses

A Python application that simulates survey responses using LLM personas. Run surveys with multiple AI-powered personas and analyze their responses to understand different perspectives and opinions.

## Features

- **LLM-Powered Personas**: Create distinct AI personas with custom system prompts and temperature settings
- **Parallel Execution**: Run multiple survey questions efficiently using threading
- **Error Handling**: Robust retry logic with exponential backoff and temperature adjustment
- **Result Analysis**: Generate DataFrame exports, CSV files, and markdown reports
- **Type Safety**: Full type annotations with Pydantic v2 models
- **Progress Tracking**: Real-time progress bars during survey execution

## Installation

### Prerequisites
- Python 3.12+
- OpenAI API key

### Setup

1. Clone the repository:
```bash
git clone <repo-url>
cd ai-survey-engine
```

2. Create a virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up your environment variables:
```bash
# Create a .env file
echo "OPENAI_API_KEY=your_api_key_here" > .env
```

## Usage

### Quick Start

Run the survey with default settings (loads personas and survey questions from data/input/):
```bash
python3 main.py
```

You'll be prompted to confirm the API calls before proceeding:
```
===========================================================
|       AI Survey Engine - Synthetic Responses          |
===========================================================

Configuration:
  Personas: 5
  Questions: 6
  Iterations: 1
  Total API calls: 30

Proceed? [y/N]: y
```

### Custom Options

```bash
# Run with specific personas and survey files
python3 main.py \
  --personas data/input/personas.json \
  --survey data/input/survey.json \
  --output data/output \
  --iterations 3

# View help
python3 main.py --help
```

### Command-Line Arguments

- `-p, --personas` - Path to personas JSON file (default: `data/input/personas.json`)
- `-s, --survey` - Path to survey JSON file (default: `data/input/survey.json`)
- `-o, --output` - Output directory (default: `data/output`)
- `-i, --iterations` - Number of iterations per persona (default: `1`)

### Data Format

**Personas (personas.json):**
```json
[
  {
    "id": "introvert",
    "name": "Introverted Analyst",
    "system_prompt": "You are a quiet, analytical person...",
    "temperature_offset": -0.1
  }
]
```

**Survey (survey.json):**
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
  }
]
```

## Project Structure

```
ai-survey-engine/
├── src/
│   ├── __init__.py
│   ├── engine.py          # LLMClient and Orchestrator
│   ├── models.py          # Pydantic data models
│   ├── loader.py          # JSON file loading and validation
│   ├── analysis.py        # Result analysis and export
│   └── exceptions.py      # Custom exceptions
├── tests/
│   ├── test_models.py     # Model validation tests
│   └── test_loader.py     # Data loader tests
├── data/
│   ├── input/
│   │   ├── personas.json  # Persona definitions
│   │   └── survey.json    # Survey questions
│   └── output/            # Results directory (auto-created)
├── main.py                # CLI entry point
├── test_api.py            # API integration tests
├── requirements.txt       # Python dependencies
├── pytest.ini             # Pytest configuration
└── README.md              # This file
```

## Running Tests

### Unit Tests

Run all tests:
```bash
pytest tests/ -v
```

Run specific test file:
```bash
pytest tests/test_models.py -v
pytest tests/test_loader.py -v
```

Run with coverage:
```bash
pytest tests/ --cov=src
```

### Type Checking

Check type annotations:
```bash
mypy src/
```

### Test Coverage

The test suite covers:
- ✅ Model validation (Question, Persona, LLMResponse)
- ✅ Data loading from JSON files
- ✅ Missing file handling
- ✅ Duplicate ID detection
- ✅ Error handling and exceptions

## Output

Results are saved with a timestamp in `data/output/YYYYMMDD_HHMMSS/`:

- **raw_data.csv** - All survey responses in tabular format
- **analysis_summary.md** - Markdown report with:
  - Response count summary
  - Distribution analysis (percentages per option)
  - Agreement/disagreement patterns

## Architecture

### Core Components

**LLMClient** (`src/engine.py`)
- Handles OpenAI API calls
- Manages retry logic (3 attempts max)
- Validates JSON responses
- Adjusts temperature on retries

**Orchestrator** (`src/engine.py`)
- Coordinates survey execution
- Uses ThreadPoolExecutor for parallel calls
- Tracks successes and failures
- Displays progress with tqdm

**Analyzer** (`src/analysis.py`)
- Converts results to pandas DataFrame
- Exports to CSV and Excel
- Generates markdown reports
- Calculates response distributions

### Data Models (`src/models.py`)

- `Question` - Survey question with options
- `Persona` - AI persona definition
- `LLMResponse` - Model response (choice + reasoning)
- `SurveyResponse` - Complete survey entry

## Error Handling

The application includes:
- **DataLoaderError** - For file and JSON errors
- **LLMClientError** - For API and response validation errors
- **Automatic retries** - 3 attempts with temperature increase (0.1 per retry)
- **Graceful cancellation** - User can decline API calls before they run

## Requirements

See `requirements.txt`:
```
openai
pydantic>=2.0
pandas
tqdm
python-dotenv
```

## Development

### Installing Dev Dependencies

```bash
pip install pytest pytest-cov mypy
```

### Code Quality

Format code:
```bash
# Using black (if installed)
black src/ tests/ main.py
```

Check types:
```bash
mypy src/
```

## Troubleshooting

**ModuleNotFoundError: No module named 'src'**
- Ensure you're running from the project root directory
- Check that `pytest.ini` exists with `pythonpath = .`

**OPENAI_API_KEY not found**
- Create a `.env` file in the project root
- Add your API key: `OPENAI_API_KEY=your_key_here`

**API Rate Limiting**
- The app includes retry logic with delays
- Adjust `sleep(0.5)` in `src/engine.py` for slower rates

## License

MIT

## Author

Created as part of the AI Survey Engine project
