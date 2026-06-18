"use client";

import { useUIStore } from "@/lib/store/uiStore";

export default function Toast() {
  const toast = useUIStore((s) => s.toast);
  const clearToast = useUIStore((s) => s.clearToast);

  if (!toast) return null;

  return (
    <div
      className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${
        toast.type === "error" ? "bg-red-600" : "bg-gray-800"
      }`}
    >
      <span>{toast.message}</span>
      <button
        onClick={clearToast}
        className="ml-3 opacity-70 hover:opacity-100"
      >
        ✕
      </button>
    </div>
  );
}
