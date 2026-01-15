import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { personasApi, ApiClientError } from '../api';
import { ConfirmDialog } from '../components/ui';
import { PersonaAvatar } from '../components/personas';
import type { Persona } from '../types';

export function PersonaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [persona, setPersona] = useState<Persona | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    async function fetchPersona() {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);
        const data = await personasApi.getById(id);
        setPersona(data);
      } catch (err) {
        if (err instanceof ApiClientError) {
          setError(err.detail || 'Failed to load persona');
        } else {
          setError('Failed to load persona');
        }
      } finally {
        setLoading(false);
      }
    }

    fetchPersona();
  }, [id]);

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!persona) return;

    const personaName = persona.name;
    try {
      setDeleting(true);
      setShowDeleteConfirm(false);
      await personasApi.delete(persona.id);
      toast.success(`Persona "${personaName}" deleted`);
      navigate('/personas');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to delete persona');
        toast.error(err.detail || 'Failed to delete persona');
      } else {
        setError('Failed to delete persona');
        toast.error('Failed to delete persona');
      }
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3 text-gray-500">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading persona...</span>
        </div>
      </div>
    );
  }

  if (error && !persona) {
    return (
      <div className="space-y-6">
        <Link to="/personas" className="text-gray-500 hover:text-gray-700 inline-flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Personas
        </Link>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  if (!persona) return null;

  const displayName = persona.name.includes(' - ') ? persona.name.split(' - ')[0] : persona.name;
  const initials = displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link to="/personas" className="text-gray-500 hover:text-gray-700">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <PersonaAvatar
            personaId={persona.id}
            personaName={displayName}
            size="lg"
            ageRange={persona.demographics.age_range || undefined}
            occupation={persona.demographics.occupation || undefined}
            techSavviness={persona.technology.tech_savviness || undefined}
            traits={persona.personality.traits || undefined}
          />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{persona.name}</h1>
            <p className="text-gray-500">{persona.demographics.occupation || 'AI Persona'}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            to={`/personas/${persona.id}/edit`}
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

      {/* Quick Info Badges */}
      <div className="flex flex-wrap gap-2">
        {persona.demographics.age_range && (
          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
            {persona.demographics.age_range} years
          </span>
        )}
        {persona.technology.tech_savviness && (
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
            {persona.technology.tech_savviness}
          </span>
        )}
        {persona.personality.communication_style && (
          <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
            {persona.personality.communication_style}
          </span>
        )}
        {persona.behavior.risk_tolerance && (
          <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
            {persona.behavior.risk_tolerance}
          </span>
        )}
      </div>

      {/* System Prompt */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-2">System Prompt</h2>
        <p className="text-gray-600 whitespace-pre-wrap">{persona.system_prompt}</p>
      </div>

      {/* Demographics & Personality */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Demographics</h2>
          <dl className="space-y-2">
            {persona.demographics.age_range && (
              <div>
                <dt className="text-sm text-gray-500">Age Range</dt>
                <dd className="text-gray-900">{persona.demographics.age_range}</dd>
              </div>
            )}
            {persona.demographics.occupation && (
              <div>
                <dt className="text-sm text-gray-500">Occupation</dt>
                <dd className="text-gray-900">{persona.demographics.occupation}</dd>
              </div>
            )}
            {persona.demographics.education && (
              <div>
                <dt className="text-sm text-gray-500">Education</dt>
                <dd className="text-gray-900">{persona.demographics.education}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Personality</h2>
          {persona.personality.traits.length > 0 && (
            <div className="mb-3">
              <p className="text-sm text-gray-500 mb-1">Traits</p>
              <div className="flex flex-wrap gap-1">
                {persona.personality.traits.map((trait) => (
                  <span key={trait} className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                    {trait}
                  </span>
                ))}
              </div>
            </div>
          )}
          <dl className="space-y-2">
            {persona.personality.communication_style && (
              <div>
                <dt className="text-sm text-gray-500">Communication</dt>
                <dd className="text-gray-900">{persona.personality.communication_style}</dd>
              </div>
            )}
            {persona.personality.decision_making_style && (
              <div>
                <dt className="text-sm text-gray-500">Decision Making</dt>
                <dd className="text-gray-900">{persona.personality.decision_making_style}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Technology & Behavior */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Technology</h2>
          <dl className="space-y-2">
            {persona.technology.tech_savviness && (
              <div>
                <dt className="text-sm text-gray-500">Tech Savviness</dt>
                <dd className="text-gray-900">{persona.technology.tech_savviness}</dd>
              </div>
            )}
            {persona.technology.preferred_devices.length > 0 && (
              <div>
                <dt className="text-sm text-gray-500">Preferred Devices</dt>
                <dd className="text-gray-900">{persona.technology.preferred_devices.join(', ')}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Behavior</h2>
          <dl className="space-y-2">
            {persona.behavior.usage_frequency && (
              <div>
                <dt className="text-sm text-gray-500">Usage Frequency</dt>
                <dd className="text-gray-900">{persona.behavior.usage_frequency}</dd>
              </div>
            )}
            {persona.behavior.attention_span && (
              <div>
                <dt className="text-sm text-gray-500">Attention Span</dt>
                <dd className="text-gray-900">{persona.behavior.attention_span}</dd>
              </div>
            )}
            {persona.behavior.risk_tolerance && (
              <div>
                <dt className="text-sm text-gray-500">Risk Tolerance</dt>
                <dd className="text-gray-900">{persona.behavior.risk_tolerance}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Values & Goals */}
      {(persona.values_and_goals.background ||
        persona.values_and_goals.values.length > 0 ||
        persona.values_and_goals.goals.length > 0 ||
        persona.values_and_goals.frustrations.length > 0) && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Values & Goals</h2>

          {persona.values_and_goals.background && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-1">Background</p>
              <p className="text-gray-700">{persona.values_and_goals.background}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {persona.values_and_goals.values.length > 0 && (
              <div>
                <p className="text-sm text-gray-500 mb-1">Values</p>
                <ul className="text-sm text-gray-700 list-disc list-inside">
                  {persona.values_and_goals.values.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              </div>
            )}
            {persona.values_and_goals.goals.length > 0 && (
              <div>
                <p className="text-sm text-gray-500 mb-1">Goals</p>
                <ul className="text-sm text-gray-700 list-disc list-inside">
                  {persona.values_and_goals.goals.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>
            )}
            {persona.values_and_goals.frustrations.length > 0 && (
              <div>
                <p className="text-sm text-gray-500 mb-1">Frustrations</p>
                <ul className="text-sm text-gray-700 list-disc list-inside">
                  {persona.values_and_goals.frustrations.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Profile Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accessibility & Identity */}
        {(persona.accessibility?.accessibility_needs || persona.accessibility?.assistive_technology ||
          persona.identity?.ethnicity || persona.identity?.sexual_orientation || persona.identity?.gender_identity) && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">Identity & Accessibility</h2>
            <dl className="space-y-2">
              {persona.identity?.ethnicity && (
                <div>
                  <dt className="text-sm text-gray-500">Ethnicity / Cultural Background</dt>
                  <dd className="text-gray-900">{persona.identity.ethnicity}</dd>
                </div>
              )}
              {persona.identity?.sexual_orientation && (
                <div>
                  <dt className="text-sm text-gray-500">Sexual Orientation</dt>
                  <dd className="text-gray-900">{persona.identity.sexual_orientation}</dd>
                </div>
              )}
              {persona.identity?.gender_identity && (
                <div>
                  <dt className="text-sm text-gray-500">Gender Identity</dt>
                  <dd className="text-gray-900">{persona.identity.gender_identity}</dd>
                </div>
              )}
              {persona.accessibility?.accessibility_needs && (
                <div>
                  <dt className="text-sm text-gray-500">Accessibility Needs</dt>
                  <dd className="text-gray-900">{persona.accessibility.accessibility_needs}</dd>
                </div>
              )}
              {persona.accessibility?.assistive_technology && (
                <div>
                  <dt className="text-sm text-gray-500">Assistive Technology</dt>
                  <dd className="text-gray-900">{persona.accessibility.assistive_technology}</dd>
                </div>
              )}
            </dl>
          </div>
        )}

        {/* Family & Household */}
        {(persona.family?.household_type || persona.family?.dependents) && (
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-3">Family & Household</h2>
            <dl className="space-y-2">
              {persona.family?.household_type && (
                <div>
                  <dt className="text-sm text-gray-500">Household Type</dt>
                  <dd className="text-gray-900">{persona.family.household_type}</dd>
                </div>
              )}
              {persona.family?.dependents && (
                <div>
                  <dt className="text-sm text-gray-500">Dependents</dt>
                  <dd className="text-gray-900">{persona.family.dependents}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>

      {/* Socioeconomic Context */}
      {(persona.socioeconomic?.employment_status || persona.socioeconomic?.housing_situation || persona.socioeconomic?.income_level) && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-3">Socioeconomic Context</h2>
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {persona.socioeconomic?.employment_status && (
              <div>
                <dt className="text-sm text-gray-500">Employment Status</dt>
                <dd className="text-gray-900">{persona.socioeconomic.employment_status}</dd>
              </div>
            )}
            {persona.socioeconomic?.housing_situation && (
              <div>
                <dt className="text-sm text-gray-500">Housing Situation</dt>
                <dd className="text-gray-900">{persona.socioeconomic.housing_situation}</dd>
              </div>
            )}
            {persona.socioeconomic?.income_level && (
              <div>
                <dt className="text-sm text-gray-500">Income Level</dt>
                <dd className="text-gray-900">{persona.socioeconomic.income_level}</dd>
              </div>
            )}
          </dl>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Link to={`/chat/${persona.id}`} className="btn btn-primary">
          Start Chat
        </Link>
        <Link to={`/personas/${persona.id}/feedback`} className="btn btn-secondary">
          View Feedback History
        </Link>
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Persona"
        message={`Are you sure you want to delete "${persona.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}
