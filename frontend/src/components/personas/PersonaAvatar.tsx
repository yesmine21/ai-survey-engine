import { useState } from 'react';
import { getAvatarUrl, getAvatarGradient } from '../../utils/avatar';

interface PersonaAvatarProps {
  personaId: string;
  personaName: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showFallback?: boolean;
  // Persona characteristics for customization
  ageRange?: string;
  occupation?: string;
  techSavviness?: string;
  traits?: string[];
}

// Size mapping
const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

// Get initials from name
function getInitials(name: string): string {
  const parts = name.split(' ').filter(p => p.length > 0);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function PersonaAvatar({
  personaId,
  personaName,
  size = 'md',
  showFallback = true,
  ageRange,
  occupation,
  techSavviness,
  traits,
}: PersonaAvatarProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Pass persona characteristics for smart avatar generation
  const avatarUrl = getAvatarUrl(personaId, {
    ageRange,
    occupation,
    techSavviness,
    name: personaName,
    traits,
  });
  const gradient = getAvatarGradient(personaId);
  const initials = getInitials(personaName);
  const sizeClass = sizeClasses[size];

  // If image failed or fallback is disabled, show colored circle
  if (imageError || !showFallback) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-semibold flex-shrink-0`}
      >
        {initials}
      </div>
    );
  }

  return (
    <div className={`${sizeClass} rounded-full flex-shrink-0 relative overflow-hidden bg-gray-100`}>
      {/* Loading state - show initials while loading */}
      {!imageLoaded && (
        <div
          className={`absolute inset-0 bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-semibold`}
        >
          {initials}
        </div>
      )}

      {/* Avatar image */}
      <img
        src={avatarUrl}
        alt={personaName}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        onLoad={() => setImageLoaded(true)}
        onError={() => setImageError(true)}
      />
    </div>
  );
}
