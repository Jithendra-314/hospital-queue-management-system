export function getAuth() {
  try {
    return JSON.parse(localStorage.getItem('hq_auth') || 'null');
  } catch {
    return null;
  }
}

export function setAuth(auth) {
  localStorage.setItem('hq_auth', JSON.stringify(auth));
}

export function clearAuth() {
  localStorage.removeItem('hq_auth');
}

export async function apiFetch(path, options = {}) {
  const auth = getAuth();
  const headers = {
    ...(options.headers || {}),
  };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  if (auth?.token) {
    headers.Authorization = `Bearer ${auth.token}`;
  }

  const res = await fetch(path, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const message = (isJson && data?.message) ? data.message : `HTTP ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

