// Server side helper for calling the backend API.
// The base URL comes from an environment variable and never reaches the browser.
interface ApiOptions extends RequestInit {
  token?: string;
  correlationId?: string | null;
  next?: { revalidate?: number };
}

export function apiFetch(path: string, { token, correlationId, ...init }: ApiOptions = {}) {
  const baseUrl = process.env.API_BASE_URL;
  if (!baseUrl) throw new Error("API_BASE_URL is not set");

  const headers = new Headers(init.headers);
  if (init.body) headers.set("content-type", "application/json");
  if (token) headers.set("authorization", `Bearer ${token}`);
  if (correlationId) headers.set("x-correlation-id", correlationId);

  return fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
    signal: AbortSignal.timeout(10_000),
    ...init,
    headers,
  });
}
