"use client";

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
};

export type Session = {
  access: string;
  refresh: string;
  user?: AuthUser;
  profile?: { role: string; phone?: string };
};

const SESSION_KEY = "apex_school_session";

export function getSession(): Session | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
}

export function saveSession(session: Session) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
}

export function authHeaders(): HeadersInit {
  const session = getSession();
  return session?.access ? { Authorization: `Bearer ${session.access}` } : {};
}
