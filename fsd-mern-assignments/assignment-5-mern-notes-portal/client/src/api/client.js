const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function apiUrl(path) {
  return `${API_BASE}${path}`;
}

export function getDownloadUrl(noteId, inline = false) {
  return apiUrl(`/api/notes/${noteId}/download${inline ? '?inline=1' : ''}`);
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token, headers = {} } = options;

  const config = {
    method,
    headers: { ...headers }
  };

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    if (body instanceof FormData) {
      config.body = body;
    } else {
      config.headers['Content-Type'] = 'application/json';
      config.body = JSON.stringify(body);
    }
  }

  let response;
  try {
    response = await fetch(apiUrl(path), config);
  } catch (networkError) {
    const error = new Error(
      'Unable to reach the server. Check your connection and try again.'
    );
    error.cause = networkError;
    throw error;
  }

  const contentType = response.headers.get('content-type') || '';
  let data;

  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const message =
      data && typeof data === 'object' && data.message
        ? data.message
        : typeof data === 'string' && data
          ? data
          : 'Something went wrong. Please try again.';
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}
