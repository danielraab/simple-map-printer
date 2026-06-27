"use client";

import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { arrayMove } from "@dnd-kit/sortable";
import type { MapDocument, Point, DisplaySettings, ExportSettings } from "../types";
import {
  DEFAULT_CENTER,
  DEFAULT_EXPORT_SETTINGS,
  DEFAULT_SETTINGS,
  DEFAULT_ZOOM,
} from "../constants";

function makeId(): string {
  return crypto.randomUUID();
}

function makeDocument(overrides: Partial<MapDocument> = {}): MapDocument {
  return {
    id: makeId(),
    name: "My Map",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    center: DEFAULT_CENTER,
    zoom: DEFAULT_ZOOM,
    points: [],
    settings: { ...DEFAULT_SETTINGS },
    exportSettings: { ...DEFAULT_EXPORT_SETTINGS },
    ...overrides,
  };
}

interface MapState extends MapDocument {
  hydrate: (doc: MapDocument) => void;
  reset: () => void;
  setName: (name: string) => void;
  setCenter: (center: [number, number]) => void;
  setZoom: (zoom: number) => void;
  addPoint: (partial: { name: string; coordinates: [number, number] }) => void;
  updatePoint: (id: string, updates: Partial<Point>) => void;
  removePoint: (id: string) => void;
  reorderPoints: (activeId: string, overId: string) => void;
  updateSettings: (updates: Partial<DisplaySettings>) => void;
  updateExportSettings: (updates: Partial<ExportSettings>) => void;
  toDocument: () => MapDocument;
}

const initial = makeDocument();

export const useMapStore = create<MapState>()(
  subscribeWithSelector((set, get) => ({
    ...initial,

    hydrate(doc) {
      set({
        ...doc,
        settings: { ...DEFAULT_SETTINGS, ...doc.settings },
        exportSettings: { ...DEFAULT_EXPORT_SETTINGS, ...doc.exportSettings },
      });
    },

    reset() {
      set({ ...makeDocument() });
    },

    setName(name) {
      set({ name, updatedAt: new Date().toISOString() });
    },

    setCenter(center) {
      set({ center });
    },

    setZoom(zoom) {
      set({ zoom });
    },

    addPoint({ name, coordinates }) {
      set((state) => {
        const point: Point = {
          id: makeId(),
          name,
          coordinates,
          order: state.points.length,
        };
        return {
          points: [...state.points, point],
          updatedAt: new Date().toISOString(),
        };
      });
    },

    updatePoint(id, updates) {
      set((state) => ({
        points: state.points.map((p) =>
          p.id === id ? { ...p, ...updates } : p
        ),
        updatedAt: new Date().toISOString(),
      }));
    },

    removePoint(id) {
      set((state) => ({
        points: state.points
          .filter((p) => p.id !== id)
          .map((p, i) => ({ ...p, order: i })),
        updatedAt: new Date().toISOString(),
      }));
    },

    reorderPoints(activeId, overId) {
      set((state) => {
        const oldIndex = state.points.findIndex((p) => p.id === activeId);
        const newIndex = state.points.findIndex((p) => p.id === overId);
        if (oldIndex === -1 || newIndex === -1) return {};
        const reordered = arrayMove(state.points, oldIndex, newIndex).map(
          (p, i) => ({ ...p, order: i })
        );
        return { points: reordered, updatedAt: new Date().toISOString() };
      });
    },

    updateSettings(updates) {
      set((state) => ({
        settings: { ...state.settings, ...updates },
        updatedAt: new Date().toISOString(),
      }));
    },

    updateExportSettings(updates) {
      set((state) => ({
        exportSettings: { ...state.exportSettings, ...updates },
      }));
    },

    toDocument(): MapDocument {
      const s = get();
      return {
        id: s.id,
        name: s.name,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt,
        center: s.center,
        zoom: s.zoom,
        points: s.points,
        settings: s.settings,
        exportSettings: s.exportSettings,
      };
    },
  }))
);
