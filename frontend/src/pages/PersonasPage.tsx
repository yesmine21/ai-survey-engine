/**
 * Personas Page Component
 *
 * Main page for viewing and managing AI personas. Displays personas in either
 * card or list view with support for search, filtering, and bulk operations.
 *
 * Features:
 * - Card/List view toggle with localStorage persistence
 * - Real-time search across name, occupation, ID, traits, education
 * - Filter by age range and tech savviness
 * - Selection mode for bulk delete operations
 * - Confirmation dialog for deletions
 * - Clickable persona names in list view
 * - Responsive grid layout
 *
 * State Management:
 * - personas: All personas from backend
 * - viewMode: 'card' or 'list' (persisted in localStorage)
 * - selectionMode: Toggle for showing checkboxes
 * - selectedPersonas: Set of selected persona IDs for bulk operations
 * - filters: searchQuery, ageFilter, techFilter
 *
 * Navigation:
 * - Click persona card/name → PersonaDetailPage
 * - "New Persona" button → CreatePersonaPage
 * - "Generate AI Personas" button → GeneratePersonaPage
 * - "Chat" icon → MessengerPage (with persona pre-selected)
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { personasApi, ApiClientError } from '../api';
import { PersonaCard, PersonaAvatar } from '../components/personas';
import type { Persona } from '../types';

/**
 * Get badge styling for tech savviness level.
 * Matches the color scheme used in PersonaCard component.
 *
 * @param level - Tech savviness level (High/Medium/Low)
 * @returns Tailwind CSS classes for badge styling
 */
