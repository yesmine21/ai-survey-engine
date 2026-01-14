import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ApiClientError } from '../api';

interface PersonaFeedbackEntry {
  service_id: string;
  service_name: string;
  prompt: string;
  response: string;
  collected_at: string;
  had_error: boolean;
}

interface PersonaFeedbackHistory {
  persona_id: string;
  persona_name: string;
  total_feedback: number;
  feedback_entries: PersonaFeedbackEntry[];
}

export function PersonaFeedbackHistoryPage() {
  const { personaId } = useParams<{ personaId: string }>();
  const [history, setHistory] = useState<PersonaFeedbackHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFeedbackHistory() {
      if (!personaId) return;

      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`http://localhost:8000/api/personas/${personaId}/feedback`);

        if (!response.ok) {
          throw new Error('Failed to fetch feedback history');
        }

        const data = await response.json();
        setHistory(data);
      } catch (err) {
        if (err instanceof ApiClientError) {
          setError(err.detail || 'Failed to load feedback history');
        } else {
          setError('Failed to load feedback history');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchFeedbackHistory();
  }, [personaId]);

  // Get display name
  const displayName = history?.persona_name
    ? (history.persona_name.includes(' - ') ? history.persona_name.split(' - ')[0] : history.persona_name)
    : 'Persona';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3 text-gray-500">
          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading feedback history...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Link to={`/personas/${personaId}`} className="text-gray-500 hover:text-gray-700 inline-flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Profile
        </Link>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  if (!history) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to={`/personas/${personaId}`} className="text-gray-500 hover:text-gray-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Feedback History</h1>
            <p className="text-gray-600 mt-1">{displayName}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-blue-600">{history.total_feedback}</div>
          <div className="text-sm text-gray-500">Total Feedback</div>
        </div>
      </div>

      {/* Empty State */}
      {history.feedback_entries.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No feedback yet</h3>
          <p className="text-gray-500 mb-4">
            {displayName} hasn't provided feedback for any services yet.
          </p>
          <Link to="/services" className="btn btn-primary inline-flex">
            View Services
          </Link>
        </div>
      )}

      {/* Feedback List */}
      {history.feedback_entries.length > 0 && (
        <div className="space-y-4">
          {history.feedback_entries.map((entry, index) => (
            <div key={index} className="card hover:shadow-md transition-shadow">
              {/* Service Info */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <Link
                    to={`/services/${entry.service_id}`}
                    className="text-lg font-semibold text-gray-900 hover:text-blue-600"
                  >
                    {entry.service_name}
                  </Link>
                  {entry.collected_at && (
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(entry.collected_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  )}
                </div>
              </div>

              {/* Prompt */}
              <div className="mb-3">
                <p className="text-sm font-medium text-gray-700 mb-1">Question:</p>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                  {entry.prompt}
                </p>
              </div>

              {/* Response */}
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">Response:</p>
                <p className="text-sm text-gray-900 bg-blue-50 rounded-lg p-3 border-l-4 border-blue-500">
                  {entry.response}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
