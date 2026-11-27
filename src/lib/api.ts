// ==============================================================================
// OrbitForm Central API Client Configuration
// Supports local NanoJS runtime and production deployment on orbitform.space
// ==============================================================================

export const API_BASE: string = (() => {
  if (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host !== "localhost" && host !== "127.0.0.1") {
      return "https://api.orbitform.space";
    }
  }
  return "http://localhost:8787";
})();

export const SUBMIT_ENDPOINT: string = `${API_BASE}/submit`;

export async function fetchWithFallback<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
