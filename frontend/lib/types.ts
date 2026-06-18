export type TravelMode = "driving-car" | "foot-walking" | "cycling-regular";
export type LineMode = "straight" | "route";
export type RatioKey =
  | "1:1"
  | "4:3"
  | "3:2"
  | "16:9"
  | "2:1"
  | "sqrt2"
  | "11:8.5"
  | "3:4"
  | "2:3";

export interface Point {
  id: string;
  name: string;
  coordinates: [number, number]; // [lng, lat]
  order: number;
  visible?: boolean;
  color?: string;
  size?: number;
  note?: string;
}

export interface DisplaySettings {
  showPoints: boolean;
  showLines: boolean;
  lineMode: LineMode;
  travelMode: TravelMode;
  lineSize: number;
  lineColor: string;
  pointSize: number;
  pointColor: string;
}

export interface ExportSettings {
  ratio: RatioKey | null;
  widthPx: number;
}

export interface MapDocument {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  center: [number, number]; // [lng, lat]
  zoom: number;
  points: Point[];
  settings: DisplaySettings;
  exportSettings: ExportSettings;
}
