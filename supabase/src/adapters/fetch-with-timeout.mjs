export function fetchWithTimeout(url, options, timeoutMs = 5_000) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
  });
}
