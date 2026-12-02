import { Familjen_Grotesk, IBM_Plex_Mono } from 'next/font/google';

// =============================================================================
// Type system: two families, three roles.
//   --font-body  Familjen Grotesk  display + body (weights carry hierarchy)
//   --font-mono  IBM Plex Mono     eyebrows, meta, status, year
//
// Familjen Grotesk is drawn by Familjen STHLM. A grotesk with Stockholm
// roots and enough character at display size to escape the Inter/Helvetica
// default. Served through next/font so it is self-hosted and preloaded.
// =============================================================================

export const fontBody = Familjen_Grotesk({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  style: ['normal'],
  variable: '--font-body',
  display: 'swap',
});

// Mono is IBM Plex Mono outright — confident, slightly humanist, no
// terminal ornament. Used for eyebrows, status, years, and labels.
export const fontMono = IBM_Plex_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500'],
  style: ['normal'],
  variable: '--font-mono',
  display: 'swap',
});
