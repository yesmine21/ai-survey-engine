"""AI Survey Engine - CLI Entry Point."""

import argparse
import sys
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv
from src.loader import load_survey_data
from src.engine import LLMClient, Orchestrator
from src.analysis import Analyzer

load_dotenv()

def main() -> int:
    """Main entry point."""
    parser = argparse.ArgumentParser(
        description="AI Survey Engine - Simulate surveys with LLM personas"
    )
    parser.add_argument(
        "-p", "--personas",
        default="data/input/personas.json",
        help="Path to personas JSON file",
    )

    parser.add_argument(
        "-s", "--survey",
        default="data/input/survey.json",
        help="Path to survey JSON file",
    )

    parser.add_argument(
        "-o", "--output",
        default="data/output",
        help="Output directory",
    )

    parser.add_argument(
        "-i", "--iterations",
        type=int,
        default=1,
        help="Number of iterations per persona",
    )

    args = parser.parse_args()

    # Your implementation here:

    # 1. Load data
    questions, personas = load_survey_data(
        args.survey,
        args.personas
    )

    # 2. Create LLMClient
    llm_client = LLMClient()

    # 3. Create Orchestrator
    orchestrator = Orchestrator(
        llm_client=llm_client,
        personas=personas,
        questions=questions,
        iterations=args.iterations,
    )

    # Calculate total API calls
    total_calls = len(personas) * len(questions) * args.iterations
    print(f"\n⚠️  This will make {total_calls} API calls")
    print(f"   ({len(personas)} personas × {len(questions)} questions × {args.iterations} iteration(s))")
    
    # Ask for confirmation
    response = input("\nProceed? [y/N]: ").strip().lower()
    if response != 'y':
        print("Cancelled.")
        return 1

    # 4. Run survey
    print("\nStarting survey...")
    results = orchestrator.run()

    # 5. Analyze and export results
    analyzer = Analyzer(results)
    analyzer.export(args.output)
    return 0
if __name__ == "__main__":
    sys.exit(main())
