import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { servicesApi, personasApi, ApiClientError } from '../api';
import { FormField, TextInput, TextArea } from '../components/forms/FormField';
import { DraftRestorePrompt } from '../components/ui';
import { useFormDraft } from '../hooks';
import type { ServiceCreate, Persona } from '../types';

const initialServiceData: ServiceCreate = {
  id: '',
  name: '',
  description: '',
  prompt: '',
  persona_ids: [],
};

export function CreateServicePage() {
  const navigate = useNavigate();
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loadingPersonas, setLoadingPersonas] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<ServiceCreate>(initialServiceData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Draft saving
  const {
    showRestorePrompt,
    draftSavedAt,
    saveDraft,
    loadDraft,
    clearDraft,
    dismissRestorePrompt,
  } = useFormDraft<ServiceCreate>('create_service');

  // Save draft whenever form data changes
  useEffect(() => {
    if (formData.name || formData.description) {
      saveDraft(formData);
    }
  }, [formData, saveDraft]);

  // Handle restore draft
  const handleRestoreDraft = () => {
    const draft = loadDraft();
    if (draft) {
      setFormData(draft as ServiceCreate);
      toast.success('Draft restored');
    }
  };

  // Fetch available personas
  useEffect(() => {
    async function fetchPersonas() {
      try {
        const data = await personasApi.getAll();
        setPersonas(data);
      } catch (err) {
        console.error('Error fetching personas:', err);
      } finally {
        setLoadingPersonas(false);
      }
    }
    fetchPersonas();
  }, []);

  // Auto-generate ID from name
  const handleNameChange = (name: string) => {
    setFormData((prev) => ({
      ...prev,
      name,
      id: name
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '_')
        .substring(0, 50),
    }));
    if (errors.name) {
      setErrors((prev) => ({ ...prev, name: '' }));
    }
  };

  const handlePersonaToggle = (personaId: string) => {
    setFormData((prev) => ({
      ...prev,
      persona_ids: prev.persona_ids?.includes(personaId)
        ? prev.persona_ids.filter((id) => id !== personaId)
        : [...(prev.persona_ids || []), personaId],
    }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!formData.prompt?.trim()) {
      newErrors.prompt = 'Feedback prompt is required';
    }
    if (!formData.persona_ids || formData.persona_ids.length === 0) {
      newErrors.personas = 'Select at least one persona';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setSubmitting(true);
      setError(null);
      await servicesApi.create(formData);
      clearDraft(); // Clear saved draft on success
      toast.success(`Service "${formData.name}" created successfully`);
      navigate('/services');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to create service');
        toast.error(err.detail || 'Failed to create service');
      } else {
        setError('An unexpected error occurred');
        toast.error('Failed to create service');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to="/services" className="text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Service</h1>
          <p className="text-gray-600 mt-1">Define a new Munich city service for feedback</p>
        </div>
      </div>

      {/* Draft Restore Prompt */}
      {showRestorePrompt && (
        <DraftRestorePrompt
          savedAt={draftSavedAt}
          onRestore={handleRestoreDraft}
          onDiscard={() => {
            clearDraft();
            dismissRestorePrompt();
          }}
        />
      )}

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-800">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="card space-y-6">
        {/* Service Details */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Service Details</h2>
          <div className="space-y-4">
            <FormField label="Service Name" htmlFor="name" required error={errors.name}>
              <TextInput
                id="name"
                value={formData.name}
                onChange={handleNameChange}
                placeholder="e.g., Pothole Reporting App"
                error={!!errors.name}
              />
            </FormField>

            {formData.id && (
              <p className="text-xs text-gray-500 -mt-2">
                ID: <code className="bg-gray-100 px-1 rounded">{formData.id}</code>
              </p>
            )}

            <FormField
              label="Description"
              htmlFor="description"
              required
              error={errors.description}
              hint="Describe what this service does"
            >
              <TextArea
                id="description"
                value={formData.description}
                onChange={(v) => {
                  setFormData((prev) => ({ ...prev, description: v }));
                  if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
                }}
                placeholder="e.g., A mobile app that allows citizens to report road damage and potholes"
                rows={3}
                error={!!errors.description}
              />
            </FormField>
          </div>
        </div>

        {/* Feedback Prompt */}
        <div className="pt-4 border-t border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Feedback Prompt</h2>
          <FormField
            label="Question for Personas"
            htmlFor="prompt"
            required
            error={errors.prompt}
            hint="The question that will be sent to all selected personas"
          >
            <TextArea
              id="prompt"
              value={formData.prompt || ''}
              onChange={(v) => {
                setFormData((prev) => ({ ...prev, prompt: v }));
                if (errors.prompt) setErrors((prev) => ({ ...prev, prompt: '' }));
              }}
              placeholder="e.g., What features would encourage you to use this service regularly?"
              rows={4}
              error={!!errors.prompt}
            />
          </FormField>
        </div>

        {/* Persona Selection */}
        <div className="pt-4 border-t border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Select Personas</h2>
          <p className="text-sm text-gray-500 mb-4">
            Choose which personas will provide feedback on this service
          </p>

          {errors.personas && <p className="text-sm text-red-600 mb-2">{errors.personas}</p>}

          {loadingPersonas ? (
            <div className="text-gray-500 text-sm">Loading personas...</div>
          ) : personas.length === 0 ? (
            <div className="bg-gray-50 rounded-lg p-4 text-center">
              <p className="text-gray-500 text-sm mb-2">No personas available</p>
              <Link to="/personas/new" className="text-blue-600 text-sm hover:underline">
                Create a persona first
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {personas.map((persona) => (
                <label
                  key={persona.id}
                  className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                    formData.persona_ids?.includes(persona.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.persona_ids?.includes(persona.id) || false}
                    onChange={() => handlePersonaToggle(persona.id)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{persona.name}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {persona.demographics.occupation || persona.id}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          )}

          {formData.persona_ids && formData.persona_ids.length > 0 && (
            <p className="text-sm text-gray-500 mt-3">
              {formData.persona_ids.length} persona{formData.persona_ids.length !== 1 ? 's' : ''}{' '}
              selected
            </p>
          )}
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
          <Link to="/services" className="text-gray-600 hover:text-gray-800">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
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
                Creating...
              </span>
            ) : (
              'Create Service'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
