"use client";

import { create } from "zustand";
import type { LineString } from "geojson";

export interface Toast {
  message: string;
  type: "error" | "info";
}

interface UIState {
  selectedPointId: string | null;
  isLocked: boolean;
  openSections: Record<string, boolean>;
  isExporting: boolean;
  showOrsModal: boolean;
  orsModalResolve: ((key: string | null) => void) | null;
  toast: Toast | null;
  routeGeometry: LineString | null;
  routeIsError: boolean;
  mapContainerSize: { w: number; h: number };

  setSelectedPoint: (id: string | null) => void;
  toggleLock: () => void;
  toggleSection: (section: string) => void;
  setExporting: (value: boolean) => void;
  showOrsKeyPrompt: () => Promise<string | null>;
  resolveOrsModal: (key: string | null) => void;
  showToast: (message: string, type?: "error" | "info") => void;
  clearToast: () => void;
  setRouteGeometry: (geometry: LineString | null, isError?: boolean) => void;
  setMapContainerSize: (size: { w: number; h: number }) => void;
}

export const useUIStore = create<UIState>()((set, get) => ({
  selectedPointId: null,
  isLocked: true,
  openSections: { map: true, points: true, display: true, export: true },
  isExporting: false,
  showOrsModal: false,
  orsModalResolve: null,
  toast: null,
  routeGeometry: null,
  routeIsError: false,
  mapContainerSize: { w: 0, h: 0 },

  setSelectedPoint(id) {
    set({ selectedPointId: id });
  },

  toggleLock() {
    set((state) => ({ isLocked: !state.isLocked }));
  },

  toggleSection(section) {
    set((state) => ({
      openSections: {
        ...state.openSections,
        [section]: !state.openSections[section],
      },
    }));
  },

  setExporting(value) {
    set({ isExporting: value });
  },

  showOrsKeyPrompt() {
    return new Promise<string | null>((resolve) => {
      set({ showOrsModal: true, orsModalResolve: resolve });
    });
  },

  resolveOrsModal(key) {
    const resolve = get().orsModalResolve;
    set({ showOrsModal: false, orsModalResolve: null });
    resolve?.(key);
  },

  showToast(message, type = "info") {
    set({ toast: { message, type } });
    setTimeout(() => {
      if (get().toast?.message === message) set({ toast: null });
    }, 4000);
  },

  clearToast() {
    set({ toast: null });
  },

  setRouteGeometry(geometry, isError = false) {
    set({ routeGeometry: geometry, routeIsError: isError });
  },

  setMapContainerSize(size) {
    set({ mapContainerSize: size });
  },
}));
