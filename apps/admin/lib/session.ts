export const SESSION_KEY = 'st-shop-admin-session';

export function readSession() {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(SESSION_KEY) ?? '';
}

export function saveSession(key: string) {
  localStorage.setItem(SESSION_KEY, key);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}
