"use client";

import { useMapStore } from "@/lib/store/mapStore";
import type { TravelMode, LineMode } from "@/lib/types";

export default function DisplaySection() {
  const settings = useMapStore((s) => s.settings);
  const updateSettings = useMapStore((s) => s.updateSettings);

  return (
    <div className="flex flex-col gap-2 text-sm text-gray-700">

      {/* Points group */}
      <div className={`rounded-lg border ${settings.showPoints ? "border-gray-200" : "border-transparent"}`}>
        <label className={`flex items-center gap-2 px-3 py-2 ${settings.showPoints ? "" : "opacity-60"}`}>
          <input
            type="checkbox"
            checked={settings.showPoints}
            onChange={(e) => updateSettings({ showPoints: e.target.checked })}
            className="rounded"
          />
          <span className="font-medium">Points</span>
        </label>

        {settings.showPoints && (
          <div className="flex flex-col gap-2 border-t border-gray-100 px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="w-8 text-xs text-gray-500">Size</span>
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
            <div className="flex items-center gap-2">
              <span className="w-8 text-xs text-gray-500">Color</span>
              <input
                type="color"
                value={settings.pointColor}
                onChange={(e) => updateSettings({ pointColor: e.target.value })}
                className="h-7 w-10 cursor-pointer rounded border border-gray-300"
              />
              <span className="text-xs text-gray-400">{settings.pointColor}</span>
            </div>
          </div>
        )}
      </div>

      {/* Lines group */}
      <div className={`rounded-lg border ${settings.showLines ? "border-gray-200" : "border-transparent"}`}>
        <label className={`flex items-center gap-2 px-3 py-2 ${settings.showLines ? "" : "opacity-60"}`}>
          <input
            type="checkbox"
            checked={settings.showLines}
            onChange={(e) => updateSettings({ showLines: e.target.checked })}
            className="rounded"
          />
          <span className="font-medium">Lines</span>
        </label>

        {settings.showLines && (
          <div className="flex flex-col gap-2 border-t border-gray-100 px-3 py-2">
            <div className="flex gap-3">
              {(["straight", "route"] as LineMode[]).map((m) => (
                <label key={m} className="flex cursor-pointer items-center gap-1.5">
                  <input
                    type="radio"
                    value={m}
                    checked={settings.lineMode === m}
                    onChange={() => updateSettings({ lineMode: m })}
                  />
                  <span className="text-xs">{m === "straight" ? "Straight" : "Route"}</span>
                </label>
              ))}
            </div>

            {settings.lineMode === "route" && (
              <select
                value={settings.travelMode}
                onChange={(e) => updateSettings({ travelMode: e.target.value as TravelMode })}
                className="rounded border border-gray-300 px-2 py-1 text-xs"
              >
                <option value="driving-car">🚗 Car</option>
                <option value="foot-walking">🚶 Walk</option>
                <option value="cycling-regular">🚲 Cycle</option>
              </select>
            )}

            <div className="flex items-center gap-2">
              <span className="w-8 text-xs text-gray-500">Size</span>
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

            <div className="flex items-center gap-2">
              <span className="w-8 text-xs text-gray-500">Color</span>
              <input
                type="color"
                value={settings.lineColor}
                onChange={(e) => updateSettings({ lineColor: e.target.value })}
                className="h-7 w-10 cursor-pointer rounded border border-gray-300"
              />
              <span className="text-xs text-gray-400">{settings.lineColor}</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
