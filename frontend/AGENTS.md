<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# Map Printer — Architecture Guide

## Overview

Single-page React 19 app (Next.js 16, static export). One page (`app/page.tsx`) renders a full-screen map on the left and a collapsible sidebar on the right. All state is local to the browser — no backend.

## Tech Stack

| Concern | Library | Notes |
|---|---|---|
| Map | MapLibre GL JS 5.x | Used directly, no react-map-gl |
| State | Zustand 5.x | Two stores: map doc + UI |
| Persistence | Dexie (IndexedDB) | Multi-map, auto-save |
| Drag & drop | @dnd-kit | Point reordering |
| Styling | Tailwind CSS v4 | |
| Routing | OpenRouteService API | Free key required |
| Geocoding | Nominatim | No key required |

## Key Decisions

- **MapLibre directly**: gives full control over canvas export; `preserveDrawingBuffer` is set via `canvasContextAttributes: { preserveDrawingBuffer: true }` (MapLibre 5.x API)
- **Next.js static export**: `output: 'export'` in `next.config.ts` → `out/` directory, no server needed
- Every component using browser APIs must have `'use client'` at the top
- `MapView` and `CropFrameOverlay` are loaded via `dynamic(() => import(...), { ssr: false })` to prevent SSR errors

## File Structure

```
frontend/
  app/
    page.tsx            ← root layout: map + sidebar, auto-save, load-on-start
    layout.tsx          ← metadata, global CSS, MapLibre CSS import
    globals.css         ← Tailwind v4 + base body styles
  components/
    MapView.tsx         ← MapLibre map, GeoJSON layers, drag, click-to-add, zoom buttons
    CropFrameOverlay.tsx ← export ratio frame overlay
    LockButton.tsx      ← lock/unlock map editing mode
    Sidebar.tsx         ← sidebar container, uses Section
    sidebar/
      Section.tsx       ← collapsible section wrapper
      MapSection.tsx    ← map name, New / Open (maps modal) / ⋯ menu (Export/Import JSON, ORS key)
      PointsSection.tsx ← search, sortable list, per-point overrides
      DisplaySection.tsx ← points/lines visibility cards with size + color controls
      ExportSection.tsx ← ratio, resolution, PNG/JPG export
    modals/
      MapsModal.tsx     ← saved maps list (open / delete)
      OrsKeyModal.tsx   ← ORS key prompt (shown on first route request)
      ConfirmDialog.tsx ← generic confirm/cancel modal
      Toast.tsx         ← bottom toast notification
  lib/
    types.ts            ← TypeScript types: Point, MapDocument, DisplaySettings, ExportSettings
    constants.ts        ← RATIOS, RESOLUTION_STEPS, defaults, estimateDpi, computeHeight
    db.ts               ← Dexie IndexedDB: multi-map CRUD + last-opened tracking
    orsKey.ts           ← localStorage helpers for ORS API key
    orsService.ts       ← ORS routing API call, auto-prompts for key
    exportService.ts    ← offscreen MapLibre export to PNG/JPG
    store/
      mapStore.ts       ← Zustand: document state (points, settings, exportSettings)
      uiStore.ts        ← Zustand: UI state (isLocked, selectedPoint, toast, route geometry)
```

## State Architecture

**`useMapStore`** (persisted to IndexedDB, exported as JSON):
- `id`, `name`, `createdAt`, `updatedAt` — document identity
- `points: Point[]` — ordered array
- `settings: DisplaySettings` — global display settings (see types below)
- `exportSettings: ExportSettings` — ratio + widthPx
- `center`, `zoom` — map viewport

**`useUIStore`** (ephemeral, not persisted):
- `isLocked` — whether map editing is enabled
- `selectedPointId` — triggers flyTo + highlight
- `routeGeometry` / `routeIsError` — current route from ORS
- `toast` — current toast notification
- `showOrsModal` / `orsModalResolve` — ORS key prompt promise pattern
- `openSections` — which sidebar sections are expanded

## Key Types (`lib/types.ts`)

```ts
interface DisplaySettings {
  showPoints: boolean;
  showLines: boolean;
  lineMode: "straight" | "route";  // default: "straight"
  travelMode: "driving-car" | "foot-walking" | "cycling-regular";
  lineSize: number;
  lineColor: string;   // hex — independent from pointColor
  pointSize: number;
  pointColor: string;  // hex — global default, overridable per point
}
```

## DB Layer (`lib/db.ts`)

Multiple named maps are stored in Dexie, keyed by `MapDocument.id` (UUID). The last-opened map ID is tracked in `localStorage` under `map-printer:last-map-id`.

| Function | Purpose |
|---|---|
| `saveToDb(doc)` | Upsert by `doc.id`; updates last-opened key |
| `loadFromDb()` | Load last-opened map; migrates legacy `"current"` record on first run |
| `listMaps()` | Returns `{id, name, createdAt, updatedAt}[]` sorted by `updatedAt` desc |
| `openMap(id)` | Load map by id; updates last-opened key |
| `deleteMap(id)` | Delete by id; clears last-opened key if it matches |
| `clearDb()` | Wipe all maps (used internally) |

Auto-save in `page.tsx` subscribes to `updatedAt` changes and calls `saveToDb` debounced at 500ms. Each map saves to its own DB entry — switching maps does not delete others.

## Adding Features

**New sidebar section**: add `components/sidebar/YourSection.tsx`, wrap it in `<Section id="..." title="...">` in `Sidebar.tsx`.

**New point property**: add to `Point` in `lib/types.ts`, update `useMapStore`'s `addPoint`, handle in `MapView.tsx`'s GeoJSON sync effect.

**New export format**: extend `ExportOptions` in `lib/exportService.ts`, add a button in `ExportSection.tsx`.

**New ORS travel mode**: add to the `TravelMode` union in `lib/types.ts`, add an `<option>` in `DisplaySection.tsx`.

**New modal**: follow the pattern of `MapsModal.tsx` — local open/close state in the caller, `useEffect` keydown listener for Escape, backdrop `onClick` to close.

## MapLibre Notes

- Map instance lives in `mapRef.current` inside `MapView.tsx`
- Layers are added in the `map.on('load')` callback — always check `map.isStyleLoaded()` before calling `getSource`/`getLayer`
- Use `(source as GeoJSONSource).setData(...)` to update GeoJSON sources
- Points use a `circle` layer + `symbol` label layer on the `points` source
- Route (both straight and ORS) uses a `line` layer on the `route` source
- Line color comes from `settings.lineColor`; point color from `settings.pointColor` (or per-point `point.color`)
- Zoom controls call `mapRef.current.zoomIn()` / `zoomOut()` directly
