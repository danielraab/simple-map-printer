## Context

Next.js 16 + React 19 project already initialised at `frontend/` via `create-next-app`. Includes: TypeScript, Tailwind CSS v4 (PostCSS), ESLint, App Router (`app/` directory). The app compiles to static files (`output: 'export'` in `next.config.ts`) and is deployed without a server. All state is local to the browser. Three external APIs are used: Nominatim (geocoding), OpenRouteService (routing), and OpenFreeMap (map tiles). The primary output artifact is a print-quality PNG or JPG suitable for photobook printing.

Because Next.js App Router defaults to React Server Components, every component that uses browser APIs (MapLibre, Zustand, Dexie, event handlers) must be marked `'use client'`. The single-page nature of the app means almost all components will carry this directive.

## Goals / Non-Goals

**Goals:**
- Single-page React 19 app with Next.js 16, compilable to a static `out/` folder via `output: 'export'`
- MapLibre GL JS map with OpenFreeMap vector tiles
- Full point CRUD with drag-to-reorder, per-point style overrides
- Routed or straight-line path between all points; red fallback on routing failure
- IndexedDB persistence (one map at a time) via Dexie.js
- PNG/JPG export at up to 5000px using an offscreen MapLibre instance
- Crop-frame overlay on the map showing the selected export ratio
- ORS API key stored in localStorage, prompted on first routing use
- README.md and AGENTS.md updated with project-specific content (boilerplate files already exist at `frontend/`)

**Non-Goals:**
- Server-side rendering or any backend
- PWA / offline tile caching
- GPX import (deferred)
- SVG or PDF export (deferred)
- Multiple simultaneous maps / maps library view
- User accounts or cloud sync

## Decisions

### D1a: Next.js 16 with `output: 'export'` for static file generation

The user initialised a Next.js project rather than Vite. Next.js with `output: 'export'` in `next.config.ts` produces a fully static `out/` directory on `next build` — no Node.js server needed at runtime. This satisfies the static-files-only requirement. Implications:

- `next start` is not used; serve `out/` with any static host or `npx serve out`
- Next.js Image Optimisation is incompatible with static export — use plain `<img>` tags
- All dynamic routes would need `generateStaticParams`; not relevant here (single page)
- App Router is used; the single page lives at `app/page.tsx`

### D1b: Direct MapLibre GL JS over react-map-gl

react-map-gl is a React wrapper that adds abstraction over MapLibre. For this app, we need direct access to `preserveDrawingBuffer`, the canvas element, and the offscreen rendering trick for high-res export. Direct MapLibre avoids the abstraction penalty and gives full control. The map instance is stored in a React ref and initialised in a `useEffect`. The `<MapView>` component must be marked `'use client'` since MapLibre accesses the DOM directly.

### D2: Offscreen canvas for high-res export

MapLibre renders to a WebGL canvas at the container's CSS pixel size × `devicePixelRatio`. To export at e.g. 4000px on a 1920px screen, we:
1. Create a hidden `<div>` sized to the target export dimensions
2. Mount a second MapLibre instance into it with `preserveDrawingBuffer: true` and `devicePixelRatio: 1`
3. Copy the current map's center, zoom, and bearing
4. Re-add all point markers and the route layer to this instance
5. Wait for `map.on('idle')` (all tiles loaded)
6. Call `canvas.toDataURL('image/png')` or `'image/jpeg'`
7. Trigger a browser download; destroy the hidden instance

Alternative considered: `map.getCanvas().toDataURL()` on the visible map. Rejected because it's limited to screen resolution and requires the map panel to be exactly the export size.

### D3: Zustand for state management

The app has one meaningful piece of shared state: the current `MapDocument` (points, settings, export settings) plus UI state (selected point, lock mode, sidebar section open/closed). Zustand is the lightest fit for React 19 — no context boilerplate, no reducers. State is split into two stores: `useMapStore` (document state) and `useUIStore` (ephemeral UI state).

### D4: Dexie.js for IndexedDB

