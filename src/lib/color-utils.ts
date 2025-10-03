
'use client';

/**
 * Calculates whether a given background color is light or dark.
 * Returns 'black' for light backgrounds and 'white' for dark backgrounds.
 * @param hexColor The background color in hex format (e.g., '#RRGGBB').
 */
export function getTextColorForBackground(hexColor: string): 'black' | 'white' {
  // Remove the hash at the start if it's there
  const color = hexColor.charAt(0) === '#' ? hexColor.slice(1) : hexColor;

  // Convert hex to RGB
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);

  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance > 0.5 ? 'black' : 'white';
}
