## 1. Project Scaffold

- [x] 1.1 Next.js 16 + React 19 + TypeScript project initialised at `frontend/` via `create-next-app`
- [x] 1.2a Tailwind CSS v4 (PostCSS), ESLint, TypeScript already installed
- [ ] 1.2b Install remaining dependencies: `maplibre-gl`, `zustand`, `dexie`, `@dnd-kit/core`, `@dnd-kit/sortable`
- [x] 1.3 Tailwind CSS v4 already configured with PostCSS
- [ ] 1.4 Add `output: 'export'` to `frontend/next.config.ts` to enable static file generation
- [ ] 1.5 Set up base layout in `app/page.tsx`: full-height flex row with map area (flex-1) and fixed-width sidebar (360px); add `'use client'` directive
- [ ] 1.6 Configure TypeScript path aliases in `tsconfig.json` (e.g. `@/` → `./`)

## 2. Data Model & State

- [ ] 2.1 Define TypeScript types: `Point`, `DisplaySettings`, `ExportSettings`, `MapDocument`
- [ ] 2.2 Create `useMapStore` (Zustand) for document state: points, settings, exportSettings, mapCenter, zoom
- [ ] 2.3 Create `useUIStore` (Zustand) for ephemeral UI: selectedPointId, isLocked, activeSections, isExporting
- [ ] 2.4 Initialise Dexie database `MapPrinterDB` with `maps` table and schema version 1
- [ ] 2.5 Implement auto-save: subscribe to `useMapStore` and write to IndexedDB within 500ms (debounced)
- [ ] 2.6 Implement load-on-start: read `"current"` key from IndexedDB and hydrate `useMapStore` on app init

## 3. Map Rendering

- [ ] 3.1 Create `<MapView>` component: initialise MapLibre GL JS with OpenFreeMap bright style, `preserveDrawingBuffer: true`
- [ ] 3.2 Implement lock/unlock button in top-right corner of the map overlay
- [ ] 3.3 Implement click-to-add-point handler (fires only when unlocked)
- [ ] 3.4 Render point markers as MapLibre GeoJSON source + symbol/circle layer, synced from store
- [ ] 3.5 Implement per-marker color and size from point overrides, falling back to global settings
- [ ] 3.6 Implement marker drag-to-reposition (MapLibre drag events, disabled when locked)
- [ ] 3.7 Implement point highlight on sidebar click (pan map to point, visual highlight on marker)

## 4. Crop-Frame Overlay

- [ ] 4.1 Create `<CropFrameOverlay>` component as an absolutely positioned div over the map canvas
- [ ] 4.2 Compute frame dimensions from selected ratio and available map container size
- [ ] 4.3 Render semi-transparent dim outside the frame, bright border inside
- [ ] 4.4 Update overlay dimensions reactively when ratio or container size changes
- [ ] 4.5 Hide overlay when no ratio is selected

## 5. Sidebar — Structure

- [ ] 5.1 Create `<Sidebar>` with collapsible `<Section>` component (Map, Points, Display, Export)
- [ ] 5.2 Implement Map section header with "New", "Open/Import JSON", and overflow menu (Export JSON, Update ORS Key)
- [ ] 5.3 Persist open/closed state of each section to `useUIStore`

## 6. Point Management UI

- [ ] 6.1 Implement address/coordinate search input using Nominatim (`https://nominatim.openstreetmap.org/search`)
- [ ] 6.2 Render search results as a dropdown list; close on selection or outside click
- [ ] 6.3 Handle coordinate string input (decimal degrees) without calling Nominatim
- [ ] 6.4 Implement points list with `@dnd-kit/sortable` for drag-to-reorder
- [ ] 6.5 Implement inline point name editing (double-click → input → save on blur/Enter)
- [ ] 6.6 Implement remove button per point
- [ ] 6.7 Implement per-point override editor (visibility toggle, color picker, size input) — expand on point row click

## 7. Route Drawing

- [ ] 7.1 Implement straight-line renderer: GeoJSON LineString layer on the map, styled from display settings
- [ ] 7.2 Implement ORS routing service: `POST /v2/directions/{mode}` with all waypoints, return GeoJSON geometry
- [ ] 7.3 Add 1-second debounce on points/mode changes before calling ORS
- [ ] 7.4 Render ORS route geometry as a MapLibre GeoJSON layer
- [ ] 7.5 Implement fallback: on ORS failure, render red straight lines and show toast notification
- [ ] 7.6 Cache last successful route geometry in store to avoid redundant API calls

## 8. Display Settings UI

- [ ] 8.1 Implement "show points" toggle wired to `useMapStore`
- [ ] 8.2 Implement "show lines" toggle
- [ ] 8.3 Implement line mode selector (straight / route) with travel mode sub-selector (car / walk / cycle) shown when route is active
- [ ] 8.4 Implement line size slider (range 1–20)
- [ ] 8.5 Implement point size slider (range 4–40)
- [ ] 8.6 Implement point color picker

## 9. ORS Key Management

- [ ] 9.1 Implement localStorage get/set/clear for `ors_api_key`
- [ ] 9.2 Create `<OrsKeyModal>` prompt dialog with explanation text and link to openrouteservice.org
- [ ] 9.3 Show modal on first routing attempt when key is absent
- [ ] 9.4 Show modal on ORS 401/403 response (clear stored key first)
- [ ] 9.5 Add "Update ORS Key" action to sidebar overflow menu

## 10. Map Persistence UI

- [ ] 10.1 Implement "New" action: confirmation dialog → reset store to defaults → clear IndexedDB
- [ ] 10.2 Implement JSON export: serialise `MapDocument` → `Blob` → browser download link
- [ ] 10.3 Implement JSON import: file picker → parse → validate schema → hydrate store
- [ ] 10.4 Show error toast if imported JSON fails schema validation

## 11. Export

- [ ] 11.1 Implement ratio dropdown (9 options) wired to `useMapStore.exportSettings.ratio`
- [ ] 11.2 Implement resolution dropdown (20 options) wired to `useMapStore.exportSettings.widthPx`
- [ ] 11.3 Compute and display derived height and estimated DPI below the dropdowns
- [ ] 11.4 Implement export button dropdown (PNG / JPG)
- [ ] 11.5 Implement offscreen export: create hidden div at target dimensions, mount second MapLibre instance, copy center/zoom, re-add all layers, wait for `map.on('idle')`
- [ ] 11.6 Capture `canvas.toDataURL()` from offscreen instance, composite attribution footer onto a new 2D canvas
- [ ] 11.7 Trigger browser file download; clean up offscreen instance
- [ ] 11.8 Wire loading state: disable export controls, show spinner during export

## 12. Documentation

- [ ] 12.1 Update `frontend/README.md`: replace Next.js boilerplate with project overview, quick start (`npm install && npm run dev`), static build (`npm run build` → `out/`), ORS key setup, attribution
- [ ] 12.2 Update `frontend/AGENTS.md`: append architecture overview, component map, state stores, key decisions summary, where to add features (preserve the existing Next.js agent rules at the top)
