import type { LineString } from "geojson";
import type { Point, DisplaySettings } from "./types";
import { ATTRIBUTION, OPENFREE_MAP_STYLE } from "./constants";

export interface ExportOptions {
  center: [number, number];
  zoom: number;
  bearing: number;
  points: Point[];
  settings: DisplaySettings;
  routeGeometry: LineString | null;
  routeIsError: boolean;
  widthPx: number;
  heightPx: number;
  format: "png" | "jpg";
}

export async function exportMap(options: ExportOptions): Promise<void> {
  const maplibregl = (await import("maplibre-gl")).default;
  const { widthPx, heightPx, format, center, zoom, bearing } = options;

  const container = document.createElement("div");
  container.style.cssText = `position:fixed;left:${-(widthPx + 200)}px;top:0;width:${widthPx}px;height:${heightPx}px;`;
  document.body.appendChild(container);

  const map = new maplibregl.Map({
    container,
    style: OPENFREE_MAP_STYLE,
    center,
    zoom,
    bearing,
    pitch: 0,
    canvasContextAttributes: { preserveDrawingBuffer: true },
    interactive: false,
    attributionControl: false,
  });

  try {
    await new Promise<void>((resolve, reject) => {
      map.on("load", resolve);
      map.on("error", reject);
      setTimeout(reject, 30000); // 30s timeout
    });

    addLayers(map, options);

    await new Promise<void>((resolve) => {
      if (map.isStyleLoaded() && !map.isMoving()) {
        resolve();
      } else {
        map.once("idle", resolve);
      }
    });

    const glCanvas = map.getCanvas();
    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = widthPx;
    finalCanvas.height = heightPx;
    const ctx = finalCanvas.getContext("2d")!;
    ctx.drawImage(glCanvas, 0, 0);

    // Attribution footer overlay
    const footerH = 20;
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.fillRect(0, heightPx - footerH, widthPx, footerH);
    ctx.fillStyle = "#333";
    ctx.font = "11px sans-serif";
    ctx.fillText(ATTRIBUTION, 6, heightPx - 5);

    const mimeType = format === "png" ? "image/png" : "image/jpeg";
    const dataUrl = finalCanvas.toDataURL(
      mimeType,
      format === "jpg" ? 0.92 : undefined
    );

    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `map-export.${format}`;
    a.click();
  } finally {
    map.remove();
    document.body.removeChild(container);
  }
}

function addLayers(
  map: import("maplibre-gl").Map,
  options: ExportOptions
): void {
  const { points, settings, routeGeometry, routeIsError } = options;

  // Route / line layer
  if (settings.showLines && points.length >= 2) {
    const lineGeometry: LineString = routeGeometry ?? {
      type: "LineString",
      coordinates: points.map((p) => p.coordinates),
    };

    map.addSource("route", {
      type: "geojson",
      data: { type: "Feature", geometry: lineGeometry, properties: {} },
    });

    map.addLayer({
      id: "route-line",
      type: "line",
      source: "route",
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": routeIsError ? "#ef4444" : settings.lineColor,
        "line-width": settings.lineSize,
      },
    });
  }

  // Points layer
  if (settings.showPoints) {
    const visiblePoints = points.filter((p) => p.visible !== false);
    map.addSource("points", {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: visiblePoints.map((p) => ({
          type: "Feature" as const,
          geometry: { type: "Point" as const, coordinates: p.coordinates },
          properties: {
            name: p.name,
            color: p.color ?? settings.pointColor,
            size: (p.size ?? settings.pointSize) / 2,
          },
        })),
      },
    });

    map.addLayer({
      id: "points-circle",
      type: "circle",
      source: "points",
      paint: {
        "circle-radius": ["get", "size"] as unknown as number,
        "circle-color": ["get", "color"] as unknown as string,
        "circle-stroke-color": "#ffffff",
        "circle-stroke-width": 2,
      },
    });

    map.addLayer({
      id: "points-label",
      type: "symbol",
      source: "points",
      layout: {
        "text-field": ["get", "name"],
        "text-offset": [0, 1.5],
        "text-anchor": "top",
        "text-size": 12,
      },
      paint: {
        "text-color": "#1f2937",
        "text-halo-color": "#ffffff",
        "text-halo-width": 2,
      },
    });
  }
}
