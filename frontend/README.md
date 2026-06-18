# Map Printer

A local, static-deployable web app for creating print-quality travel maps — ideal for photobooks and travel documentation.

## Features

- Interactive map powered by MapLibre GL JS with OpenFreeMap vector tiles
- Add points by clicking the map or searching addresses (Nominatim)
- Drag to reorder and reposition points
- Route drawing via OpenRouteService (car / walk / cycle), with straight-line fallback
- Per-point color, size, and visibility overrides
- IndexedDB persistence — your map survives page reloads
- JSON import/export
- PNG/JPG export at up to 5000px with ratio crop-frame preview (9 aspect ratios)
- Compiles to fully static files — no server required

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Static Build

```bash
npm run build
# Output is in the `out/` directory
npx serve out
```

## ORS API Key

Routing requires a free API key from [openrouteservice.org](https://openrouteservice.org).  
Sign up, copy your key, and paste it when prompted on first route use.  
The key is stored in your browser's `localStorage` only — never sent anywhere except ORS.

To update the key: open the **⋯** menu in the sidebar → **Update ORS Key**.

## Attribution

- Map tiles: [OpenFreeMap](https://openfreemap.org) © OpenFreeMap contributors
- Geocoding: [Nominatim](https://nominatim.openstreetmap.org) / OpenStreetMap contributors
- Routing: [OpenRouteService](https://openrouteservice.org)
- Map data: © [OpenStreetMap](https://openstreetmap.org/copyright) contributors
