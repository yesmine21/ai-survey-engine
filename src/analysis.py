"""Analysis and reporting module."""
from os import path
import pandas as pd
from pathlib import Path
from typing import Dict
from .models import SurveyResponseList, QuestionList

class Analyzer : 
    """Analyses survey results. """
    def __init__(
        self,
        results : SurveyResponseList,
        questions : QuestionList = None,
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

        for question_id, group in df.groupby("question_id"):
            counts = group["chosen_option"].value_counts()
            total = counts.sum()

            distribution[question_id] = {
                option: (count / total) * 100
                for option, count in counts.items()
            }

        return distribution

        

       

        

