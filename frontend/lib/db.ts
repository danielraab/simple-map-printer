import Dexie, { type Table } from "dexie";
import type { MapDocument } from "./types";

const LAST_MAP_KEY = "map-printer:last-map-id";

class MapPrinterDB extends Dexie {
  maps!: Table<MapDocument, string>;

  constructor() {
    super("MapPrinterDB");
    this.version(1).stores({ maps: "id" });
  }
}

const db = new MapPrinterDB();

export async function saveToDb(doc: MapDocument): Promise<void> {
  await db.maps.put(doc);
  localStorage.setItem(LAST_MAP_KEY, doc.id);
}

export async function loadFromDb(): Promise<MapDocument | null> {
  // Migrate legacy "current" record
  const legacy = await db.maps.get("current");
  if (legacy) {
    const migrated: MapDocument = { ...legacy, id: crypto.randomUUID() };
    await db.maps.put(migrated);
    await db.maps.delete("current");
    localStorage.setItem(LAST_MAP_KEY, migrated.id);
    return migrated;
  }

  const lastId = localStorage.getItem(LAST_MAP_KEY);
  if (lastId) {
    const doc = await db.maps.get(lastId);
    if (doc) return doc;
  }

  const all = await db.maps.toArray();
  if (!all.length) return null;
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
}

export async function clearDb(): Promise<void> {
  await db.maps.clear();
  localStorage.removeItem(LAST_MAP_KEY);
}

export async function listMaps(): Promise<Pick<MapDocument, "id" | "name" | "createdAt" | "updatedAt">[]> {
  const all = await db.maps.toArray();
  return all
    .map(({ id, name, createdAt, updatedAt }) => ({ id, name, createdAt, updatedAt }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function deleteMap(id: string): Promise<void> {
  await db.maps.delete(id);
  if (localStorage.getItem(LAST_MAP_KEY) === id) {
    localStorage.removeItem(LAST_MAP_KEY);
  }
}

export async function openMap(id: string): Promise<MapDocument | null> {
  const doc = await db.maps.get(id);
  if (doc) localStorage.setItem(LAST_MAP_KEY, id);
  return doc ?? null;
}
