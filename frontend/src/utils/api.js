/**
 * Cliente de la API del backend.
 * La URL se configura con VITE_API_URL (archivo frontend/.env); por defecto, el backend local.
 */
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

const TOKEN_KEY = 'elbuenpastor_admin_token';
export const SESSION_EXPIRED_EVENT = 'elbuenpastor:admin-session-expired';

/** Lee la fecha de vencimiento del token (no valida la firma: eso lo hace el servidor) */
const getTokenExp = (token) => {
  try {
    const payload = token.split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload)).exp || 0;
  } catch {
    return 0;
  }
};

export const getAdminToken = () => {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (token && getTokenExp(token) > Date.now()) return token;
    if (token) sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* almacenamiento no disponible */
  }
  return null;
};

export const hasAdminSession = () => Boolean(getAdminToken());

export const clearAdminSession = () => {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem('elbuenpastor_admin_auth'); // flag del sistema anterior
  } catch {
    /* almacenamiento no disponible */
  }
};

/**
 * Valida la clave contra el backend. Devuelve { ok, message }.
 * No hay ningún acceso de respaldo local: sin servidor no se entra al panel.
 */
export async function loginAdmin(password) {
  let res;
  try {
    res = await fetch(`${API_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
  } catch {
    return { ok: false, message: 'No se pudo conectar con el servidor. Probá de nuevo en unos minutos.' };
  }

  const json = await res.json().catch(() => ({}));
  if (res.ok && json.success && json.token) {
    try {
      sessionStorage.setItem(TOKEN_KEY, json.token);
    } catch {
      /* almacenamiento no disponible */
    }
    return { ok: true };
  }
  return { ok: false, message: json.message || 'Clave incorrecta.' };
}

/**
 * fetch con el token del administrador. Si el servidor responde 401,
 * cierra la sesión local y avisa al resto de la app.
 */
export async function apiFetch(path, options = {}) {
  const token = getAdminToken();
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (res.status === 401) {
    clearAdminSession();
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }
  return res;
}
