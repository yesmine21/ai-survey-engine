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

    # Print banner
    print("\n" + "="*61)
    print("|" + " "*59 + "|")
    print("|" + "AI Survey Engine - Synthetic Responses".center(59) + "|")
    print("|" + " "*59 + "|")
    print("="*61)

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
    print("\nConfiguration:")
    print(f"  Personas: {len(personas)}")
    print(f"  Questions: {len(questions)}")
    print(f"  Iterations: {args.iterations}")
    print(f"  Total API calls: {total_calls}")
    
    # Ask for confirmation
    response = input("\nProceed? [y/N]: ").strip().lower()
    if response != 'y':
        print("Cancelled.")
        return 1

    # 4. Run survey
    results = orchestrator.run()

    # 5. Analyze and export results
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_dir = Path(args.output) / timestamp
    analyzer = Analyzer(results)
    analyzer.export(str(output_dir))
    
    # Print summary
    print(f"\nResults saved to: {output_dir}/")
    print("  - raw_data.csv")
    print("  - analysis_summary.md")
    
    return 0
if __name__ == "__main__":
    sys.exit(main())
