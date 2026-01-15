import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { personasApi, ApiClientError } from '../api';
import { ProviderSelector } from '../components/ui';
import type { Persona } from '../types';

export function GeneratePersonaPage() {
  const navigate = useNavigate();

  // Form state
  const [ageRange, setAgeRange] = useState<string>('');
  const [occupation, setOccupation] = useState<string>('');
  const [techSavviness, setTechSavviness] = useState<string>('');
  const [ethnicity, setEthnicity] = useState<string>('');
  const [customEthnicity, setCustomEthnicity] = useState<string>('');
  const [sexualOrientation, setSexualOrientation] = useState<string>('');
  const [customOrientation, setCustomOrientation] = useState<string>('');
  const [genderIdentity, setGenderIdentity] = useState<string>('');
  const [customGender, setCustomGender] = useState<string>('');
  const [batchMode, setBatchMode] = useState(false);
  const [batchCount, setBatchCount] = useState(3);
  const [provider, setProvider] = useState('openai');
  const [model, setModel] = useState('gpt-4o');

  // Generation state
  const [generating, setGenerating] = useState(false);
  const [generatedPersonas, setGeneratedPersonas] = useState<Persona[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Provider change handler
  const handleProviderChange = (newProvider: string, newModel: string) => {
    setProvider(newProvider);
    setModel(newModel);
  };

  // Handle single persona generation
  const handleGenerateSingle = async () => {
    try {
      setGenerating(true);
      setError(null);
      setSuccessMessage(null);

      const response = await personasApi.generate({
        age_range: ageRange || null,
        occupation: occupation || null,
        tech_savviness: techSavviness || null,
        ethnicity: ethnicity === 'Other' ? customEthnicity : ethnicity || null,
        sexual_orientation: sexualOrientation === 'Other' ? customOrientation : sexualOrientation || null,
        gender_identity: genderIdentity === 'Other' ? customGender : genderIdentity || null,
        provider: provider as any,
        model: model,
      });

      setGeneratedPersonas([response.persona]);
      setSuccessMessage(
        response.saved
          ? 'Persona generated and saved successfully!'
          : 'Persona generated but could not be saved (may already exist)'
      );
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to generate persona');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setGenerating(false);
    }
  };

  // Handle batch persona generation
  const handleGenerateBatch = async () => {
    try {
      setGenerating(true);
      setError(null);
      setSuccessMessage(null);

      const response = await personasApi.generateBatch({
        count: batchCount,
        provider: provider as any,
        model: model,
        diverse: true,
      });

      setGeneratedPersonas(response.personas);
      setSuccessMessage(
        `Generated ${response.total_generated} personas, saved ${response.total_saved} to database`
      );
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.detail || 'Failed to generate personas');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (batchMode) {
      handleGenerateBatch();
    } else {
      handleGenerateSingle();
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-2">
          <Link
            to="/personas"
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            Generate AI Personas
          </h1>
        </div>
        <p className="text-gray-600 ml-9">
          Use AI to generate realistic Munich resident personas for testing city
          services
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Generation Mode Toggle */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Generation Mode
          </label>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setBatchMode(false)}
              className={`flex-1 py-3 px-4 rounded-lg border-2 transition-colors ${
                !batchMode
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="font-medium">Single Persona</div>
              <div className="text-xs mt-1">Generate one persona with specific constraints</div>
            </button>
            <button
              type="button"
              onClick={() => setBatchMode(true)}
              className={`flex-1 py-3 px-4 rounded-lg border-2 transition-colors ${
                batchMode
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="font-medium">Batch Generation</div>
              <div className="text-xs mt-1">Generate multiple diverse personas</div>
            </button>
          </div>
        </div>

        {/* Batch Count (only for batch mode) */}
        {batchMode && (
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Personas
            </label>
            <input
              type="number"
              value={batchCount}
              onChange={(e) => setBatchCount(parseInt(e.target.value) || 1)}
              min="1"
              max="50"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Generate between 1 and 50 personas at once
            </p>
          </div>
        )}

        {/* Constraints (only for single mode) */}
        {!batchMode && (
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h2 className="text-lg font-medium text-gray-900">
              Constraints (Optional)
            </h2>
            <p className="text-sm text-gray-600">
              Leave blank for completely random generation
            </p>

            {/* Age Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Age Range
              </label>
              <select
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Any Age</option>
                <option value="18-24">18-24</option>
                <option value="25-34">25-34</option>
                <option value="35-44">35-44</option>
                <option value="45-54">45-54</option>
                <option value="55-64">55-64</option>
                <option value="65+">65+</option>
              </select>
            </div>

            {/* Occupation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Occupation Sector
              </label>
              <input
                type="text"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                placeholder="e.g., Engineering, Healthcare, Education"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Tech Savviness */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tech Savviness
              </label>
              <select
                value={techSavviness}
                onChange={(e) => setTechSavviness(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Any Level</option>
                <option value="Beginner">Beginner</option>
                <option value="Moderate">Moderate</option>
                <option value="Tech-savvy">Tech-savvy</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            {/* Ethnicity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ethnicity / Cultural Background
              </label>
              <select
                value={ethnicity}
                onChange={(e) => setEthnicity(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Any Ethnicity</option>
                <option value="German">German</option>
                <option value="Turkish-German">Turkish-German</option>
                <option value="Greek">Greek</option>
                <option value="Italian">Italian</option>
                <option value="Balkan (Serbian/Croatian)">Balkan (Serbian/Croatian)</option>
                <option value="Middle Eastern (Arab/Persian)">Middle Eastern (Arab/Persian)</option>
                <option value="Asian (Chinese/Indian/Vietnamese/Korean)">Asian (Chinese/Indian/Vietnamese/Korean)</option>
                <option value="Eastern European (Polish/Romanian/Russian)">Eastern European (Polish/Romanian/Russian)</option>
                <option value="Mixed heritage">Mixed heritage</option>
                <option value="Other">Other</option>
              </select>

              {/* Custom ethnicity input - shows when "Other" is selected */}
              {ethnicity === 'Other' && (
                <input
                  type="text"
                  value={customEthnicity}
                  onChange={(e) => setCustomEthnicity(e.target.value)}
                  placeholder="Please specify..."
                  className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}
            </div>

            {/* Sexual Orientation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sexual Orientation
              </label>
              <select
                value={sexualOrientation}
                onChange={(e) => setSexualOrientation(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Any Orientation</option>
                <option value="Heterosexual">Heterosexual</option>
                <option value="Gay">Gay</option>
                <option value="Lesbian">Lesbian</option>
                <option value="Bisexual">Bisexual</option>
                <option value="Pansexual">Pansexual</option>
                <option value="Asexual">Asexual</option>
                <option value="Queer">Queer</option>
                <option value="Questioning">Questioning</option>
                <option value="Prefer not to say">Prefer not to say</option>
                <option value="Other">Other</option>
              </select>

              {/* Custom orientation input - shows when "Other" is selected */}
              {sexualOrientation === 'Other' && (
                <input
                  type="text"
                  value={customOrientation}
                  onChange={(e) => setCustomOrientation(e.target.value)}
                  placeholder="Please specify..."
                  className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}
            </div>

            {/* Gender Identity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender Identity
              </label>
              <select
                value={genderIdentity}
                onChange={(e) => setGenderIdentity(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Any Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Genderfluid">Genderfluid</option>
                <option value="Genderqueer">Genderqueer</option>
                <option value="Agender">Agender</option>
                <option value="Transgender">Transgender</option>
                <option value="Prefer not to say">Prefer not to say</option>
                <option value="Other">Other</option>
              </select>

              {/* Custom gender input - shows when "Other" is selected */}
              {genderIdentity === 'Other' && (
                <input
                  type="text"
                  value={customGender}
                  onChange={(e) => setCustomGender(e.target.value)}
                  placeholder="Please specify..."
                  className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <svg
                className="w-5 h-5 text-red-400 mr-3"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex">
              <svg
                className="w-5 h-5 text-green-400 mr-3"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Provider Selector */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900 mb-3">
            AI Provider Settings
          </h2>
          <ProviderSelector
            provider={provider}
            model={model}
            onProviderChange={handleProviderChange}
            disabled={generating}
          />
        </div>

        {/* Submit Button */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={generating}
            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {generating ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Generating...
              </span>
            ) : (
              `Generate ${batchMode ? 'Personas' : 'Persona'}`
            )}
          </button>
          <Link
            to="/personas"
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </Link>
        </div>
      </form>

      {/* Generated Personas Display */}
      {generatedPersonas.length > 0 && (
        <div className="mt-8 space-y-4">
          <h2 className="text-xl font-bold text-gray-900">
            Generated Personas ({generatedPersonas.length})
          </h2>
          <div className="grid gap-4">
            {generatedPersonas.map((persona) => (
              <div
                key={persona.id}
                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {persona.name}
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Age:</span>{' '}
                        <span className="text-gray-900">
                          {persona.demographics.age_range}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Occupation:</span>{' '}
                        <span className="text-gray-900">
                          {persona.demographics.occupation}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Tech Level:</span>{' '}
                        <span className="text-gray-900">
                          {persona.technology.tech_savviness}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Communication:</span>{' '}
                        <span className="text-gray-900">
                          {persona.personality.communication_style}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-3">
                      {persona.system_prompt}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate(`/personas/${persona.id}`)}
                    className="ml-4 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
