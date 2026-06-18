<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# Map Printer — Architecture Guide

## Overview

Single-page React 19 app (Next.js 16, static export). One page (`app/page.tsx`) renders a full-screen map on the left and a collapsible sidebar on the right. All state is local to the browser.

## Key Decisions

- **MapLibre GL JS 5.x** is used **directly** (no react-map-gl) — gives full control over canvas export
- `preserveDrawingBuffer` is set via `canvasContextAttributes: { preserveDrawingBuffer: true }` (MapLibre 5.x API)
- **Next.js static export**: `output: 'export'` in `next.config.ts` → `out/` directory
- Every component using browser APIs must have `'use client'` at the top
- MapView and CropFrameOverlay are loaded via `dynamic(() => import(...), { ssr: false })` to prevent SSR errors

## File Structure

```
frontend/
  app/
    page.tsx          ← root layout: map + sidebar, auto-save, load-on-start
    layout.tsx        ← metadata, global CSS, MapLibre CSS import
    globals.css       ← Tailwind v4 + base body styles
  components/
    MapView.tsx       ← MapLibre map, GeoJSON layers, drag, click-to-add
    CropFrameOverlay.tsx ← export ratio frame overlay
    LockButton.tsx    ← lock/unlock map editing mode
    Sidebar.tsx       ← sidebar container, uses Section
    sidebar/
      Section.tsx     ← collapsible section wrapper
      MapSection.tsx  ← New / Open / Export JSON / ORS key
      PointsSection.tsx ← search, sortable list, per-point overrides
      DisplaySection.tsx ← show/hide, line mode, sliders, color picker
      ExportSection.tsx  ← ratio, resolution, PNG/JPG export
    modals/
      OrsKeyModal.tsx  ← ORS key prompt (shown on first route request)
      ConfirmDialog.tsx ← generic confirm/cancel modal
      Toast.tsx        ← bottom toast notification
  lib/
    types.ts          ← TypeScript types: Point, MapDocument, DisplaySettings, ExportSettings
    constants.ts      ← RATIOS, RESOLUTION_STEPS, defaults, estimateDpi, computeHeight
    db.ts             ← Dexie IndexedDB: saveToDb, loadFromDb, clearDb
    orsKey.ts         ← localStorage helpers for ORS API key
    orsService.ts     ← ORS routing API call, auto-prompts for key
    exportService.ts  ← offscreen MapLibre export to PNG/JPG
    store/
      mapStore.ts     ← Zustand: document state (points, settings, exportSettings)
      uiStore.ts      ← Zustand: UI state (isLocked, selectedPoint, toast, route geometry)
```

## State Architecture

Two Zustand stores:

**`useMapStore`** (persisted to IndexedDB, exported as JSON):
- `points: Point[]` — ordered array
- `settings: DisplaySettings` — global display settings
- `exportSettings: ExportSettings` — ratio + widthPx
- `center`, `zoom` — map viewport

**`useUIStore`** (ephemeral, not persisted):
- `isLocked` — whether map editing is enabled
- `selectedPointId` — triggers flyTo + highlight
- `routeGeometry` / `routeIsError` — current route from ORS
- `toast` — current toast notification
- `showOrsModal` / `orsModalResolve` — ORS key prompt promise pattern
- `openSections` — which sidebar sections are expanded

## Adding Features

**New sidebar section**: add a `components/sidebar/YourSection.tsx`, wrap it in `<Section id="..." title="...">` in `Sidebar.tsx`.

**New point property**: add to the `Point` type in `lib/types.ts`, update `useMapStore`'s `addPoint`, and handle in `MapView.tsx`'s GeoJSON sync effect.

**New export format**: extend `ExportOptions` in `lib/exportService.ts` and add a button in `ExportSection.tsx`.

**ORS travel modes**: add to the `TravelMode` union in `lib/types.ts` and add an `<option>` in `DisplaySection.tsx`.

## MapLibre Notes

- Map instance lives in `mapRef.current` inside `MapView.tsx`
- Layers are added in the `map.on('load')` callback — always check `map.isStyleLoaded()` before calling `getSource`/`getLayer`
- Use `(source as GeoJSONSource).setData(...)` to update GeoJSON sources
- Points use a `circle` layer; labels use a `symbol` layer on the same `points` source
- Route uses a `line` layer on the `route` source