Raw IndexedDB is verbose. Dexie gives a clean Promise/async API, TypeScript support, and handles schema versioning. One database (`MapPrinterDB`), one table (`maps`), currently storing one document by a fixed key `"current"`. The schema is versioned so future multi-map support is a migration, not a rewrite.

### D5: Crop-frame overlay instead of resizing the map

When a ratio is selected, the map panel stays full-size but a semi-transparent overlay dims the area outside the export frame, with a bright border showing the export boundary. This is the standard crop-preview pattern from photo editors. The export captures exactly the framed region by computing the MapLibre `fitBounds` or center+zoom equivalent for the visible frame.

### D6: ORS key in localStorage, prompted on first use

The app is static; any key in the bundle is visible. For a personal/shareable tool, the right balance is: prompt the user for their own free ORS key the first time they trigger routing, store it in localStorage under `ors_api_key`, and provide a way to clear/re-enter it. Rate limits apply per key, so each user is on their own quota.

### D7: Resolution step list (20 options)

```
100, 200, 300, 400, 500, 600, 700, 800, 1000, 1200,
1500, 1800, 2000, 2500, 3000, 3500, 4000, 4500, 4750, 5000
```
Steps are 100px at low end, increasing to 250–500px at high end. The UI shows an estimated DPI hint ("~254 dpi at A4 landscape") computed from the physical size of the selected ratio at standard photobook dimensions.

### D8: Ratio list (9 options, width-based)

All ratios are stored as `{ label, widthRatio, heightRatio }`. The selected `widthPx` from the dropdown gives `heightPx = widthPx * (heightRatio / widthRatio)`.

```
Square 1:1 | Photo 4:3 | Photo 3:2 | Wide 16:9 | Panoramic 2:1
A4/A5 √2:1 | US Letter 11:8.5 | Portrait 3:4 | Portrait 2:3
```

### D9: Routing — one ORS call for all waypoints

All points are submitted as one ORS `/v2/directions/{mode}` request. ORS supports up to 50 waypoints on the free tier. On any error (network, rate limit, no route found), the entire path falls back to straight red lines and a toast notification is shown. No per-segment partial routing — keeps the logic simple.

### D10: Point drag-to-reorder in sidebar

Use `@dnd-kit/core` and `@dnd-kit/sortable` for the sidebar list. This library is lightweight, accessible, and works well with React 19. Map markers are re-rendered in the new order after a reorder event. Drag-to-reposition on the map (moving a marker) uses MapLibre's built-in drag events on GeoJSON markers.

## Risks / Trade-offs

- **Tile loading on export** → The offscreen MapLibre instance must wait for `map.on('idle')` before capturing. At high zoom levels this could take several seconds. Mitigation: show a loading spinner and progress indication during export.
- **ORS rate limit (2000/day)** → Heavy users of the route feature could exhaust their daily quota. Mitigation: debounce route requests (only re-route after the user stops adding/moving points for 1s); cache the last route geometry in the store.
- **Attribution on export** → OpenFreeMap and ORS require attribution. A small text footer is rendered onto the export canvas after tile capture. This is rendered using Canvas 2D API after `toDataURL` is called on the WebGL canvas by drawing the attribution onto a new composite canvas.
- **Canvas CORS for tiles** → `preserveDrawingBuffer: true` on the MapLibre instance is required; without it `toDataURL` throws a security error. OpenFreeMap tiles are served with permissive CORS headers — if this ever changes, export breaks.
- **Large export memory** → 5000px × 3540px RGBA = ~70MB in memory. Modern browsers handle this, but Safari has stricter canvas limits. Mitigation: document this limitation; suggest lower resolution for Safari users if issues arise.

## Open Questions

- Should the export frame overlay respond to map pan/zoom (i.e., the frame stays fixed and the map moves under it)? This is the intended UX — confirm before implementing.
- Travel mode (car/walk/cycle) — stored per-map in `DisplaySettings` or as a one-time global preference?
