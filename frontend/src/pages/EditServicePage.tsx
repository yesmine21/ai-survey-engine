import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { servicesApi, personasApi, ApiClientError } from '../api';
import { FormField, TextInput, TextArea } from '../components/forms/FormField';
import type { ServiceUpdate, Persona } from '../types';

export function EditServicePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loadingPersonas, setLoadingPersonas] = useState(true);
  const [loadingService, setLoadingService] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<ServiceUpdate & { id: string }>({
    id: '',
    name: '',
    description: '',
    prompt: '',
    persona_ids: [],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Persona filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAge, setFilterAge] = useState('');
  const [filterTech, setFilterTech] = useState('');

  // Fetch service and personas on mount
  useEffect(() => {
    async function fetchData() {
      if (!id) return;

      try {
        // Fetch service and personas in parallel
        const [serviceData, personasData] = await Promise.all([
          servicesApi.getById(id),
          personasApi.getAll(),
        ]);

        // Populate form with existing data
        setFormData({
          id: serviceData.id,
          name: serviceData.name,
          description: serviceData.description,
          prompt: serviceData.prompt || '',
          persona_ids: serviceData.persona_ids || [],
        });
        setPersonas(personasData);
      } catch (err) {
        if (err instanceof ApiClientError) {
          setError(err.detail || 'Failed to load service');
        } else {
          setError('Failed to load service');
        }
      } finally {
        setLoadingService(false);
        setLoadingPersonas(false);
      }
    }
    fetchData();
  }, [id]);

  const handlePersonaToggle = (personaId: string) => {
    setFormData((prev) => ({
      ...prev,
      persona_ids: prev.persona_ids?.includes(personaId)
        ? prev.persona_ids.filter((pid) => pid !== personaId)
        : [...(prev.persona_ids || []), personaId],
    }));
  };

  // Filter personas based on search and filters
  const filteredPersonas = personas.filter((persona) => {
    // Search filter
    const matchesSearch = !searchQuery ||
      persona.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      persona.demographics.occupation?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      persona.id.toLowerCase().includes(searchQuery.toLowerCase());

    // Age filter
    const matchesAge = !filterAge || persona.demographics.age_range === filterAge;

    // Tech filter
    const matchesTech = !filterTech || persona.technology.tech_savviness === filterTech;

    return matchesSearch && matchesAge && matchesTech;
  });

  // Select/Deselect all filtered personas
  const handleSelectAll = () => {
    const filteredIds = filteredPersonas.map(p => p.id);
    setFormData((prev) => ({
      ...prev,
      persona_ids: [...new Set([...(prev.persona_ids || []), ...filteredIds])],
    }));
  };

  const handleDeselectAll = () => {
    const filteredIds = new Set(filteredPersonas.map(p => p.id));
    setFormData((prev) => ({
      ...prev,
      persona_ids: (prev.persona_ids || []).filter(id => !filteredIds.has(id)),
    }));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.description?.trim()) {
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

    if (!validate() || !id) return;

    try {
      setSubmitting(true);
      setError(null);

      const updateData: ServiceUpdate = {
        name: formData.name,
        description: formData.description,
        prompt: formData.prompt,
        persona_ids: formData.persona_ids,
      };

      await servicesApi.update(id, updateData);
      toast.success(`Service "${formData.name}" updated successfully`);
      navigate(`/services/${id}`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to update service');
        toast.error(err.detail || 'Failed to update service');
      } else {
        setError('An unexpected error occurred');
        toast.error('Failed to update service');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingService) {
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

  if (error && !formData.name) {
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

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link to={`/services/${id}`} className="text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Edit Service</h1>
          <p className="text-gray-600 mt-1">
            ID: <code className="bg-gray-100 px-1 rounded text-sm">{formData.id}</code>
          </p>
        </div>
      </div>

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
                value={formData.name || ''}
                onChange={(v) => {
                  setFormData((prev) => ({ ...prev, name: v }));
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                placeholder="e.g., Pothole Reporting App"
                error={!!errors.name}
              />
            </FormField>

            <FormField
              label="Description"
              htmlFor="description"
              required
              error={errors.description}
              hint="Describe what this service does"
            >
              <TextArea
                id="description"
                value={formData.description || ''}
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
            <>
              {/* Search and Filters */}
              <div className="space-y-3 mb-4">
                {/* Search */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search by name, occupation, or ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <svg
                    className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>

                {/* Filters Row */}
                <div className="flex gap-3">
                  <select
                    value={filterAge}
                    onChange={(e) => setFilterAge(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  >
                    <option value="">All Ages</option>
                    <option value="18-24">18-24</option>
                    <option value="25-34">25-34</option>
                    <option value="35-44">35-44</option>
                    <option value="45-54">45-54</option>
                    <option value="55-64">55-64</option>
                    <option value="65+">65+</option>
                  </select>

                  <select
                    value={filterTech}
                    onChange={(e) => setFilterTech(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  >
                    <option value="">All Tech Levels</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAll}
                      className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      Select All ({filteredPersonas.length})
                    </button>
                    <button
                      type="button"
                      onClick={handleDeselectAll}
                      className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      Deselect All
                    </button>
                  </div>
                  <p className="text-sm text-gray-500">
                    {formData.persona_ids?.length || 0} selected
                  </p>
                </div>
              </div>

              {/* Persona List - Scrollable */}
              <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg">
                {filteredPersonas.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 text-sm">
                    No personas match your filters
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3">
                    {filteredPersonas.map((persona) => (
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
                            {persona.demographics.age_range} • {persona.technology.tech_savviness}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
          <Link to={`/services/${id}`} className="text-gray-600 hover:text-gray-800">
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
                Saving...
              </span>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
