"""Analysis and reporting module."""
from os import path
import pandas as pd  # type: ignore
from pathlib import Path
from typing import Dict, Optional
from .models import SurveyResponseList, QuestionList

class Analyzer : 
    """Analyses survey results. """
    def __init__(
        self,
        results : SurveyResponseList,
        questions : Optional[QuestionList] = None,
    ):
        """Initialize the analyzer.
        Args:
            results: List of survey responses
            questions: Optional list of questions for context
        """
        self.results = results 
        self.questions = questions 
        self._df = None

    def to_dataframe(self) -> pd.DataFrame:
        """Convert results to a pandas DataFrame."""
        if self._df is not None :
            return self._df
        data = [
            {
                "timestamp": r.timestamp,
                "persona_id": r.persona_id,
                "iteration": r.iteration,
                "question_id": r.question_id,
                "chosen_option": r.chosen_option,
                "reasoning": r.reasoning,
                "model_used": r.model_used,
            }
            for r in self.results
        ]
        self._df = pd.DataFrame(data)
        return self._df 
    
    def export_csv(self, filepath : Path):
        """Export raw data to CSV. """
        df = self.to_dataframe()
        Path(filepath).parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(filepath, index=False)
        print(f"Exported to {filepath}")        

    def get_response_distribution(self) -> Dict[str, Dict[str, float]]:
        """Get percentage distribution of answers per question.
        Returns:
            Dictionary: {question_id: {option: percentage}}

        """
        df = self.to_dataframe()

        distribution: Dict[str, Dict[str, float]] = {}
        
        # Handle empty results
        if df.empty or "question_id" not in df.columns:
            return distribution

        for question_id, group in df.groupby("question_id"):
            counts = group["chosen_option"].value_counts()
            total = counts.sum()

            distribution[question_id] = {
                option: (count / total) * 100
                for option, count in counts.items()
            }

        return distribution

    def generate_report(self) -> str:
        """Generate a Markdown analysis report.
        The report should include:
        Total number of responses
        Number of personas and questions
        Distribution of answers per question
        Which questions had the most agreement/disagreement
        """
        df = self.to_dataframe()
        total_responses = len(df)
        num_personas = df["persona_id"].nunique() if "persona_id" in df.columns else 0
        num_questions = df["question_id"].nunique() if "question_id" in df.columns else 0

        distribution = self.get_response_distribution()

        # Agreement score per question: highest option percentage
        agreement_scores = {
            qid: (max(dist.values()) if dist else 0.0)
            for qid, dist in distribution.items()
        }

        if agreement_scores:
            max_agree = max(agreement_scores.values())
            min_agree = min(agreement_scores.values())
            most_agreement = [qid for qid, v in agreement_scores.items() if v == max_agree]
            most_disagreement = [qid for qid, v in agreement_scores.items() if v == min_agree]
        else:
            most_agreement = []
            most_disagreement = []

        report_lines = [
            "# Survey Analysis Report",
            "",
            f"**Total Responses:** {total_responses}",
            f"**Number of Personas:** {num_personas}",
            f"**Number of Questions:** {num_questions}",
            "",
            "## Response Distribution per Question",
            "",
        ]
        for question_id, dist in distribution.items():
            report_lines.append(f"### Question ID: {question_id}")
            for option, percentage in dist.items():
                report_lines.append(f"- Option {option}: {percentage:.2f}%")
            report_lines.append("")

        report_lines.extend([
            "## Agreement / Disagreement",
            "",
            f"Most agreement (highest single-option share): {', '.join(most_agreement) if most_agreement else 'None'}",
            f"Most disagreement (lowest single-option share): {', '.join(most_disagreement) if most_disagreement else 'None'}",
        ])

        report = "\n".join(report_lines)
        return report

    def export_excel(self, filepath: Path):
        """Export analysis to an Excel file with multiple sheets.
        Sheets:
        - raw_data: full responses
        - distributions: per-question percentage split
        - summary: total counts
        """
        df = self.to_dataframe()
        distribution = self.get_response_distribution()

        # Build distributions DataFrame
        dist_df = pd.DataFrame(distribution).T.reset_index().rename(columns={"index": "question_id"})

        # Summary DataFrame
        summary_df = pd.DataFrame([
            {
                "total_responses": len(df),
                "personas": df["persona_id"].nunique() if "persona_id" in df.columns else 0,
                "questions": df["question_id"].nunique() if "question_id" in df.columns else 0,
            }
        ])

        Path(filepath).parent.mkdir(parents=True, exist_ok=True)
        with pd.ExcelWriter(filepath) as writer:
            df.to_excel(writer, sheet_name="raw_data", index=False)
            dist_df.to_excel(writer, sheet_name="distributions", index=False)
            summary_df.to_excel(writer, sheet_name="summary", index=False)

    def export(self, output_dir: str) -> None:
        """Export results to CSV and markdown report.

        Args:
            output_dir: Directory where files will be saved.
        """
        output_path = Path(output_dir)
        output_path.mkdir(parents=True, exist_ok=True)

        # Export CSV
        csv_path = output_path / "raw_data.csv"
        self.export_csv(csv_path)

        # Export report
        report = self.generate_report()
        report_path = output_path / "analysis_summary.md"
        report_path.write_text(report)







       

        

