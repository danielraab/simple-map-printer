"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import maplibregl from "maplibre-gl";
import type { Map as MapLibreMap, MapMouseEvent, GeoJSONSource } from "maplibre-gl";
import type { FeatureCollection } from "geojson";
import { useMapStore } from "@/lib/store/mapStore";
import { useUIStore } from "@/lib/store/uiStore";
import { OPENFREE_MAP_STYLE } from "@/lib/constants";
import { fetchRoute } from "@/lib/orsService";

let routeDebounceTimer: ReturnType<typeof setTimeout> | null = null;

export default function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const isDraggingRef = useRef(false);
  const dragPointIdRef = useRef<string | null>(null);
  const pointsGeoJSONRef = useRef<FeatureCollection>({ type: "FeatureCollection", features: [] });
  const [mapReady, setMapReady] = useState(false);

  const points = useMapStore((s) => s.points);
  const settings = useMapStore((s) => s.settings);
  const addPoint = useMapStore((s) => s.addPoint);
  const updatePoint = useMapStore((s) => s.updatePoint);
  const setCenter = useMapStore((s) => s.setCenter);
  const setZoom = useMapStore((s) => s.setZoom);
  const center = useMapStore((s) => s.center);
  const zoom = useMapStore((s) => s.zoom);

  const isLocked = useUIStore((s) => s.isLocked);
  const selectedPointId = useUIStore((s) => s.selectedPointId);
  const setRouteGeometry = useUIStore((s) => s.setRouteGeometry);
  const showToast = useUIStore((s) => s.showToast);
  const routeGeometry = useUIStore((s) => s.routeGeometry);
  const routeIsError = useUIStore((s) => s.routeIsError);

  // Init map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: OPENFREE_MAP_STYLE,
      center,
      zoom,
      canvasContextAttributes: { preserveDrawingBuffer: true },
    });

    map.on("moveend", () => {
      const c = map.getCenter();
      setCenter([c.lng, c.lat]);
      setZoom(map.getZoom());
    });

    map.on("load", () => {
      // Route source + layer
      map.addSource("route", {
        type: "geojson",
        data: { type: "Feature", geometry: { type: "LineString", coordinates: [] }, properties: {} },
      });
      map.addLayer({
        id: "route-line",
        type: "line",
        source: "route",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#2563eb", "line-width": 3 },
      });

      // Points source + layer
      map.addSource("points", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "points-circle",
        type: "circle",
        source: "points",
        paint: {
          "circle-radius": ["get", "size"] as unknown as number,
          "circle-color": ["get", "color"] as unknown as string,
          "circle-stroke-color": [
            "case",
            ["get", "selected"] as unknown as boolean,
            "#ffffff",
            "rgba(255,255,255,0.6)",
          ] as unknown as string,
          "circle-stroke-width": [
            "case",
            ["get", "selected"] as unknown as boolean,
            3,
            1.5,
          ] as unknown as number,
          "circle-opacity": ["get", "visible"] as unknown as number,
        },
      });

      // Point labels
      map.addLayer({
        id: "points-label",
        type: "symbol",
        source: "points",
        filter: ["==", ["get", "visible"], 1],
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

      mapRef.current = map;
      map.once("idle", () => setMapReady(true));
    });

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Click to add point
  const handleMapClick = useCallback(
    (e: MapMouseEvent) => {
      if (isLocked) return;
      if (isDraggingRef.current) return;
      const { lng, lat } = e.lngLat;
      addPoint({ name: `Point ${Date.now()}`, coordinates: [lng, lat] });
    },
    [isLocked, addPoint]
  );

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.on("click", handleMapClick);
    return () => { map.off("click", handleMapClick); };
  }, [mapReady, handleMapClick]);

  // Drag to reposition
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    function onMousedown(e: MapMouseEvent & { features?: maplibregl.MapGeoJSONFeature[] }) {
      if (isLocked) return;
      const features = map!.queryRenderedFeatures(e.point, { layers: ["points-circle"] });
      if (!features.length) return;
      e.preventDefault();
      isDraggingRef.current = true;
      dragPointIdRef.current = features[0].properties?.id ?? null;
      map!.getCanvas().style.cursor = "grabbing";
      map!.dragPan.disable();
    }

    function onMousemove(e: MapMouseEvent) {
      if (!isDraggingRef.current || !dragPointIdRef.current) return;
      const { lng, lat } = e.lngLat;
      const source = map!.getSource("points") as GeoJSONSource | undefined;
      if (!source) return;
      const updated: FeatureCollection = {
        ...pointsGeoJSONRef.current,
        features: pointsGeoJSONRef.current.features.map((f) =>
          f.properties?.id === dragPointIdRef.current
            ? { ...f, geometry: { type: "Point" as const, coordinates: [lng, lat] } }
            : f
        ),
      };
      source.setData(updated);
    }

    function onMouseup(e: MapMouseEvent) {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      map!.dragPan.enable();
      map!.getCanvas().style.cursor = "";
      if (dragPointIdRef.current) {
        updatePoint(dragPointIdRef.current, {
          coordinates: [e.lngLat.lng, e.lngLat.lat],
        });
      }
      dragPointIdRef.current = null;
    }

    map.on("mousedown", "points-circle", onMousedown as (e: maplibregl.MapLayerMouseEvent) => void);
    map.on("mousemove", onMousemove);
    map.on("mouseup", onMouseup);
    map.on("mouseleave", "points-circle", () => {
      if (!isDraggingRef.current) map!.getCanvas().style.cursor = "";
    });
    map.on("mouseenter", "points-circle", () => {
      if (!isLocked) map!.getCanvas().style.cursor = "pointer";
    });

    return () => {
      map.off("mousedown", "points-circle", onMousedown as (e: maplibregl.MapLayerMouseEvent) => void);
      map.off("mousemove", onMousemove);
      map.off("mouseup", onMouseup);
    };
  }, [mapReady, isLocked, updatePoint]);

  // Sync points to GeoJSON source
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const source = map.getSource("points") as GeoJSONSource | undefined;
    if (!source) return;

    const data: FeatureCollection = {
      type: "FeatureCollection",
      features: points.map((p) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: p.coordinates },
        properties: {
          id: p.id,
          name: p.name,
          color: p.color ?? settings.pointColor,
          size: (p.size ?? settings.pointSize) / 2,
          visible: (p.visible !== false && settings.showPoints) ? 1 : 0,
          selected: p.id === selectedPointId ? true : false,
        },
      })),
    };
    pointsGeoJSONRef.current = data;
    source.setData(data);
  }, [mapReady, points, settings, selectedPointId]);

  // Sync route paint properties
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!map.getLayer("route-line")) return;
    map.setPaintProperty("route-line", "line-color", routeIsError ? "#ef4444" : settings.lineColor);
    map.setPaintProperty("route-line", "line-width", settings.lineSize);
    map.setLayoutProperty("route-line", "visibility", settings.showLines ? "visible" : "none");
  }, [mapReady, settings, routeIsError]);

  // Sync route geometry
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const source = map.getSource("route") as GeoJSONSource | undefined;
    if (!source) return;

    if (!settings.showLines || points.length < 2) {
      source.setData({ type: "Feature", geometry: { type: "LineString", coordinates: [] }, properties: {} });
      return;
    }

    if (settings.lineMode === "straight") {
      source.setData({
        type: "Feature",
        geometry: { type: "LineString", coordinates: points.map((p) => p.coordinates) },
        properties: {},
      });
      setRouteGeometry(null);
      return;
    }

    // Route mode — debounce ORS call
    if (routeDebounceTimer) clearTimeout(routeDebounceTimer);
    routeDebounceTimer = setTimeout(async () => {
      try {
        const coords = points.map((p) => p.coordinates);
        const result = await fetchRoute(coords, settings.travelMode);
        setRouteGeometry(result.geometry);
        const src = mapRef.current?.getSource("route") as GeoJSONSource | undefined;
        src?.setData({ type: "Feature", geometry: result.geometry, properties: {} });
      } catch {
        setRouteGeometry(
          { type: "LineString", coordinates: points.map((p) => p.coordinates) },
          true
        );
        showToast("Route unavailable — showing direct lines", "error");
        const src = mapRef.current?.getSource("route") as GeoJSONSource | undefined;
        src?.setData({
          type: "Feature",
          geometry: { type: "LineString", coordinates: points.map((p) => p.coordinates) },
          properties: {},
        });
      }
    }, 1000);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, points, settings.lineMode, settings.showLines, settings.travelMode]);

  // Pan to selected point
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedPointId) return;
    const point = points.find((p) => p.id === selectedPointId);
    if (point) map.flyTo({ center: point.coordinates, speed: 1.5 });
  }, [selectedPointId, points]);

  // Sync routeGeometry from store when it changes externally
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!routeGeometry) return;
    const source = map.getSource("route") as GeoJSONSource | undefined;
    source?.setData({ type: "Feature", geometry: routeGeometry, properties: {} });
  }, [routeGeometry]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute bottom-8 right-3 flex flex-col gap-1 z-10">
        <button
          onClick={() => mapRef.current?.zoomIn()}
          className="flex h-8 w-8 items-center justify-center rounded bg-white shadow text-gray-700 text-lg font-light hover:bg-gray-50 border border-gray-200"
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          onClick={() => mapRef.current?.zoomOut()}
          className="flex h-8 w-8 items-center justify-center rounded bg-white shadow text-gray-700 text-lg font-light hover:bg-gray-50 border border-gray-200"
          aria-label="Zoom out"
        >
          −
        </button>
      </div>
    </div>
  );
}
