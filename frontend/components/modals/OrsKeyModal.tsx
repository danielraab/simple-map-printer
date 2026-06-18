"use client";

import { useState } from "react";
import { useUIStore } from "@/lib/store/uiStore";
import { setOrsKey } from "@/lib/orsKey";

export default function OrsKeyModal() {
  const show = useUIStore((s) => s.showOrsModal);
  const resolve = useUIStore((s) => s.resolveOrsModal);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  if (!show) return null;

  function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed) {
      setError("Please enter your API key.");
      return;
    }
    setOrsKey(trimmed);
    setValue("");
    setError("");
    resolve(trimmed);
  }

  function handleCancel() {
    setValue("");
    setError("");
    resolve(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={handleCancel}>
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-2 text-lg font-semibold text-gray-900">
          OpenRouteService API Key
        </h2>
        <p className="mb-4 text-sm text-gray-600">
          Routing requires a free API key from{" "}
          <a
            href="https://openrouteservice.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            openrouteservice.org
          </a>
          . Sign up for free and copy your key below. It will be stored in your
          browser only.
        </p>
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => {
        if (e.key === "Enter") handleSubmit();
        if (e.key === "Escape") handleCancel();
      }}
          placeholder="Paste your ORS API key here"
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          autoFocus
        />
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        <div className="mt-4 flex gap-2 justify-end">
          <button
            onClick={handleCancel}
            className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            Save & Continue
          </button>
        </div>
      </div>
    </div>
  );
}
