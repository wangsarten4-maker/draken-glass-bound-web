/**
 * Converts root-relative local asset paths (e.g. "/src/assets/..." or "/assets/...")
 * into relative "./" paths so they work on both root domains and GitHub Pages
 * project subpaths (https://<user>.github.io/<repo>/).
 */
export function resolveAssetUrl(path: string | undefined | null): string {
  if (!path) return '';
  const trimmed = path.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('/api/')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return `.${trimmed}`;
  }
  return trimmed;
}
