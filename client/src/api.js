const TOKEN_KEY = 'admin_token';
export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY));

export async function api(path, { method = 'GET', body, form, auth, raw } = {}) {
  const headers = {};
  if (auth) headers.Authorization = 'Bearer ' + getToken();
  let payload;
  if (form) payload = form;
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch('/api' + path, { method, headers, body: payload });
  if (res.status === 401 && auth) { setToken(null); window.dispatchEvent(new Event('admin-logout')); }
  if (!res.ok) {
    let data = {}; try { data = await res.json(); } catch { /* not json */ }
    const err = new Error(data.error || 'Request failed'); err.fields = data.errors || {}; err.status = res.status; throw err;
  }
  return raw ? res : res.json();
}

export async function downloadFile(path, filename) {
  const res = await api(path, { auth: true, raw: true });
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
