/**
 * Avatar generation utilities using DiceBear API
 * https://www.dicebear.com/
 */

export type AvatarStyle =
  | 'avataaars'      // Cartoon style (diverse, expressive)
  | 'bottts'         // Robot style
  | 'personas'       // Professional 3D avatars
  | 'lorelei'        // Illustrated female personas
  | 'micah'          // Illustrated personas
  | 'initials';      // Just initials (fallback)

interface PersonaAvatarConfig {
  ageRange?: string;
  occupation?: string;
  techSavviness?: string;
  name?: string;
  traits?: string[];
}

/**
 * Detect likely gender from name (for avatar style selection)
 */
function detectGenderFromName(name: string): 'male' | 'female' | 'neutral' {
  const femaleIndicators = ['anna', 'maria', 'emma', 'sophie', 'lisa', 'julia', 'sarah', 'laura', 'elena', 'nina'];
  const maleIndicators = ['michael', 'thomas', 'andreas', 'stefan', 'peter', 'alexander', 'markus', 'franz', 'hans', 'klaus'];

  const lowerName = name.toLowerCase();

  if (femaleIndicators.some(indicator => lowerName.includes(indicator))) {
    return 'female';
  }
  if (maleIndicators.some(indicator => lowerName.includes(indicator))) {
    return 'male';
  }
  return 'neutral';
}

/**
 * Select the best avatar style based on persona characteristics
 */
function selectAvatarStyle(config: PersonaAvatarConfig): AvatarStyle {
  // Use personas style - professional 3D avatars without funny expressions
  // More serious and professional than avataaars
  return 'personas';
}

/**
 * Build avatar customization parameters based on persona data
 */
function buildAvatarParams(config: PersonaAvatarConfig, style: AvatarStyle): string {
  // DiceBear v7 API doesn't support custom parameters the way we're trying to use them
  // The seed (persona ID) will create consistent, unique avatars for each persona
  // Future: could explore DiceBear's newer API versions or premium features for customization
  return '';
}

/**
 * Generate a consistent avatar URL for a persona using DiceBear API
 *
 * @param seed - Unique identifier (persona ID or name)
 * @param config - Persona characteristics for customization
 * @returns URL to the generated avatar image
 */
export function getAvatarUrl(seed: string, config: PersonaAvatarConfig = {}): string {
  // Use DiceBear with adventurer-neutral style
  // This style is professional, diverse, and works well without complex parameters
  const baseUrl = 'https://api.dicebear.com/9.x';
  const style = 'adventurer-neutral'; // Gender-neutral, professional illustrated avatars

  // Create a consistent seed that includes persona characteristics
  // This creates natural variation based on the persona's attributes
  let enhancedSeed = seed;

  // Add age to seed for variation
  if (config.ageRange) {
    const age = parseInt(config.ageRange);
    enhancedSeed = `${seed}-${age}`;
  }

  // Add gender hint to seed (helps with natural variation)
  if (config.name) {
    const gender = detectGenderFromName(config.name);
    enhancedSeed = `${enhancedSeed}-${gender}`;
  }

  const encodedSeed = encodeURIComponent(enhancedSeed);

  // Use simple, reliable parameters that work with adventurer-neutral
  const params = new URLSearchParams({
    seed: encodedSeed,
    backgroundColor: 'b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf', // Soft pastel backgrounds
  });

  return `${baseUrl}/${style}/svg?${params.toString()}`;
}

/**
 * Get fallback gradient color for avatars (when image fails to load)
 */
export function getAvatarGradient(id: string): string {
  const gradients = [
    'from-blue-400 to-blue-600',
    'from-emerald-400 to-emerald-600',
    'from-purple-400 to-purple-600',
    'from-amber-400 to-amber-600',
    'from-rose-400 to-rose-600',
    'from-cyan-400 to-cyan-600',
    'from-indigo-400 to-indigo-600',
    'from-teal-400 to-teal-600',
  ];
  const index = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return gradients[index % gradients.length];
}
