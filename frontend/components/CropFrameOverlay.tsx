"use client";

import { useEffect, useRef, useState } from "react";
import { useMapStore } from "@/lib/store/mapStore";
import { useUIStore } from "@/lib/store/uiStore";
import { getRatioDef, computeHeight } from "@/lib/constants";

export default function CropFrameOverlay() {
  const ratio = useMapStore((s) => s.exportSettings.ratio);
  const widthPx = useMapStore((s) => s.exportSettings.widthPx);
  const setMapContainerSize = useUIStore((s) => s.setMapContainerSize);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current?.parentElement;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const size = { w: entry.contentRect.width, h: entry.contentRect.height };
      setContainerSize(size);
      setMapContainerSize(size);
    });
    observer.observe(el);
    const size = { w: el.clientWidth, h: el.clientHeight };
    setContainerSize(size);
    setMapContainerSize(size);
    return () => observer.disconnect();
  }, [setMapContainerSize]);

  if (!ratio) return <div ref={containerRef} className="absolute inset-0 pointer-events-none" />;

  const ratioDef = getRatioDef(ratio);
  const heightPx = computeHeight(widthPx, ratioDef);
  const aspectW = ratioDef.widthRatio;
  const aspectH = ratioDef.heightRatio;

  const { w, h } = containerSize;
  const padding = 40;
  const maxW = w - padding * 2;
  const maxH = h - padding * 2;

  let frameW = maxW;
  let frameH = frameW * (aspectH / aspectW);
  if (frameH > maxH) {
    frameH = maxH;
    frameW = frameH * (aspectW / aspectH);
  }

  const left = (w - frameW) / 2;
  const top = (h - frameH) / 2;

  void heightPx; // used in export, not display

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none">
      {/* Top */}
      <div
        className="absolute left-0 right-0 top-0 bg-black/40"
        style={{ height: top }}
      />
      {/* Bottom */}
      <div
        className="absolute left-0 right-0 bottom-0 bg-black/40"
        style={{ height: h - top - frameH }}
      />
      {/* Left */}
      <div
        className="absolute bg-black/40"
        style={{ top, left: 0, width: left, height: frameH }}
      />
      {/* Right */}
      <div
        className="absolute bg-black/40"
        style={{ top, right: 0, width: w - left - frameW, height: frameH }}
      />
      {/* Frame border */}
      <div
        className="absolute border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.3)]"
        style={{ top, left, width: frameW, height: frameH }}
      >
        {/* Corner markers */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-white -translate-x-0 -translate-y-0" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-white" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-white" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-white" />
      </div>
    </div>
  );
}
