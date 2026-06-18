import type { DisplaySettings, ExportSettings, RatioKey } from "./types";

export const RESOLUTION_STEPS = [
  100, 200, 300, 400, 500, 600, 700, 800, 1000, 1200, 1500, 1800, 2000, 2500,
  3000, 3500, 4000, 4500, 4750, 5000,
];

export interface RatioDef {
  key: RatioKey;
  label: string;
  widthRatio: number;
  heightRatio: number;
}

export const RATIOS: RatioDef[] = [
  { key: "1:1", label: "Square 1:1", widthRatio: 1, heightRatio: 1 },
  { key: "4:3", label: "Photo 4:3", widthRatio: 4, heightRatio: 3 },
  { key: "3:2", label: "Photo 3:2", widthRatio: 3, heightRatio: 2 },
  { key: "16:9", label: "Wide 16:9", widthRatio: 16, heightRatio: 9 },
  { key: "2:1", label: "Panoramic 2:1", widthRatio: 2, heightRatio: 1 },
  { key: "sqrt2", label: "A4/A5 (√2:1)", widthRatio: 1.4142, heightRatio: 1 },
  {
    key: "11:8.5",
    label: "US Letter Land.",
    widthRatio: 11,
    heightRatio: 8.5,
  },
  { key: "3:4", label: "Portrait 3:4", widthRatio: 3, heightRatio: 4 },
  { key: "2:3", label: "Portrait 2:3", widthRatio: 2, heightRatio: 3 },
];

export function getRatioDef(key: RatioKey): RatioDef {
  return RATIOS.find((r) => r.key === key)!;
}

export function computeHeight(widthPx: number, ratio: RatioDef): number {
  return Math.round(widthPx * (ratio.heightRatio / ratio.widthRatio));
}

export function estimateDpi(widthPx: number, ratio: RatioDef): number {
  const isPortrait = ratio.heightRatio > ratio.widthRatio;
  // Reference: A4 width landscape = 11.69", A4 height portrait = 11.69"
  const refInches = isPortrait ? 8.27 : 11.69;
  return Math.round(widthPx / refInches);
}

export const DEFAULT_SETTINGS: DisplaySettings = {
  showPoints: true,
  showLines: true,
  lineMode: "straight",
  travelMode: "driving-car",
  lineSize: 3,
  lineColor: "#2563eb",
  pointSize: 12,
  pointColor: "#2563eb",
};

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  ratio: null,
  widthPx: 3000,
};

export const DEFAULT_CENTER: [number, number] = [16.37, 48.21]; // Vienna
export const DEFAULT_ZOOM = 10;

export const OPENFREE_MAP_STYLE =
  "https://tiles.openfreemap.org/styles/bright";

export const ATTRIBUTION =
  "© OpenFreeMap contributors © OpenStreetMap contributors";
