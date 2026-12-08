// Custom error for failed API calls: carries status, code and field details.
export class ApiError extends Error {
  status: number;
  code: string;
  details?: Record<string, string>;

  constructor(status: number, code: string, message: string, details?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
// The single place that calls the server: cookie, JSON and errors handled once.
// T = the expected response shape, chosen by the caller: api<LeadsResponse>(...)
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { headers, ...rest } = options;

  const res = await fetch(`/api${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...headers },
    ...rest,
  });

  const body = await res.json().catch(() => null);
// fetch doesn't throw on 4xx/5xx, so turn them into ApiError
  if (!res.ok) {
    const err = body?.error;
    throw new ApiError(
      res.status,
      err?.code ?? "UNKNOWN",
      err?.message ?? "Request failed",
      err?.details
    );
  }

  return body as T;
}