import { Link } from 'react-router-dom';
import type { Persona } from '../../types';

interface PersonaCardProps {
  persona: Persona;
}

// Generate avatar color based on persona id
function getAvatarColor(id: string): string {
  const colors = [
    'bg-blue-500',
    'bg-emerald-500',
    'bg-purple-500',
    'bg-amber-500',
    'bg-rose-500',
    'bg-cyan-500',
    'bg-indigo-500',
    'bg-teal-500',
  ];
  const index = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[index % colors.length];
}

// Get initials from name
function getInitials(name: string): string {
  const parts = name.split(' ').filter(p => p.length > 0);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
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
    <Link
      to={`/personas/${id}`}
      className="block group"
    >
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200">
        {/* Header with Avatar */}
        <div className="flex items-start gap-4 mb-4">
          {/* Avatar */}
          <div
            className={`w-14 h-14 rounded-full ${getAvatarColor(id)} flex items-center justify-center text-white font-semibold text-lg flex-shrink-0`}
          >
            {getInitials(displayName)}
          </div>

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
      </div>
    </Link>
  );
}
