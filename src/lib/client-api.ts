// Browser side fetch helper. Throws an ApiError that keeps the HTTP status and
// the message sent by the API.
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.message ?? "Something went wrong");
  return body as T;
}
