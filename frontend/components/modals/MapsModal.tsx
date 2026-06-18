"use client";

import { useEffect, useState } from "react";
import { listMaps, deleteMap, openMap } from "@/lib/db";
import { useMapStore } from "@/lib/store/mapStore";
import { useUIStore } from "@/lib/store/uiStore";
import type { MapDocument } from "@/lib/types";

type MapEntry = Pick<MapDocument, "id" | "name" | "createdAt" | "updatedAt">;

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function MapsModal({ open, onClose }: Props) {
  const currentId = useMapStore((s) => s.id);
  const hydrate = useMapStore((s) => s.hydrate);
  const showToast = useUIStore((s) => s.showToast);
  const [maps, setMaps] = useState<MapEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    listMaps().then((m) => {
      if (!cancelled) { setMaps(m); setLoading(false); }
    });
    return () => { cancelled = true; setLoading(true); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  async function handleOpen(id: string) {
    const doc = await openMap(id);
    if (doc) {
      hydrate(doc);
      onClose();
    } else {
      showToast("Could not load map", "error");
    }
  }

  async function handleDelete(id: string) {
    await deleteMap(id);
    setMaps((prev) => prev.filter((m) => m.id !== id));
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="flex max-h-[70vh] w-[420px] flex-col rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <span className="font-semibold text-gray-800">Saved Maps</span>
          <button
            onClick={onClose}
            className="text-lg leading-none text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <p className="px-4 py-6 text-center text-sm text-gray-400">Loading…</p>
          ) : maps.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-gray-400">No saved maps yet</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {maps.map((m) => (
                <li
                  key={m.id}
                  className={`flex items-center gap-3 px-4 py-3 ${
                    m.id === currentId ? "bg-blue-50" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800">{m.name}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(m.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  {m.id === currentId ? (
                    <span className="text-xs font-medium text-blue-500">Current</span>
                  ) : (
                    <button
                      onClick={() => handleOpen(m.id)}
                      className="rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700"
                    >
                      Open
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="text-sm text-gray-300 hover:text-red-500"
                    title="Delete"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
