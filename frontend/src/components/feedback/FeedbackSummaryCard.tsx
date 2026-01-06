import { useState } from 'react';
import type { FeedbackSummary } from '../../types';

interface FeedbackSummaryCardProps {
  summary: FeedbackSummary | null;
  isGenerating: boolean;
  onGenerateSummary: () => void;
  hasResponses: boolean;
}

interface SummarySectionProps {
  title: string;
  items: string[];
  colorClasses: {
    bg: string;
    border: string;
    text: string;
    icon: string;
  };
  icon: React.ReactNode;
  defaultExpanded?: boolean;
}

function SummarySection({ title, items, colorClasses, icon, defaultExpanded = true }: SummarySectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className={`rounded-lg border ${colorClasses.border} ${colorClasses.bg} overflow-hidden`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-opacity-80 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className={colorClasses.icon}>{icon}</span>
          <span className={`font-medium ${colorClasses.text}`}>{title}</span>
          <span className="text-sm text-gray-500">({items.length})</span>
        </div>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isExpanded && (
        <ul className="px-4 pb-4 space-y-2">
          {items.map((item, index) => (
            <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-gray-400 mt-1">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function FeedbackSummaryCard({
  summary,
  isGenerating,
  onGenerateSummary,
  hasResponses,
}: FeedbackSummaryCardProps) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Feedback Summary</h2>
        {summary && (
          <div className="text-xs text-gray-500">
            Generated {new Date(summary.generated_at).toLocaleString()} using {summary.model_used}
          </div>
        )}
      </div>

      {/* Generate button when no summary exists */}
      {!summary && !isGenerating && (
        <div className="text-center py-8">
          <div className="text-gray-500 mb-4">
            {hasResponses
              ? 'Generate an AI-powered summary of all feedback responses.'
              : 'Collect feedback first to generate a summary.'}
          </div>
          <button
            onClick={onGenerateSummary}
            disabled={!hasResponses}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Generate Summary
          </button>
        </div>
      )}

      {/* Loading state */}
      {isGenerating && (
        <div className="text-center py-8">
          <div className="inline-flex items-center gap-3">
            <svg className="animate-spin w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="text-gray-600">Analyzing feedback with AI...</span>
          </div>
          <p className="text-sm text-gray-500 mt-2">This may take a moment</p>
        </div>
      )}

      {/* Summary sections when available */}
      {summary && !isGenerating && (
        <div className="space-y-3">
          <SummarySection
            title="Pain Points"
            items={summary.pain_points}
            colorClasses={{
              bg: 'bg-red-50',
              border: 'border-red-200',
              text: 'text-red-800',
              icon: 'text-red-500',
            }}
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            }
          />

          <SummarySection
            title="Positive Feedback"
            items={summary.positive_feedback}
            colorClasses={{
              bg: 'bg-green-50',
              border: 'border-green-200',
              text: 'text-green-800',
              icon: 'text-green-500',
            }}
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />

          <SummarySection
            title="Improvement Suggestions"
            items={summary.improvement_suggestions}
            colorClasses={{
              bg: 'bg-yellow-50',
              border: 'border-yellow-200',
              text: 'text-yellow-800',
              icon: 'text-yellow-600',
            }}
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            }
          />

          <SummarySection
            title="Key Themes"
            items={summary.key_themes}
            colorClasses={{
              bg: 'bg-blue-50',
              border: 'border-blue-200',
              text: 'text-blue-800',
              icon: 'text-blue-500',
            }}
            icon={
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            }
          />

          {/* Regenerate button */}
          <div className="pt-4 border-t border-gray-100">
            <button
              onClick={onGenerateSummary}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Regenerate Summary
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
