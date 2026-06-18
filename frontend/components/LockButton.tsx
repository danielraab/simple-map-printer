"use client";

import { useUIStore } from "@/lib/store/uiStore";

export default function LockButton() {
  const isLocked = useUIStore((s) => s.isLocked);
  const toggle = useUIStore((s) => s.toggleLock);

  return (
    <button
      onClick={toggle}
      title={isLocked ? "Locked — click to enable map editing" : "Unlocked — click to lock"}
      className={`absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow-md transition-colors ${
        isLocked
          ? "bg-white text-gray-700 hover:bg-gray-100"
          : "bg-blue-600 text-white hover:bg-blue-700"
      }`}
    >
      <span className="text-sm">{isLocked ? "🔒" : "🔓"}</span>
      {isLocked ? "Locked" : "Editing"}
    </button>
  );
}
