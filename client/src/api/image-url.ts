
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function imageUrl(url: string | null | undefined): string {
  if (!url) return '';

  // Keep absolute URLs and data URLs unchanged.
  if (/^(https?:|data:|blob:)/i.test(url)) {
    return url;
  }

  // Resolve backend-uploaded images against the API domain.
  if (url.startsWith('/uploads/')) {
    return API_BASE_URL ? `${API_BASE_URL}${url}` : url;
  }

  return url;
}
