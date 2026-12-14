/** Zaman aşımlı fetch: süre dolunca istek (gövde okuması dahil) iptal edilir, böylece yenileme bayrakları takılı kalmaz */
export function zFetch(url: string, ms = 15000): Promise<Response> {
  const ac = new AbortController();
  setTimeout(() => ac.abort(), ms);
  return fetch(url, { signal: ac.signal });
}
