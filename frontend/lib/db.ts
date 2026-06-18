import Dexie, { type Table } from "dexie";
import type { MapDocument } from "./types";

class MapPrinterDB extends Dexie {
  maps!: Table<MapDocument, string>;

  constructor() {
    super("MapPrinterDB");
    this.version(1).stores({
      maps: "id",
    });
  }
}

const db = new MapPrinterDB();
const CURRENT_KEY = "current";

export async function saveToDb(doc: MapDocument): Promise<void> {
  await db.maps.put({ ...doc, id: CURRENT_KEY });
}

export async function loadFromDb(): Promise<MapDocument | null> {
  const doc = await db.maps.get(CURRENT_KEY);
  return doc ?? null;
}

export async function clearDb(): Promise<void> {
  await db.maps.clear();
}
