export function fetchWithTimeout(url: RequestInfo | URL, options?: RequestInit, timeoutMs = 5_000) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
  });
}
