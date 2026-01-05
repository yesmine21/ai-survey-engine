import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { servicesApi, feedbackApi, personasApi, ApiClientError } from '../api';
import type { Service, FeedbackResponse, Persona } from '../types';

const statusColors = {
  draft: 'bg-gray-100 text-gray-700',
  active: 'bg-green-100 text-green-700',
  completed: 'bg-blue-100 text-blue-700',
};

export function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [service, setService] = useState<Service | null>(null);
  const [personas, setPersonas] = useState<Record<string, Persona>>({});
  const [feedback, setFeedback] = useState<FeedbackResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collectingFeedback, setCollectingFeedback] = useState(false);
  const [deleting, setDeleting] = useState(false);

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

  const handleCollectFeedback = async () => {
    if (!service) return;

    try {
      setCollectingFeedback(true);
      setError(null);

      const response = await feedbackApi.broadcast({ service_id: service.id });
      setFeedback(response);

      // Refetch the service to get updated last_feedback and status
      const updatedService = await servicesApi.getById(service.id);
      setService(updatedService);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to collect feedback');
      } else {
        setError('Failed to collect feedback');
      }
    } finally {
      setCollectingFeedback(false);
    }
  };

  const handleDelete = async () => {
    if (!service || !confirm('Are you sure you want to delete this service?')) return;

    try {
      setDeleting(true);
      await servicesApi.delete(service.id);
      navigate('/services');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to delete service');
      } else {
        setError('Failed to delete service');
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
            onClick={handleDelete}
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
                state={{ serviceContext: service.prompt, serviceName: service.name }}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm hover:bg-blue-100 transition-colors"
              >
                <span>{personas[personaId]?.name || personaId}</span>
              </Link>
            ))}
          </div>
        </div>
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
        {service.status === 'active' && (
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

      {/* Feedback Results */}
      {feedback && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Feedback Results</h2>
            <div className="text-sm text-gray-500">
              {feedback.successful} of {feedback.total_personas} responses
            </div>
          </div>

          <div className="space-y-4">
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
                        state={{ serviceContext: service.prompt, serviceName: service.name }}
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

          {/* Summary Stats */}
          {feedback.failed > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500">
              {feedback.failed} persona{feedback.failed !== 1 ? 's' : ''} failed to respond
            </div>
          )}
        </div>
      )}

      {/* Timestamps */}
      <div className="text-xs text-gray-400 flex gap-4">
        <span>Created: {new Date(service.created_at).toLocaleString()}</span>
        <span>Updated: {new Date(service.updated_at).toLocaleString()}</span>
      </div>
    </div>
  );
}
