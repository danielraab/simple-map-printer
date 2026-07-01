import type { LineString, Position } from "geojson";
import type { TravelMode } from "./types";
import { getOrsKey, clearOrsKey } from "./orsKey";
import { useUIStore } from "./store/uiStore";
import { useMapStore } from "./store/mapStore";

const ORS_BASE = "https://api.openrouteservice.org/v2/directions";

export interface OrsResult {
  geometry: LineString;
}

export class OrsRouteError extends Error {
  code?: number;
  isNoRouteFound: boolean;

  constructor(message: string, options: { code?: number; isNoRouteFound: boolean }) {
    super(message);
    this.name = "OrsRouteError";
    this.code = options.code;
    this.isNoRouteFound = options.isNoRouteFound;
  }
}

export async function fetchRoute(
  coordinates: [number, number][],
  mode: TravelMode
): Promise<OrsResult> {
  let apiKey = getOrsKey();

  if (!apiKey) {
    apiKey = await useUIStore.getState().showOrsKeyPrompt();
    if (!apiKey) throw new Error("No ORS API key provided");
  }

  const response = await fetch(`${ORS_BASE}/${mode}/geojson`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: apiKey,
    },
    body: JSON.stringify({ coordinates }),
  });

  if (response.status === 401 || response.status === 403) {
    clearOrsKey();
    const newKey = await useUIStore.getState().showOrsKeyPrompt();
    if (!newKey) throw new Error("No ORS API key provided");
    return fetchRoute(coordinates, mode);
  }

  if (!response.ok) {
    let code: number | undefined;
    let message = `ORS error: ${response.status}`;
    try {
      const body = await response.json();
      code = body?.error?.code;
      if (body?.error?.message) message = body.error.message;
    } catch {
      // Non-JSON error body — leave code/message as defaults.
    }
    // ORS returns 404 when no route can be found between the given points.
    throw new OrsRouteError(message, { code, isNoRouteFound: response.status === 404 });
  }

  const data = await response.json();
  const geometry = data.features?.[0]?.geometry as LineString;
  if (!geometry) throw new Error("No route geometry in response");

  return { geometry };
}

export async function fetchRouteSegmented(
  points: [number, number][],
  mode: TravelMode
): Promise<OrsResult> {
  const segments: Position[][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const pair: [number, number][] = [points[i], points[i + 1]];
    try {
      const result = await fetchRoute(pair, mode);
      segments.push(result.geometry.coordinates);
    } catch {
      segments.push(pair);
    }
  }

  const coordinates = segments.reduce<Position[]>(
    (acc, segment) => (acc.length === 0 ? segment : [...acc, ...segment.slice(1)]),
    []
  );

  return { geometry: { type: "LineString", coordinates } };
}

export type RouteFallbackOutcome =
  | { status: "ok"; geometry: LineString }
  | { status: "declined" };

export async function fetchRouteWithFallback(
  points: [number, number][],
  mode: TravelMode
): Promise<RouteFallbackOutcome> {
  try {
    const result = await fetchRoute(points, mode);
    return { status: "ok", geometry: result.geometry };
  } catch (error) {
    if (!(error instanceof OrsRouteError) || !error.isNoRouteFound) throw error;

    const trySegmented = await useUIStore.getState().promptRouteFallback();
    if (!trySegmented) {
      useMapStore.getState().updateSettings({ lineMode: "straight" });
      return { status: "declined" };
    }

    const segmented = await fetchRouteSegmented(points, mode);
    return { status: "ok", geometry: segmented.geometry };
  }
}
