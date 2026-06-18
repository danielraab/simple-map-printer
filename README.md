# Map Printer

A local, static-deployable web app for creating print-quality travel maps — ideal for photobooks and travel documentation.

## Features

- Interactive map (MapLibre GL JS + OpenFreeMap tiles) with zoom controls
- Click the map or search addresses (Nominatim) to add points
- Straight-line or routed connections (OpenRouteService — car / walk / cycle)
- Per-point color, size, and visibility overrides; drag to reorder
- Display controls: show/hide points and lines, color and size per layer
- Multiple named maps saved to IndexedDB — switch between them without losing work
- JSON import/export
- PNG/JPG export up to 5000px wide with 9 aspect-ratio crop-frame presets
- Compiles to fully static files — no server required

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Static Build

```bash
npm run build   # output in out/
npx serve out
```

## ORS API Key

Routing requires a free key from [openrouteservice.org](https://openrouteservice.org). You'll be prompted on first route use. To update it: **⋯ menu → Update ORS Key**.

## Attribution

Map tiles: [OpenFreeMap](https://openfreemap.org) · Geocoding: [Nominatim](https://nominatim.openstreetmap.org) / OpenStreetMap · Routing: [OpenRouteService](https://openrouteservice.org)

---

For architecture and development guidance see [AGENTS.md](./AGENTS.md).
