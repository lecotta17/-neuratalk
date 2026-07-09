"use client";

import type { EntityMap, EntityName } from "@/lib/types/entities";
import { createSeedData } from "@/lib/data/seed";

const STORAGE_KEY = "fertify.ai.entities.v1";

type Database = {
  [K in EntityName]: EntityMap[K][];
};

let memoryDb: Database | null = null;
let version = 0;
const listeners = new Set<() => void>();
const listCache = new Map<string, { version: number; data: unknown }>();

function nowIso() {
  return new Date().toISOString();
}

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

function emptyDb(): Database {
  return {
    profiles: [],
    consultations: [],
    fertify_cycles: [],
    fertify_phases: [],
    fertify_meds: [],
    fertify_exams: [],
    fertify_embryos: [],
    fertify_pregnancies: [],
    fertify_babies: [],
    fertify_availability: [],
    fertify_affiliates: [],
    fertify_referrals: [],
    fertify_commissions: [],
    fertify_contracts: [],
    fertify_payments: [],
    coursify_courses: [],
    coursify_instructors: [],
    coursify_students: [],
    coursify_enrollments: [],
    coursify_lessons: [],
    clinic_settings: [],
  };
}

function ensureDb(): Database {
  if (memoryDb) return memoryDb;
  if (typeof window === "undefined") {
    memoryDb = createSeedData();
    return memoryDb;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      memoryDb = createSeedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
    } else {
      memoryDb = { ...emptyDb(), ...JSON.parse(raw) } as Database;
    }
  } catch {
    memoryDb = createSeedData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
  }
  return memoryDb;
}

function persist() {
  if (!memoryDb) return;
  version += 1;
  listCache.clear();
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
    window.dispatchEvent(new CustomEvent("fertify:db"));
  }
  listeners.forEach((l) => l());
}

export function subscribeDb(cb: () => void) {
  listeners.add(cb);
  if (typeof window !== "undefined") {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        memoryDb = null;
        version += 1;
        listCache.clear();
        cb();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  }
  return () => {
    listeners.delete(cb);
  };
}

export function getDbVersion() {
  ensureDb();
  return version;
}

export function resetDatabase() {
  memoryDb = createSeedData();
  persist();
  return memoryDb;
}

export function listEntities<K extends EntityName>(name: K): EntityMap[K][] {
  const db = ensureDb();
  const cached = listCache.get(name);
  if (cached && cached.version === version) {
    return cached.data as EntityMap[K][];
  }
  const data = db[name];
  listCache.set(name, { version, data });
  return data;
}

export function getEntity<K extends EntityName>(
  name: K,
  id: string
): EntityMap[K] | undefined {
  return listEntities(name).find((item) => item.id === id);
}

export function createEntity<K extends EntityName>(
  name: K,
  data: Omit<EntityMap[K], "id" | "created_at" | "updated_at"> &
    Partial<Pick<EntityMap[K], "id">>
): EntityMap[K] {
  const db = ensureDb();
  const timestamp = nowIso();
  const entity = {
    ...data,
    id: data.id ?? uid(name),
    created_at: timestamp,
    updated_at: timestamp,
  } as EntityMap[K];
  db[name] = [...db[name], entity] as Database[K];
  persist();
  return entity;
}

export function updateEntity<K extends EntityName>(
  name: K,
  id: string,
  patch: Partial<EntityMap[K]>
): EntityMap[K] | undefined {
  const db = ensureDb();
  const index = db[name].findIndex((item) => item.id === id);
  if (index < 0) return undefined;
  const current = db[name][index];
  const updated = {
    ...current,
    ...patch,
    id: current.id,
    created_at: current.created_at,
    updated_at: nowIso(),
  } as EntityMap[K];
  const next = [...db[name]];
  next[index] = updated;
  db[name] = next as Database[K];
  persist();
  return updated;
}

export function removeEntity<K extends EntityName>(name: K, id: string): boolean {
  const db = ensureDb();
  const before = db[name].length;
  db[name] = db[name].filter((item) => item.id !== id) as Database[K];
  persist();
  return db[name].length < before;
}

export function filterEntities<K extends EntityName>(
  name: K,
  predicate: (item: EntityMap[K]) => boolean
): EntityMap[K][] {
  return listEntities(name).filter(predicate);
}

export { uid, nowIso };
