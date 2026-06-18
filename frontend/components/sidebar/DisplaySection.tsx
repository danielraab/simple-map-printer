"use client";

import { useMapStore } from "@/lib/store/mapStore";
import type { TravelMode, LineMode } from "@/lib/types";

export default function DisplaySection() {
  const settings = useMapStore((s) => s.settings);
  const updateSettings = useMapStore((s) => s.updateSettings);

  return (
    <div className="flex flex-col gap-3 text-sm text-gray-700">
      {/* Show points */}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={settings.showPoints}
          onChange={(e) => updateSettings({ showPoints: e.target.checked })}
          className="rounded"
        />
        Show points
      </label>

      {/* Show lines */}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={settings.showLines}
          onChange={(e) => updateSettings({ showLines: e.target.checked })}
          className="rounded"
        />
        Show lines
      </label>

      {/* Line mode */}
      {settings.showLines && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-gray-500">Line type</span>
          <div className="flex gap-3">
            {(["straight", "route"] as LineMode[]).map((m) => (
              <label key={m} className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  value={m}
                  checked={settings.lineMode === m}
                  onChange={() => updateSettings({ lineMode: m })}
                />
                {m === "straight" ? "Straight" : "Route"}
              </label>
            ))}
          </div>

          {/* Travel mode (only when route active) */}
          {settings.lineMode === "route" && (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-gray-500">Travel mode</span>
              <select
                value={settings.travelMode}
                onChange={(e) => updateSettings({ travelMode: e.target.value as TravelMode })}
                className="rounded border border-gray-300 px-2 py-1 text-xs"
              >
                <option value="driving-car">🚗 Car</option>
                <option value="foot-walking">🚶 Walk</option>
                <option value="cycling-regular">🚲 Cycle</option>
              </select>
            </div>
          )}
        </div>
      )}

      {/* Line size */}
      <div className="flex items-center gap-2">
        <span className="w-20 text-xs text-gray-500">Line size</span>
        <input
          type="range"
          min={1}
          max={20}
          value={settings.lineSize}
          onChange={(e) => updateSettings({ lineSize: parseInt(e.target.value) })}
          className="flex-1"
        />
        <span className="w-6 text-right text-xs">{settings.lineSize}</span>
      </div>

      {/* Point size */}
      <div className="flex items-center gap-2">
        <span className="w-20 text-xs text-gray-500">Point size</span>
        <input
          type="range"
          min={4}
          max={40}
          value={settings.pointSize}
          onChange={(e) => updateSettings({ pointSize: parseInt(e.target.value) })}
          className="flex-1"
        />
        <span className="w-6 text-right text-xs">{settings.pointSize}</span>
      </div>

      {/* Point color */}
      <div className="flex items-center gap-2">
        <span className="w-20 text-xs text-gray-500">Point color</span>
        <input
          type="color"
          value={settings.pointColor}
          onChange={(e) => updateSettings({ pointColor: e.target.value })}
          className="h-7 w-10 cursor-pointer rounded border border-gray-300"
        />
        <span className="text-xs text-gray-400">{settings.pointColor}</span>
      </div>
    </div>
  );
}