function getTechBadgeStyle(level: string | null): string {
  switch (level?.toLowerCase()) {
    case 'advanced':
    case 'high':
      return 'bg-emerald-100 text-emerald-800';
    case 'intermediate':
    case 'moderate':
      return 'bg-blue-100 text-blue-800';
    case 'beginner':
    case 'low':
      return 'bg-amber-100 text-amber-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Get display name (first part before " - ")
function getDisplayName(name: string): string {
  return name.includes(' - ') ? name.split(' - ')[0] : name;
}

export function PersonasPage() {
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Persist view mode in localStorage
  const [viewMode, setViewMode] = useState<'card' | 'list'>(() => {
    const saved = localStorage.getItem('personasViewMode');
    return (saved === 'list' || saved === 'card') ? saved : 'card';
  });

  // Filter states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [ageFilter, setAgeFilter] = useState<string>('all');
  const [techFilter, setTechFilter] = useState<string>('all');

  // Selection states for bulk delete
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedPersonas, setSelectedPersonas] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Save view mode to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('personasViewMode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    async function fetchPersonas() {
      try {
        setLoading(true);
        setError(null);
        const data = await personasApi.getAll();
        setPersonas(data);
      } catch (err) {
        if (err instanceof ApiClientError) {
          setError(`Failed to load personas: ${err.detail || err.message}`);
        } else {
          setError('Failed to load personas. Please check if the backend is running.');
        }
        console.error('Error fetching personas:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchPersonas();
  }, []);

  // Get unique values for filters
  const uniqueAges = Array.from(new Set(personas.map(p => p.demographics.age_range).filter(Boolean)));
  const uniqueTechLevels = Array.from(new Set(personas.map(p => p.technology.tech_savviness).filter(Boolean)));

  // Filter personas
  const filteredPersonas = personas.filter((persona) => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesName = persona.name.toLowerCase().includes(query);
      const matchesOccupation = persona.demographics.occupation?.toLowerCase().includes(query);
      const matchesId = persona.id.toLowerCase().includes(query);
      const matchesTraits = persona.personality.traits.some(trait => trait.toLowerCase().includes(query));
      const matchesEducation = persona.demographics.education?.toLowerCase().includes(query);

      if (!matchesName && !matchesOccupation && !matchesId && !matchesTraits && !matchesEducation) {
        return false;
      }
    }

    // Age filter
    if (ageFilter !== 'all' && persona.demographics.age_range !== ageFilter) return false;

    // Tech filter
    if (techFilter !== 'all' && persona.technology.tech_savviness !== techFilter) return false;

    return true;
  });

  const clearFilters = () => {
    setSearchQuery('');
    setAgeFilter('all');
    setTechFilter('all');
  };

  const hasActiveFilters = searchQuery !== '' || ageFilter !== 'all' || techFilter !== 'all';

  // Selection handlers
  const toggleSelectAll = () => {
    if (selectedPersonas.size === filteredPersonas.length) {
      setSelectedPersonas(new Set());
    } else {
      setSelectedPersonas(new Set(filteredPersonas.map(p => p.id)));
    }
  };

  const toggleSelectPersona = (personaId: string) => {
    const newSelected = new Set(selectedPersonas);
    if (newSelected.has(personaId)) {
      newSelected.delete(personaId);
    } else {
      newSelected.add(personaId);
    }
    setSelectedPersonas(newSelected);
  };

  const handleBulkDelete = async () => {
    setIsDeleting(true);
    try {
      // Delete all selected personas
      await Promise.all(
        Array.from(selectedPersonas).map(id => personasApi.delete(id))
      );

      // Refresh personas list
      const data = await personasApi.getAll();
      setPersonas(data);
      setSelectedPersonas(new Set());
      setShowDeleteConfirm(false);
      setSelectionMode(false);
    } catch (err) {
      console.error('Error deleting personas:', err);
      alert('Failed to delete some personas. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleSelectionMode = () => {
    if (selectionMode) {
      // Exiting selection mode - clear selections
      setSelectedPersonas(new Set());
    }
    setSelectionMode(!selectionMode);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Personas</h1>
          <p className="text-gray-600 mt-1">
            AI personas representing Munich citizens
          </p>
        </div>
        <div className="flex gap-3">
          {/* Selection Mode Toggle */}
          {!loading && !error && personas.length > 0 && (
            <button
              onClick={toggleSelectionMode}
              className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                selectionMode
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {selectionMode ? (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  Select
                </>
              )}
            </button>
          )}

          {/* View Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('card')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'card'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Card View"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="List View"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          <Link
            to="/personas/generate"
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            Generate AI Personas
          </Link>
          <Link to="/personas/new" className="btn btn-primary">
            + New Persona
          </Link>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectionMode && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {selectedPersonas.size > 0 ? (
              <>
                <span className="text-sm font-medium text-blue-900">
                  {selectedPersonas.size} persona{selectedPersonas.size !== 1 ? 's' : ''} selected
                </span>
                <button
                  onClick={() => setSelectedPersonas(new Set())}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  Clear selection
                </button>
              </>
            ) : (
              <button
                onClick={toggleSelectAll}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Select All
              </button>
            )}
          </div>
          {selectedPersonas.size > 0 && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete Selected
            </button>
          )}
        </div>
      )}

      {/* Search and Filters */}
      {!loading && !error && personas.length > 0 && (
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-3">
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search by name, occupation, ID, traits, or education..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <svg
              className="absolute left-3 top-3 h-5 w-5 text-gray-400"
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
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            <span className="text-sm font-medium text-gray-700">Filter by:</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {/* Age Filter */}
            <div className="flex items-center gap-2">
              <label htmlFor="age-filter" className="text-sm text-gray-600">Age:</label>
              <select
                id="age-filter"
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All</option>
                {uniqueAges.sort().map((age) => (
                  <option key={age} value={age}>
                    {age}
                  </option>
                ))}
              </select>
            </div>

            {/* Tech Level Filter */}
            <div className="flex items-center gap-2">
              <label htmlFor="tech-filter" className="text-sm text-gray-600">Tech Level:</label>
              <select
                id="tech-filter"
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All</option>
                {uniqueTechLevels.map((tech) => (
                  <option key={tech} value={tech}>
                    {tech}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex items-center gap-3 text-gray-500">
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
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
            <span>Loading personas...</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-red-500 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="text-red-800 font-medium">Error</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Empty State - No personas at all */}
      {!loading && !error && personas.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg
              className="w-12 h-12 mx-auto"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            No personas yet
          </h3>
          <p className="text-gray-500 mb-4">
            Create your first persona to start getting feedback.
          </p>
          <Link to="/personas/new" className="btn btn-primary inline-flex">
            + Create Persona
          </Link>
        </div>
      )}

      {/* Empty State - No results after filtering */}
      {!loading && !error && personas.length > 0 && filteredPersonas.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No personas found</h3>
          <p className="text-gray-500 mb-4">
            No personas match the selected filters.
          </p>
          <button
            onClick={clearFilters}
            className="btn btn-secondary inline-flex"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Personas Display */}
      {!loading && !error && filteredPersonas.length > 0 && (
        <>
          {viewMode === 'card' ? (
            /* Card View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPersonas.map((persona) => {
                const isSelected = selectedPersonas.has(persona.id);
                return (
                  <div key={persona.id} className="relative">
                    {selectionMode && (
                      <div className="absolute top-3 left-3 z-10 bg-white rounded shadow-sm p-1">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectPersona(persona.id)}
                          className="h-5 w-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    )}
                    <PersonaCard persona={persona} />
                  </div>
                );
              })}
            </div>
          ) : (
            /* List View */
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {selectionMode && (
                      <th className="px-6 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={selectedPersonas.size === filteredPersonas.length && filteredPersonas.length > 0}
                          onChange={toggleSelectAll}
                          className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                      </th>
                    )}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Persona
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Demographics
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tech Level
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Traits
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPersonas.map((persona) => {
                    const displayName = getDisplayName(persona.name);
                    const isSelected = selectedPersonas.has(persona.id);
                    return (
                    <tr key={persona.id} className="hover:bg-gray-50 transition-colors">
                      {selectionMode && (
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleSelectPersona(persona.id)}
                            className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </td>
                      )}
                      <td className="px-6 py-4">
                        <Link to={`/personas/${persona.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                          <PersonaAvatar
                            personaId={persona.id}
                            personaName={displayName}
                            size="md"
                            ageRange={persona.demographics.age_range || undefined}
                            occupation={persona.demographics.occupation || undefined}
                            techSavviness={persona.technology.tech_savviness || undefined}
                          />
                          <div className="min-w-0">
                            <div className="font-medium text-gray-900 truncate hover:text-blue-600">{displayName}</div>
                            <div className="text-sm text-gray-500 truncate">{persona.id}</div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="text-gray-900">{persona.demographics.occupation || 'N/A'}</div>
                          <div className="text-gray-500">
                            {persona.demographics.age_range || 'N/A'} • {persona.demographics.education || 'N/A'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-1 text-xs rounded-full font-medium ${getTechBadgeStyle(persona.technology.tech_savviness)}`}>
                          {persona.technology.tech_savviness || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {persona.personality.traits.slice(0, 2).map((trait, idx) => (
                            <span key={idx} className="inline-flex px-2 py-0.5 text-xs rounded bg-gray-50 text-gray-600">
                              {trait}
                            </span>
                          ))}
                          {persona.personality.traits.length > 2 && (
                            <span className="inline-flex px-2 py-0.5 text-xs text-gray-400">
                              +{persona.personality.traits.length - 2} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/chat/${persona.id}`}
                            className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Chat"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                          </Link>
                          <Link
                            to={`/personas/${persona.id}`}
                            className="text-gray-600 hover:text-gray-700 p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </Link>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Stats Footer */}
      {!loading && !error && filteredPersonas.length > 0 && (
        <div className="text-sm text-gray-500 text-center pt-4 border-t border-gray-100">
          Showing {filteredPersonas.length} of {personas.length} persona{personas.length !== 1 ? 's' : ''}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Delete {selectedPersonas.size} persona{selectedPersonas.size !== 1 ? 's' : ''}?
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  This action cannot be undone. All feedback and conversation history for these personas will be permanently deleted.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isDeleting}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBulkDelete}
                    disabled={isDeleting}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {isDeleting ? (
                      <>
                        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Deleting...
                      </>
                    ) : (
                      'Delete'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
