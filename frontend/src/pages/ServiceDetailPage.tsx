import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { servicesApi, feedbackApi, personasApi, ApiClientError } from '../api';
import { ConfirmDialog, ProviderSelector } from '../components/ui';
import { FeedbackSummaryCard } from '../components/feedback';
import type { Service, FeedbackResponse, Persona } from '../types';

interface FeedbackProgress {
  completed: number;
  total: number;
  currentPersona: string;
  liveResponses: FeedbackResponse['responses'];
}

const statusColors = {
  draft: 'bg-gray-100 text-gray-700',
  active: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
};

// CSV export utility
function exportFeedbackToCSV(
  serviceName: string,
  prompt: string,
  responses: { persona_id: string; persona_name: string; response: string; error: string | null }[]
) {
  // Escape CSV values (handle commas, quotes, newlines)
  const escapeCSV = (value: string) => {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  };

  // Build CSV content
  const headers = ['Persona Name', 'Persona ID', 'Response', 'Error'];
  const rows = responses.map((r) => [
    escapeCSV(r.persona_name),
    escapeCSV(r.persona_id),
    escapeCSV(r.response || ''),
    escapeCSV(r.error || ''),
  ]);

  const csvContent = [
    `# Service: ${serviceName}`,
    `# Prompt: ${prompt.replace(/\n/g, ' ')}`,
    `# Exported: ${new Date().toLocaleString()}`,
    '',
    headers.join(','),
    ...rows.map((row) => row.join(',')),
  ].join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${serviceName.toLowerCase().replace(/\s+/g, '_')}_feedback.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// PDF export utility
async function exportFeedbackToPDF(serviceId: string) {
  try {
    const response = await fetch(`http://localhost:8000/api/feedback/${serviceId}/export-pdf`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to export PDF');
    }

    // Get filename from header or use default
    const contentDisposition = response.headers.get('Content-Disposition');
    let filename = 'feedback_report.pdf';
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="(.+)"/);
      if (match) filename = match[1];
    }

    // Download the PDF
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('PDF export failed:', error);
    throw error;
  }
}

