export const IS_STATIC_MODE = import.meta.env.VITE_STATIC_MODE === 'true';

export function resolveAssetUrl(url?: string | null): string {
  const trimmed = url?.trim() || '';
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed;
  return `${normalizedBase}${normalizedPath}`;
}
