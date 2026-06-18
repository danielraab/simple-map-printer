## Why

There is no good local-first, static-deployable tool for creating printable travel maps suitable for photobooks. Existing solutions either require accounts, servers, or produce low-quality raster output. This app fills that gap with a clean, purpose-built web tool that compiles to static files and exports print-quality maps.

## What Changes

- New Next.js 16 + React 19 application; default project scaffold already initialised at `frontend/`
- Single-page map editor with MapLibre GL JS rendering OpenFreeMap vector tiles
- Full point management: add via click/address search, drag to reposition, reorder, per-point style overrides
- Route drawing via OpenRouteService API (car/walk/cycle), with straight-line fallback on failure
- IndexedDB persistence (one map at a time) with JSON import/export
- High-resolution PNG/JPG export (up to 5000px) with ratio crop-frame overlay on the map
- ORS API key prompted on first use, stored in localStorage

## Capabilities

### New Capabilities

- `map-view`: MapLibre GL JS map with OpenFreeMap tiles, lock/unlock interaction mode, crop-frame overlay showing selected export ratio
- `point-management`: Add points via map click or address search (Nominatim), drag-to-reposition, reorder via drag-and-drop in sidebar list, remove, per-point visibility/color/size overrides
- `route-drawing`: Draw straight lines or routed path between all points in order using OpenRouteService; red straight-line fallback on routing failure; travel mode selector (car/walk/cycle)
- `display-settings`: Global controls for point visibility, line visibility, line mode, line size, point size, point color — all overridable per point
- `map-persistence`: Save/load one map at a time to IndexedDB via Dexie.js; JSON import/export of the full map document
- `export`: PNG and JPG export at selected ratio and resolution (20-step list up to 5000px); offscreen MapLibre instance for high-res rendering; small attribution footer on output
- `ors-key-management`: Prompt user for ORS API key on first routing attempt; store in localStorage; allow re-entry via settings

### Modified Capabilities

## Impact

- Scaffold already exists at `frontend/` (Next.js 16, React 19, TypeScript, Tailwind v4, ESLint)
- `next.config.ts` must be updated to add `output: 'export'` for static file generation
- All map/UI components require `'use client'` directive (Next.js App Router defaults to Server Components)
- External API dependencies: Nominatim (geocoding, no key), OpenRouteService (routing, free-tier key), OpenFreeMap (vector tiles, no key)
- Build output: static files via `next build` → `out/` directory — no server required
- Browser APIs used: IndexedDB, Canvas, localStorage, hidden DOM canvas for high-res export