export function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [service, setService] = useState<Service | null>(null);
  const [personas, setPersonas] = useState<Record<string, Persona>>({});
  const [feedback, setFeedback] = useState<FeedbackResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collectingFeedback, setCollectingFeedback] = useState(false);
  const [feedbackProgress, setFeedbackProgress] = useState<FeedbackProgress | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showClearFeedbackConfirm, setShowClearFeedbackConfirm] = useState(false);
  const [clearingFeedback, setClearingFeedback] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);
  const [showIndividualResponses, setShowIndividualResponses] = useState(false);
  const [provider, setProvider] = useState('modal');
  const [model, setModel] = useState('sauerkraut');

  // Provider change handler
  const handleProviderChange = (newProvider: string, newModel: string) => {
    setProvider(newProvider);
    setModel(newModel);
  };

  useEffect(() => {
    async function fetchData() {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch service and personas in parallel
        const [serviceData, personasData] = await Promise.all([
          servicesApi.getById(id),
          personasApi.getAll(),
        ]);

        setService(serviceData);

        // Create a lookup map for personas
        const personaMap: Record<string, Persona> = {};
        personasData.forEach((p) => {
          personaMap[p.id] = p;
        });
        setPersonas(personaMap);

        // Load persisted feedback if available
        if (serviceData.last_feedback) {
          setFeedback({
            service_id: serviceData.id,
            prompt: serviceData.last_feedback.prompt,
            responses: serviceData.last_feedback.responses,
            total_personas: serviceData.last_feedback.total_personas,
            successful: serviceData.last_feedback.successful,
            failed: serviceData.last_feedback.failed,
          });
        }
      } catch (err) {
        if (err instanceof ApiClientError) {
          setError(err.detail || 'Failed to load service');
        } else {
          setError('Failed to load service');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  // Progress callbacks for live feedback updates
  const handleProgress = useCallback((completed: number, total: number, currentPersona: string) => {
    setFeedbackProgress((prev) => ({
      completed,
      total,
      currentPersona,
      liveResponses: prev?.liveResponses || [],
    }));
  }, []);

  const handlePersonaComplete = useCallback(
    (personaId: string, personaName: string, response: string | null, error: string | null) => {
      setFeedbackProgress((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          liveResponses: [
            ...prev.liveResponses,
            {
              persona_id: personaId,
              persona_name: personaName,
              response: response || '',
              error,
            },
          ],
        };
      });
    },
    []
  );

  const handleCollectFeedback = async () => {
    if (!service) return;

    try {
      setCollectingFeedback(true);
      setError(null);
      setFeedbackProgress({
        completed: 0,
        total: service.persona_ids.length,
        currentPersona: '',
        liveResponses: [],
      });

      // Create persona name lookup
      const personaNames: Record<string, string> = {};
      service.persona_ids.forEach((id) => {
        personaNames[id] = personas[id]?.name || id;
      });

      const response = await feedbackApi.broadcastWithProgress(
        service.id,
        service.prompt || '',
        service.persona_ids,
        personaNames,
        {
          onProgress: handleProgress,
          onPersonaComplete: handlePersonaComplete,
        },
        provider,
        model
      );

      setFeedback(response);
      setFeedbackProgress(null);

      // Save the collected feedback to the service
      await feedbackApi.saveFeedback(service.id, response);

      // Refetch the service to get updated last_feedback and status
      const updatedService = await servicesApi.getById(service.id);
      setService(updatedService);

      toast.success(`Collected feedback from ${response.successful} of ${response.total_personas} personas`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to collect feedback');
        toast.error(err.detail || 'Failed to collect feedback');
      } else {
        setError('Failed to collect feedback');
        toast.error('Failed to collect feedback');
      }
      setFeedbackProgress(null);
    } finally {
      setCollectingFeedback(false);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!service) return;

    const serviceName = service.name;
    try {
      setDeleting(true);
      setShowDeleteConfirm(false);
      await servicesApi.delete(service.id);
      toast.success(`Service "${serviceName}" deleted`);
      navigate('/services');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to delete service');
        toast.error(err.detail || 'Failed to delete service');
      } else {
        setError('Failed to delete service');
        toast.error('Failed to delete service');
      }
      setDeleting(false);
    }
  };

  const handleMarkCompleted = async () => {
    if (!service) return;

    try {
      setError(null);
      const updated = await servicesApi.update(service.id, { status: 'completed' });
      setService(updated);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to update service');
      } else {
        setError('Failed to update service');
      }
    }
  };

  const handleReopen = async () => {
    if (!service) return;

    try {
      setError(null);
      const updated = await servicesApi.update(service.id, { status: 'active' });
      setService(updated);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to reopen service');
      } else {
        setError('Failed to reopen service');
      }
    }
  };

  const handleGenerateSummary = async () => {
    if (!service?.id) return;

    try {
      setGeneratingSummary(true);
      setError(null);

      await feedbackApi.generateSummary(service.id, { model });

      // Refetch service to get updated feedback with summary
      const updatedService = await servicesApi.getById(service.id);
      setService(updatedService);

      toast.success('Summary generated successfully');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to generate summary');
        toast.error(err.detail || 'Failed to generate summary');
      } else {
        setError('Failed to generate summary');
        toast.error('Failed to generate summary');
      }
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleExportPDF = async () => {
    if (!service?.id) return;

    try {
      setExportingPDF(true);
      toast.loading('Generating PDF report...', { id: 'pdf-export' });

      await exportFeedbackToPDF(service.id);

      toast.success('PDF downloaded successfully', { id: 'pdf-export' });
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Failed to export PDF. Please try again.', { id: 'pdf-export' });
    } finally {
      setExportingPDF(false);
    }
  };

  const handleClearFeedback = async () => {
    if (!service?.id) return;

    try {
      setClearingFeedback(true);
      setShowClearFeedbackConfirm(false);
      setError(null);

      await feedbackApi.clearFeedback(service.id);

      // Clear local state
      setFeedback(null);

      // Refetch service to get updated state
      const updatedService = await servicesApi.getById(service.id);
      setService(updatedService);

      toast.success('Feedback cleared successfully');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to clear feedback');
        toast.error(err.detail || 'Failed to clear feedback');
      } else {
        setError('Failed to clear feedback');
        toast.error('Failed to clear feedback');
      }
    } finally {
      setClearingFeedback(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3 text-gray-500">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Loading service...</span>
        </div>
      </div>
    );
  }

  if (error && !service) {
    return (
      <div className="space-y-6">
        <Link to="/services" className="text-gray-500 hover:text-gray-700 inline-flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Services
        </Link>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  if (!service) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link to="/services" className="text-gray-500 hover:text-gray-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{service.name}</h1>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[service.status]}`}>
                {service.status}
              </span>
            </div>
            <p className="text-gray-500 text-sm mt-1">{service.id}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link
            to={`/services/${service.id}/edit`}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            Edit
          </Link>
          <button
            onClick={handleDeleteClick}
            disabled={deleting}
            className="text-red-600 hover:text-red-800 text-sm"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Service Info */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
        <p className="text-gray-600">{service.description}</p>

        <div className="mt-4 pt-4 border-t border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-2">Feedback Prompt</h2>
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-gray-700">{service.prompt || 'No prompt configured'}</p>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100">
          <h2 className="font-semibold text-gray-900 mb-2">
            Assigned Personas ({service.persona_ids.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {service.persona_ids.map((personaId) => (
              <Link
                key={personaId}
                to={`/chat/${personaId}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm hover:bg-blue-100 transition-colors"
              >
                <span>{personas[personaId]?.name || personaId}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Provider Selector */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-3">AI Provider Settings</h2>
        <ProviderSelector
          provider={provider}
          model={model}
          onProviderChange={handleProviderChange}
          disabled={collectingFeedback || generatingSummary}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 flex-wrap">
        {service.status !== 'completed' && (
          <button
            onClick={handleCollectFeedback}
            disabled={collectingFeedback || !service.prompt}
            className="btn btn-primary"
          >
            {collectingFeedback ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Collecting Feedback...
              </span>
            ) : (
              'Collect Feedback'
            )}
          </button>
        )}
        {(service.status === 'active' || service.status === 'draft') && (
          <button
            onClick={handleMarkCompleted}
            className="btn btn-secondary"
          >
            Mark as Completed
          </button>
        )}
        {!service.prompt && service.status !== 'completed' && (
          <span className="text-sm text-gray-500 self-center">
            Add a prompt to collect feedback
          </span>
        )}
        {service.status === 'completed' && (
          <>
            <button
              onClick={handleReopen}
              className="btn btn-secondary"
            >
              Reopen
            </button>
            <span className="text-sm text-green-600 self-center flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Completed
            </span>
          </>
        )}
      </div>

      {/* Feedback Progress */}
      {feedbackProgress && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Collecting Feedback</h2>
            <span className="text-sm text-gray-500">
              {feedbackProgress.completed} of {feedbackProgress.total} personas
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
              <span>
                {feedbackProgress.currentPersona
                  ? `Querying ${feedbackProgress.currentPersona}...`
                  : feedbackProgress.completed === feedbackProgress.total
                    ? 'Complete!'
                    : 'Starting...'}
              </span>
              <span>{Math.round((feedbackProgress.completed / feedbackProgress.total) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${(feedbackProgress.completed / feedbackProgress.total) * 100}%` }}
              />
            </div>
          </div>

          {/* Live Results */}
          {feedbackProgress.liveResponses.length > 0 && (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {feedbackProgress.liveResponses.map((response) => (
                <div
                  key={response.persona_id}
                  className={`border rounded-lg p-3 ${
                    response.error ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 ${
                        response.error ? 'bg-red-500' : 'bg-green-500'
                      }`}
                    >
                      {response.error ? '✕' : '✓'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm">{response.persona_name}</p>
                      {response.error ? (
                        <p className="text-red-600 text-xs mt-1">{response.error}</p>
                      ) : (
                        <p className="text-gray-600 text-xs mt-1 line-clamp-2">{response.response}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Feedback Section - Redesigned for better UX */}
      {feedback && !feedbackProgress && (
        <div className="space-y-4">
          {/* Feedback Header Card */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h2 className="text-lg font-semibold text-gray-900">Feedback Collected</h2>
                <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  {feedback.successful} of {feedback.total_personas} responses
                </span>
                {feedback.failed > 0 && (
                  <span className="px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                    {feedback.failed} failed
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => exportFeedbackToCSV(service.name, feedback.prompt, feedback.responses)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Export feedback to CSV"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  CSV
                </button>
                <button
                  onClick={handleExportPDF}
                  disabled={exportingPDF}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Export feedback report as PDF (includes AI summary)"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  {exportingPDF ? 'Exporting...' : 'PDF'}
                </button>
                <button
                  onClick={() => setShowClearFeedbackConfirm(true)}
                  disabled={clearingFeedback}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                  title="Clear all feedback"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  {clearingFeedback ? 'Clearing...' : 'Clear'}
                </button>
              </div>
            </div>
          </div>

          {/* AI Summary - Most Important, Shows First */}
          <FeedbackSummaryCard
            summary={service.last_feedback?.summary || null}
            isGenerating={generatingSummary}
            onGenerateSummary={handleGenerateSummary}
            hasResponses={feedback.successful > 0}
          />

          {/* Individual Responses - Collapsible */}
          <div className="card">
            <button
              onClick={() => setShowIndividualResponses(!showIndividualResponses)}
              className="w-full flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <svg
                  className={`w-5 h-5 text-gray-400 transition-transform ${showIndividualResponses ? 'rotate-90' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <h2 className="text-lg font-semibold text-gray-900">Individual Responses</h2>
                <span className="text-sm text-gray-500">({feedback.responses.length} personas)</span>
              </div>
              <span className="text-sm text-blue-600">
                {showIndividualResponses ? 'Hide' : 'Show'} details
              </span>
            </button>

            {showIndividualResponses && (
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
                {feedback.responses.map((response) => (
                  <div
                    key={response.persona_id}
                    className={`border rounded-lg p-4 ${
                      response.error ? 'border-red-200 bg-red-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                        {response.persona_name.charAt(0).toUpperCase()}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-gray-900">{response.persona_name}</h3>
                          <Link
                            to={`/chat/${response.persona_id}`}
                            state={{
                              context: {
                                serviceName: service.name,
                                question: feedback.prompt,
                                previousResponse: response.response
                              }
                            }}
                            className="text-xs text-blue-600 hover:underline"
                          >
                            Chat
                          </Link>
                        </div>

                        {response.error ? (
                          <p className="text-red-600 text-sm">{response.error}</p>
                        ) : (
                          <p className="text-gray-600">{response.response}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Timestamps */}
      <div className="text-xs text-gray-400 flex gap-4">
        <span>Created: {new Date(service.created_at).toLocaleString()}</span>
        <span>Updated: {new Date(service.updated_at).toLocaleString()}</span>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Service"
        message={`Are you sure you want to delete "${service.name}"? This will also delete all associated feedback. This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      {/* Clear Feedback Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showClearFeedbackConfirm}
        title="Clear Feedback"
        message={`Are you sure you want to clear all feedback for "${service.name}"? This will delete all collected responses and the AI summary. The service status will be reset to draft.`}
        confirmLabel="Clear Feedback"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleClearFeedback}
        onCancel={() => setShowClearFeedbackConfirm(false)}
      />
    </div>
  );
}
