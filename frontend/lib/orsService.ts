import type { LineString } from "geojson";
import type { TravelMode } from "./types";
import { getOrsKey, clearOrsKey } from "./orsKey";
import { useUIStore } from "./store/uiStore";

const ORS_BASE = "https://api.openrouteservice.org/v2/directions";

export interface OrsResult {
  geometry: LineString;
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
    throw new Error(`ORS error: ${response.status}`);
  }

  const data = await response.json();
  const geometry = data.features?.[0]?.geometry as LineString;
  if (!geometry) throw new Error("No route geometry in response");

  return { geometry };
}
