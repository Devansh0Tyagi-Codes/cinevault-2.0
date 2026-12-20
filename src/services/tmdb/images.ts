const TMDB_IMAGE_BASE_URL =
  import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p';

export type PosterSize = 'w185' | 'w342' | 'w500' | 'w780' | 'original';
export type BackdropSize = 'w300' | 'w780' | 'w1280' | 'original';
export type ProfileSize = 'w45' | 'w185' | 'h632' | 'original';
export type LogoSize = 'w45' | 'w92' | 'w154' | 'w185' | 'w300' | 'w500' | 'original';

/**
 * Generates an inline SVG data URI placeholder for missing media artwork.
 * Matches the Obsidian Studio Carbon & Cobalt palette.
 */
export function getPlaceholderImageUri(
  title: string = 'Cinema Archive',
  type: 'poster' | 'backdrop' | 'profile' | 'logo' = 'poster'
): string {
  const isPoster = type === 'poster';
  const isProfile = type === 'profile';
  const isLogo = type === 'logo';

  const width = isProfile ? 185 : isLogo ? 92 : isPoster ? 500 : 1280;
  const height = isProfile ? 278 : isLogo ? 92 : isPoster ? 750 : 720;
  const safeTitle = title.replace(/[<>&"']/g, '');

  if (isProfile) {
    const initials = safeTitle
      .split(' ')
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'CP';

    const profileSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#09090B"/>
  <rect x="6" y="6" width="${width - 12}" height="${height - 12}" rx="8" fill="#101013" stroke="#27272A" stroke-width="1.5"/>
  <circle cx="50%" cy="40%" r="32" fill="#18181C" stroke="#38383E" stroke-width="2"/>
  <circle cx="50%" cy="34%" r="14" fill="#A1A1AA"/>
  <path d="M ${width / 2 - 20} ${height * 0.4 + 18} Q ${width / 2} ${height * 0.4 - 2} ${width / 2 + 20} ${height * 0.4 + 18} Z" fill="#A1A1AA"/>
  <text x="50%" y="65%" font-family="Outfit, Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#FAFAFA" text-anchor="middle" dominant-baseline="middle">
    ${safeTitle.length > 18 ? safeTitle.slice(0, 16) + '...' : safeTitle}
  </text>
  <text x="50%" y="75%" font-family="Plus Jakarta Sans, sans-serif" font-size="10" font-weight="600" fill="#71717A" text-anchor="middle" dominant-baseline="middle">
    [${initials}]
  </text>
</svg>`.trim();
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(profileSvg)}`;
  }

  if (isLogo) {
    const logoSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" rx="12" fill="#101013" stroke="#27272A" stroke-width="1.5"/>
  <text x="50%" y="50%" font-family="Plus Jakarta Sans, sans-serif" font-size="11" font-weight="700" fill="#A1A1AA" text-anchor="middle" dominant-baseline="middle">
    OTT
  </text>
</svg>`.trim();
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg)}`;
  }

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="#09090B"/>
  <rect x="20" y="20" width="${width - 40}" height="${height - 40}" rx="10" fill="#101013" stroke="#27272A" stroke-width="1.5"/>
  <circle cx="50%" cy="38%" r="${isPoster ? '28' : '36'}" fill="#18181C" stroke="#38383E" stroke-width="2"/>
  <polygon points="${isPoster ? '245,280 260,288 245,296' : '632,266 652,276 632,286'}" fill="#FAFAFA"/>
  <text x="50%" y="48%" font-family="Outfit, Plus Jakarta Sans, sans-serif" font-size="${isPoster ? '19' : '26'}" font-weight="700" fill="#FAFAFA" text-anchor="middle" dominant-baseline="middle">
    ${safeTitle.length > 28 ? safeTitle.slice(0, 26) + '...' : safeTitle}
  </text>
  <text x="50%" y="54%" font-family="Plus Jakarta Sans, sans-serif" font-size="${isPoster ? '11' : '13'}" font-weight="500" fill="#71717A" letter-spacing="0.1em" text-anchor="middle" dominant-baseline="middle">
    [ ARCHIVAL STILL UNAVAILABLE ]
  </text>
</svg>`.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Constructs a fully qualified official TMDB image URL with fallback protection.
 */
export function getPosterUrl(
  path: string | null | undefined,
  size: PosterSize = 'w500',
  title: string = 'Film Poster'
): string {
  if (!path || typeof path !== 'string' || path.trim() === '') {
    return getPlaceholderImageUri(title, 'poster');
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${TMDB_IMAGE_BASE_URL}/${size}${cleanPath}`;
}

/**
 * Constructs a fully qualified official TMDB backdrop URL with fallback protection.
 */
export function getBackdropUrl(
  path: string | null | undefined,
  size: BackdropSize = 'w1280',
  title: string = 'Cinematography Still'
): string {
  if (!path || typeof path !== 'string' || path.trim() === '') {
    return getPlaceholderImageUri(title, 'backdrop');
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${TMDB_IMAGE_BASE_URL}/${size}${cleanPath}`;
}

/**
 * Constructs a fully qualified official TMDB profile headshot URL with fallback protection.
 */
export function getProfileUrl(
  path: string | null | undefined,
  size: ProfileSize = 'w185',
  name: string = 'Cast Member'
): string {
  if (!path || typeof path !== 'string' || path.trim() === '') {
    return getPlaceholderImageUri(name, 'profile');
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${TMDB_IMAGE_BASE_URL}/${size}${cleanPath}`;
}

/**
 * Constructs a fully qualified official TMDB provider logo URL with fallback protection.
 */
export function getProviderLogoUrl(
  path: string | null | undefined,
  size: LogoSize = 'w92'
): string {
  if (!path || typeof path !== 'string' || path.trim() === '') {
    return getPlaceholderImageUri('Provider', 'logo');
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${TMDB_IMAGE_BASE_URL}/${size}${cleanPath}`;
}
