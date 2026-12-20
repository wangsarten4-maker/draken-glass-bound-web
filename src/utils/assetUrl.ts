export function getApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL || '').trim();
  return raw ? raw.replace(/\/+$/, '') : '';
}

export function resolveApiUrl(apiPath: string): string {
  const normalizedPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

/**
 * Converts root-relative local asset paths (e.g. "/src/assets/..." or "/assets/...")
 * into relative "./" paths so they work on both root domains and GitHub Pages
 * project subpaths (https://<user>.github.io/<repo>/), and prepends
 * VITE_API_BASE_URL for backend-served /api/ uploads when hosted statically.
 */
export function resolveAssetUrl(path: string | undefined | null): string {
  if (!path) return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/api/')) {
    return resolveApiUrl(trimmed);
  }
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return `.${trimmed}`;
  }
  return trimmed;
}

