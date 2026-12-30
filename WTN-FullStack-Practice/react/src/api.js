export async function request(path, token, method = 'GET', body, signal) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const result = await fetch('/api' + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });
  if (result.status === 204) return;
  const data = await result.json().catch(() => ({}));
  if (!result.ok) {
    if (result.status === 401) throw Error('Sign in again or check your credentials.');
    if (result.status === 403) throw Error('Your role does not allow this action.');
    const fields = Object.entries(data.fields || {})
      .map(([k, v]) => k + ' ' + v)
      .join(', ');
    throw Error(fields || data.message || data.error || 'API unavailable. Check the backend.');
  }
  return data;
}
