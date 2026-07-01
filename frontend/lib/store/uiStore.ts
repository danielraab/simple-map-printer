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
  mobileSidebarOpen: boolean;
  openSections: Record<string, boolean>;
  isExporting: boolean;
  showOrsModal: boolean;
  orsModalResolve: ((key: string | null) => void) | null;
  showRouteFallbackModal: boolean;
  routeFallbackResolve: ((tryIt: boolean) => void) | null;
  toast: Toast | null;
  routeGeometry: LineString | null;
  mapContainerSize: { w: number; h: number };

  setSelectedPoint: (id: string | null) => void;
  toggleLock: () => void;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  toggleMobileSidebar: () => void;
  toggleSection: (section: string) => void;
  setExporting: (value: boolean) => void;
  showOrsKeyPrompt: () => Promise<string | null>;
  resolveOrsModal: (key: string | null) => void;
  promptRouteFallback: () => Promise<boolean>;
  resolveRouteFallbackModal: (tryIt: boolean) => void;
  showToast: (message: string, type?: "error" | "info") => void;
  clearToast: () => void;
  setRouteGeometry: (geometry: LineString | null) => void;
  setMapContainerSize: (size: { w: number; h: number }) => void;
}

export const useUIStore = create<UIState>()((set, get) => ({
  selectedPointId: null,
  isLocked: true,
  mobileSidebarOpen: false,
  openSections: { map: true, points: true, display: true, export: true },
  isExporting: false,
  showOrsModal: false,
  orsModalResolve: null,
  showRouteFallbackModal: false,
  routeFallbackResolve: null,
  toast: null,
  routeGeometry: null,
  mapContainerSize: { w: 0, h: 0 },

  setSelectedPoint(id) {
    set({ selectedPointId: id });
  },

  toggleLock() {
    set((state) => ({ isLocked: !state.isLocked }));
  },

  openMobileSidebar() {
    set({ mobileSidebarOpen: true });
  },

  closeMobileSidebar() {
    set({ mobileSidebarOpen: false });
  },

  toggleMobileSidebar() {
    set((state) => ({ mobileSidebarOpen: !state.mobileSidebarOpen }));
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

  promptRouteFallback() {
    return new Promise<boolean>((resolve) => {
      set({ showRouteFallbackModal: true, routeFallbackResolve: resolve });
    });
  },

  resolveRouteFallbackModal(tryIt) {
    const resolve = get().routeFallbackResolve;
    set({ showRouteFallbackModal: false, routeFallbackResolve: null });
    resolve?.(tryIt);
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

  setRouteGeometry(geometry) {
    set({ routeGeometry: geometry });
  },

  setMapContainerSize(size) {
    set({ mapContainerSize: size });
  },
}));
