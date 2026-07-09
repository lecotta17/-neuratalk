"use client";

import { listEntities } from "@/lib/data/store";
import type { Profile, Role } from "@/lib/types/entities";

const SESSION_KEY = "fertify.ai.session.v1";

export type Session = {
  profileId: string;
  email: string;
  role: Role;
  fullName: string;
};

let memorySession: Session | null | undefined;
const listeners = new Set<() => void>();

function readSession(): Session | null {
  if (memorySession !== undefined) return memorySession;
  if (typeof window === "undefined") {
    memorySession = null;
    return null;
  }
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    memorySession = raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    memorySession = null;
  }
  return memorySession;
}

function writeSession(session: Session | null) {
  memorySession = session;
  if (typeof window !== "undefined") {
    if (!session) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(new CustomEvent("fertify:session"));
  }
  listeners.forEach((l) => l());
}

export function getSession(): Session | null {
  return readSession();
}

export function getCurrentProfile(): Profile | undefined {
  const session = readSession();
  if (!session) return undefined;
  return listEntities("profiles").find((p) => p.id === session.profileId);
}

export function loginWithEmail(email: string, password?: string): Session {
  void password;
  const profile = listEntities("profiles").find(
    (p) => p.email.toLowerCase() === email.toLowerCase() && p.active
  );
  if (!profile) {
    throw new Error("Credenciais inválidas. Use um e-mail de demonstração.");
  }
  const session: Session = {
    profileId: profile.id,
    email: profile.email,
    role: profile.role,
    fullName: profile.full_name,
  };
  writeSession(session);
  return session;
}

export function loginWithMagicLink(email: string): Session {
  return loginWithEmail(email);
}

export function logout() {
  writeSession(null);
}

export function subscribeSession(cb: () => void) {
  listeners.add(cb);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(cb);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === SESSION_KEY) {
      memorySession = undefined;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
