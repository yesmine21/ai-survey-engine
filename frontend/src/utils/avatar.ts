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
  // Use avataaars for all personas for consistency
  // This style is the most versatile and works well for all demographics
  return 'avataaars';
}

/**
 * Build avatar customization parameters based on persona data
 */
function buildAvatarParams(config: PersonaAvatarConfig, style: AvatarStyle): string {
  const params = new URLSearchParams();
  const { ageRange, name, techSavviness } = config;

  // Set background based on personality (light colors)
  params.set('backgroundColor', 'b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf');

  // Customization for avataaars style based on persona characteristics
  if (style === 'avataaars') {
    // Detect gender for appropriate features
    const gender = name ? detectGenderFromName(name) : 'neutral';

    // Age-based features
    if (ageRange) {
      const age = parseInt(ageRange);

      if (age >= 60) {
        // Seniors: glasses, gray/white hair
        params.set('accessories', 'prescription01,prescription02');
        params.set('top', 'shortHair,eyepatch');
        params.set('hairColor', 'silverGray');
        if (gender === 'male') {
          params.set('facialHair', 'beardLight,beardMedium');
          params.set('facialHairColor', 'silverGray');
        }
      } else if (age >= 45) {
        // Middle-aged: professional look
        params.set('accessories', 'prescription02,sunglasses');
        params.set('top', 'shortHair,shortHairShortFlat');
        params.set('hairColor', 'brown,black,silverGray');
        if (gender === 'male') {
          params.set('facialHair', 'beardLight');
        }
      } else if (age >= 25) {
        // Adults: varied styles
        params.set('accessories', 'sunglasses,prescription01');
        params.set('top', 'shortHair,longHair');
        params.set('hairColor', 'auburn,black,blonde,brown');
      } else {
        // Young adults: modern styles
        params.set('accessories', 'sunglasses');
        params.set('top', 'longHair,shortHair,hat');
        params.set('hairColor', 'auburn,black,blonde,brown,red');
      }
    }

    // Tech savviness affects clothing
    if (techSavviness === 'High' || techSavviness === 'Advanced') {
      params.set('clothe', 'hoodie,shirtCrewNeck,collarSweater');
    } else if (techSavviness === 'Low' || techSavviness === 'Beginner') {
      params.set('clothe', 'blazerShirt,blazerSweater');
    } else {
      params.set('clothe', 'shirtCrewNeck,collarSweater,overall');
    }
  }

  return params.toString();
}

/**
 * Generate a consistent avatar URL for a persona using DiceBear API
 *
 * @param seed - Unique identifier (persona ID or name)
 * @param config - Persona characteristics for customization
 * @returns URL to the generated avatar image
 */
export function getAvatarUrl(seed: string, config: PersonaAvatarConfig = {}): string {
  const baseUrl = 'https://api.dicebear.com/7.x';
  const encodedSeed = encodeURIComponent(seed);

  const style = selectAvatarStyle(config);
  const params = buildAvatarParams(config, style);

  return `${baseUrl}/${style}/svg?seed=${encodedSeed}&${params}`;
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
