"use client";

import { useState } from "react";
import { useMapStore } from "@/lib/store/mapStore";
import { useUIStore } from "@/lib/store/uiStore";
import {
  RATIOS,
  RESOLUTION_STEPS,
  getRatioDef,
  computeHeight,
  estimateDpi,
} from "@/lib/constants";
import type { RatioKey } from "@/lib/types";
import { exportMap } from "@/lib/exportService";

export default function ExportSection() {
  const exportSettings = useMapStore((s) => s.exportSettings);
  const updateExportSettings = useMapStore((s) => s.updateExportSettings);
  const center = useMapStore((s) => s.center);
  const zoom = useMapStore((s) => s.zoom);
  const points = useMapStore((s) => s.points);
  const settings = useMapStore((s) => s.settings);

  const isExporting = useUIStore((s) => s.isExporting);
  const setExporting = useUIStore((s) => s.setExporting);
  const showToast = useUIStore((s) => s.showToast);
  const routeGeometry = useUIStore((s) => s.routeGeometry);
  const routeIsError = useUIStore((s) => s.routeIsError);
  const mapContainerSize = useUIStore((s) => s.mapContainerSize);

  const [showDropdown, setShowDropdown] = useState(false);

  const { ratio, widthPx } = exportSettings;
  const ratioDef = ratio ? getRatioDef(ratio) : null;
  const heightPx = ratioDef ? computeHeight(widthPx, ratioDef) : null;
  const dpi = ratioDef ? estimateDpi(widthPx, ratioDef) : null;

  async function doExport(format: "png" | "jpg") {
    if (!ratioDef || !heightPx) {
      showToast("Please select a ratio first", "error");
      return;
    }
    if (mapContainerSize.w === 0) {
      showToast("Map container not ready", "error");
      return;
    }

    // Compute the crop frame pixel size on screen (same logic as CropFrameOverlay)
    const padding = 40;
    const maxW = mapContainerSize.w - padding * 2;
    const maxH = mapContainerSize.h - padding * 2;
    let frameW = maxW;
    let frameH = frameW * (ratioDef.heightRatio / ratioDef.widthRatio);
    if (frameH > maxH) {
      frameH = maxH;
      frameW = frameH * (ratioDef.widthRatio / ratioDef.heightRatio);
    }

    // Adjust zoom so the offscreen export canvas covers exactly the same
    // geographic area as the crop frame visible on screen.
    const exportZoom = zoom + Math.log2(widthPx / frameW);

    setShowDropdown(false);
    setExporting(true);
    try {
      await exportMap({
        center,
        zoom: exportZoom,
        bearing: 0,
        points,
        settings,
        routeGeometry,
        routeIsError,
        widthPx,
        heightPx,
        format,
      });
    } catch (err) {
      showToast(`Export failed: ${err instanceof Error ? err.message : "unknown error"}`, "error");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 text-sm text-gray-700">
      {/* Ratio */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-500">Ratio</label>
        <select
          value={ratio ?? ""}
          onChange={(e) =>
            updateExportSettings({ ratio: e.target.value ? (e.target.value as RatioKey) : null })
          }
          className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
        >
          <option value="">— select ratio —</option>
          {RATIOS.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {/* Width */}
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-500">Width (px)</label>
        <select
          value={widthPx}
          onChange={(e) => updateExportSettings({ widthPx: parseInt(e.target.value) })}
          className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
        >
          {RESOLUTION_STEPS.map((w) => (
            <option key={w} value={w}>
              {w.toLocaleString()} px
            </option>
          ))}
        </select>
      </div>

      {/* DPI hint */}
      {ratioDef && heightPx && dpi && (
        <p className="text-xs text-gray-500">
          → {heightPx.toLocaleString()} px H &nbsp;·&nbsp; ~{dpi} dpi (ref: A4)
        </p>
      )}

      {/* Export button */}
      <div className="relative">
        <button
          disabled={isExporting || !ratio}
          onClick={() => setShowDropdown((v) => !v)}
          className={`flex w-full items-center justify-between rounded px-4 py-2 text-sm font-medium text-white ${
            isExporting || !ratio
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          <span>{isExporting ? "Exporting…" : "Export"}</span>
          {!isExporting && <span className="text-xs">▼</span>}
        </button>

        {showDropdown && !isExporting && (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-lg border border-gray-200 bg-white shadow-lg text-sm">
            <button
              onClick={() => doExport("png")}
              className="w-full px-4 py-2 text-left hover:bg-gray-50"
            >
              PNG
            </button>
            <button
              onClick={() => doExport("jpg")}
              className="w-full px-4 py-2 text-left hover:bg-gray-50"
            >
              JPG
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
