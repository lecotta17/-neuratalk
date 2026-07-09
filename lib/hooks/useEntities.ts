"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  createEntity,
  filterEntities,
  getDbVersion,
  getEntity,
  listEntities,
  removeEntity,
  subscribeDb,
  updateEntity,
} from "@/lib/data/store";
import type { EntityMap, EntityName } from "@/lib/types/entities";

export function useEntities<K extends EntityName>(name: K): EntityMap[K][] {
  const version = useSyncExternalStore(subscribeDb, getDbVersion, () => 0);
  // version dependency ensures re-read after mutations
  void version;
  return listEntities(name);
}

export function useEntity<K extends EntityName>(
  name: K,
  id: string | undefined
): EntityMap[K] | undefined {
  const items = useEntities(name);
  if (!id) return undefined;
  return items.find((item) => item.id === id) ?? getEntity(name, id);
}

export function useFilteredEntities<K extends EntityName>(
  name: K,
  predicate: (item: EntityMap[K]) => boolean
): EntityMap[K][] {
  const items = useEntities(name);
  return items.filter(predicate);
}

export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export const entityApi = {
  list: listEntities,
  get: getEntity,
  create: createEntity,
  update: updateEntity,
  remove: removeEntity,
  filter: filterEntities,
};
