"use client";

import { useEffect, useRef, useState } from "react";
import { useMapStore } from "@/lib/store/mapStore";
import { useUIStore } from "@/lib/store/uiStore";
import ConfirmDialog from "@/components/modals/ConfirmDialog";
import MapsModal from "@/components/modals/MapsModal";
import type { MapDocument } from "@/lib/types";

export default function MapSection() {
  const name = useMapStore((s) => s.name);
  const setName = useMapStore((s) => s.setName);
  const reset = useMapStore((s) => s.reset);
  const hydrate = useMapStore((s) => s.hydrate);
  const toDocument = useMapStore((s) => s.toDocument);
  const showToast = useUIStore((s) => s.showToast);
  const showOrsKeyPrompt = useUIStore((s) => s.showOrsKeyPrompt);

  const [showNew, setShowNew] = useState(false);
  const [showMaps, setShowMaps] = useState(false);
  const [showOverflow, setShowOverflow] = useState(false);

  useEffect(() => {
    if (!showOverflow) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setShowOverflow(false); };
    const onClickOutside = (e: MouseEvent) => {
      if (overflowRef.current && !overflowRef.current.contains(e.target as Node)) {
        setShowOverflow(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [showOverflow]);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(name);
  const importRef = useRef<HTMLInputElement>(null);
  const overflowRef = useRef<HTMLDivElement>(null);

  function handleNew() {
    setShowNew(true);
    setShowOverflow(false);
  }

  function confirmNew() {
    reset();
    setShowNew(false);
  }

  function handleExportJson() {
    const doc = toDocument();
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.name.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowOverflow(false);
  }

  function handleImport() {
    importRef.current?.click();
    setShowOverflow(false);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const doc = JSON.parse(ev.target?.result as string) as MapDocument;
        if (!doc.id || !doc.points || !doc.settings) throw new Error("invalid");
        hydrate(doc);
      } catch {
        showToast("Invalid map file — could not import.", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function commitName() {
    if (nameValue.trim()) setName(nameValue.trim());
    else setNameValue(name);
    setEditingName(false);
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        {editingName ? (
          <input
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitName();
              if (e.key === "Escape") { setNameValue(name); setEditingName(false); }
            }}
            className="flex-1 rounded border border-blue-400 px-2 py-1 text-sm focus:outline-none"
            autoFocus
          />
        ) : (
          <button
            onDoubleClick={() => { setNameValue(name); setEditingName(true); }}
            className="flex-1 truncate text-left text-sm font-medium text-gray-800 hover:text-blue-600"
            title="Double-click to rename"
          >
            {name}
          </button>
        )}

        <button
          onClick={handleNew}
          className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200"
        >
          New
        </button>
        <button
          onClick={() => setShowMaps(true)}
          className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200"
        >
          Open
        </button>

        <div className="relative" ref={overflowRef}>
          <button
            onClick={() => setShowOverflow((v) => !v)}
            className="rounded px-2 py-1 text-gray-500 hover:bg-gray-100"
          >
            ⋯
          </button>
          {showOverflow && (
            <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-lg border border-gray-200 bg-white shadow-lg text-sm">
              <button
                onClick={handleExportJson}
                className="w-full px-4 py-2 text-left hover:bg-gray-50"
              >
                Export JSON
              </button>
              <button
                onClick={handleImport}
                className="w-full px-4 py-2 text-left hover:bg-gray-50"
              >
                Import JSON
              </button>
              <button
                onClick={() => { showOrsKeyPrompt(); setShowOverflow(false); }}
                className="w-full px-4 py-2 text-left hover:bg-gray-50"
              >
                Update ORS Key
              </button>
            </div>
          )}
        </div>
      </div>

      <input
        ref={importRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileChange}
      />

      <ConfirmDialog
        open={showNew}
        title="Create new map?"
        message="The current map is saved automatically and will remain accessible via Open."
        confirmLabel="Create New"
        onConfirm={confirmNew}
        onCancel={() => setShowNew(false)}
      />

      <MapsModal open={showMaps} onClose={() => setShowMaps(false)} />
    </div>
  );
}
