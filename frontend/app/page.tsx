"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import LockButton from "@/components/LockButton";
import OrsKeyModal from "@/components/modals/OrsKeyModal";
import RouteFallbackModal from "@/components/modals/RouteFallbackModal";
import Toast from "@/components/modals/Toast";
import { useMapStore } from "@/lib/store/mapStore";
import { loadFromDb, saveToDb } from "@/lib/db";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });
const CropFrameOverlay = dynamic(
  () => import("@/components/CropFrameOverlay"),
  { ssr: false }
);
const Sidebar = dynamic(() => import("@/components/Sidebar"), { ssr: false });

export default function Home() {
  const hydrate = useMapStore((s) => s.hydrate);
  const toDocument = useMapStore((s) => s.toDocument);

  // Load from IndexedDB on mount
  useEffect(() => {
    loadFromDb().then((doc) => {
      if (doc) hydrate(doc);
    });
  }, [hydrate]);

  // Auto-save — subscribe to store changes, debounced 500ms
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsub = useMapStore.subscribe(
      (state) => state.updatedAt,
      () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          saveToDb(useMapStore.getState().toDocument());
        }, 500);
      }
    );
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
    // toDocument is stable (from store), no dep needed
     
  }, []);

  void toDocument; // referenced above via getState()

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Map area */}
      <div className="relative flex-1 h-full overflow-hidden">
        <MapView />
        <CropFrameOverlay />
        <LockButton />
      </div>

      {/* Sidebar */}
      <div className="w-[360px] flex-shrink-0 border-l border-gray-200 overflow-hidden bg-white">
        <Sidebar />
      </div>

      {/* Global overlays */}
      <OrsKeyModal />
      <RouteFallbackModal />
      <Toast />
    </div>
  );
}
