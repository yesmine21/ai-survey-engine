import { Link } from 'react-router-dom';
import { PersonaAvatar } from './PersonaAvatar';
import type { Persona } from '../../types';

interface PersonaCardProps {
  persona: Persona;
}

// Tech savviness badge color
function getTechBadgeStyle(level: string | null): string {
  switch (level?.toLowerCase()) {
    case 'advanced':
      return 'bg-emerald-100 text-emerald-800';
    case 'intermediate':
      return 'bg-blue-100 text-blue-800';
    case 'beginner':
      return 'bg-amber-100 text-amber-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Age emoji based on range
function getAgeEmoji(ageRange: string | null): string {
  if (!ageRange) return '';
  const age = parseInt(ageRange.split('-')[0]);
  if (age >= 60) return '👴';
  if (age >= 45) return '🧑‍💼';
  if (age >= 30) return '👨‍💻';
  return '🧑';
}

export function PersonaCard({ persona }: PersonaCardProps) {
  const { id, name, demographics, personality, technology, behavior } = persona;

  // Extract display name (first part before " - ")
  const displayName = name.includes(' - ') ? name.split(' - ')[0] : name;
  const role = name.includes(' - ') ? name.split(' - ')[1] : '';

  return (
    <div className="relative bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 group">
      {/* Chat Icon Button - Top Right */}
      <Link
        to={`/chat/${id}`}
        onClick={(e) => e.stopPropagation()}
        className="absolute top-4 right-4 p-2 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors z-10"
        title="Start Chat"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      </Link>

      {/* Main Card Content - Links to Detail Page */}
      <Link to={`/personas/${id}`} className="block">
        {/* Header with Avatar */}
        <div className="flex items-start gap-4 mb-4 pr-10">
          {/* Avatar */}
          <PersonaAvatar
            personaId={id}
            personaName={displayName}
            size="lg"
            ageRange={demographics.age_range || undefined}
            occupation={demographics.occupation || undefined}
            techSavviness={technology.tech_savviness || undefined}
          />

          {/* Name and Role */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 text-lg group-hover:text-blue-600 transition-colors truncate">
              {displayName}
            </h3>
            {role && (
              <p className="text-sm text-gray-500 truncate">{role}</p>
            )}
          </div>
        </div>

        {/* Demographics Row */}
        <div className="flex flex-wrap items-center gap-2 mb-4 text-sm text-gray-600">
          {demographics.age_range && (
            <span className="flex items-center gap-1">
              {getAgeEmoji(demographics.age_range)} {demographics.age_range}
            </span>
          )}
          {demographics.occupation && (
            <>
              <span className="text-gray-300">•</span>
              <span className="truncate">{demographics.occupation}</span>
            </>
          )}
        </div>

        {/* Tech Savviness & Behavior Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          {technology.tech_savviness && (
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-medium ${getTechBadgeStyle(technology.tech_savviness)}`}
            >
              {technology.tech_savviness}
            </span>
          )}
          {behavior.usage_frequency && (
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
              {behavior.usage_frequency} user
            </span>
          )}
          {personality.communication_style && (
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
              {personality.communication_style}
            </span>
          )}
        </div>

        {/* Personality Traits */}
        {personality.traits.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {personality.traits.slice(0, 3).map((trait, index) => (
              <span
                key={index}
                className="px-2 py-0.5 bg-gray-50 text-gray-600 rounded text-xs"
              >
                {trait}
              </span>
            ))}
            {personality.traits.length > 3 && (
              <span className="px-2 py-0.5 text-gray-400 text-xs">
                +{personality.traits.length - 3} more
              </span>
            )}
          </div>
        )}

        {/* Devices */}
        {technology.preferred_devices.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 text-gray-400">
            {technology.preferred_devices.map((device, index) => (
              <span key={index} className="text-sm">
                {device === 'Smartphone' && '📱'}
                {device === 'Tablet' && '📲'}
                {device === 'Desktop' && '🖥️'}
                {device === 'Laptop' && '💻'}
              </span>
            ))}
            <span className="text-xs text-gray-400 ml-1">
              {technology.preferred_devices.join(', ')}
            </span>
          </div>
        )}
      </Link>
    </div>
  );
}
