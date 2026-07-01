## 1. ORS service: error detection and segmented fetch

- [x] 1.1 In `frontend/lib/orsService.ts`, parse the ORS error response body on `!response.ok` and throw a typed error (e.g. `OrsRouteError` with a `code`/`isNoRouteFound` field) instead of the generic `Error("ORS error: ${status}")`
- [x] 1.2 Add `fetchRouteSegmented(points, mode)` that, for each consecutive pair of points, awaits `fetchRoute([p1, p2], mode)` sequentially (no `Promise.all`), catches per-pair failures, substitutes a straight `LineString` segment for any failing pair, and concatenates all segments (routed or straight) into one `LineString`
- [x] 1.3 Add a top-level `fetchRouteWithFallback(points, mode)` (or equivalent) that calls `fetchRoute` with the full point set, and on a detected "no route found" error, awaits the new confirmation prompt (task 2.1) before deciding whether to call `fetchRouteSegmented` or rethrow for the caller's existing straight-line fallback

## 2. UI store: confirmation modal state

- [x] 2.1 In `frontend/lib/store/uiStore.ts`, add `showRouteFallbackModal` (boolean) and a resolver field, plus a `promptRouteFallback(): Promise<boolean>` action mirroring `showOrsKeyPrompt`/`resolveOrsModal`
- [x] 2.2 Remove `routeIsError` (or stop using it for color) since line color no longer varies by fallback state; keep only what's needed for any partial-fallback toast copy, if used

## 3. Confirmation modal UI

- [x] 3.1 Add a `variant` prop (`"destructive" | "neutral"`, default `"destructive"`) to `frontend/components/modals/ConfirmDialog.tsx`, styling the confirm button blue for `"neutral"` and leaving existing red styling as the default for current callers
- [x] 3.2 Wire a modal instance (in `MapView.tsx` or `Sidebar`/root layout, matching where `OrsKeyModal` is currently mounted) that renders `ConfirmDialog` with `variant="neutral"`, driven by `useUIStore`'s `showRouteFallbackModal` state, with copy warning about additional ORS requests and that unroutable pairs will render as straight lines

## 4. MapView integration

- [x] 4.1 Update the route-fetch effect in `frontend/components/MapView.tsx` (~lines 267-291) to call the new `fetchRouteWithFallback` flow instead of directly calling `fetchRoute` and catching-to-red-fallback
- [x] 4.2 On decline, set `settings.lineMode = "straight"` via the map store (instead of drawing a one-off fallback), letting the existing `lineMode === "straight"` render branch take over
- [x] 4.3 On accept, render the concatenated segmented geometry returned by `fetchRouteSegmented` the same way a successful full-route result is rendered today
- [x] 4.4 Update the route paint-property effect (~lines 236-243) to always use `settings.lineColor`, removing the `routeIsError ? "#ef4444" : settings.lineColor` branch
- [x] 4.5 Keep the automatic straight-line fallback (with the existing "Route unavailable — showing direct lines" toast) for non-"no route" failures (network, auth, rate limit), without showing the new modal

## 5. Verification

- [x] 5.1 Manually verify: a point set that fails ORS routing entirely triggers the modal; declining switches the sidebar's line-mode dropdown to "Straight" and draws lines in the configured color
- [x] 5.2 Manually verify: accepting the modal for a point set where only some pairs are routable renders a mix of real route and straight segments, all in the configured line color, with sequential (not simultaneous) network requests visible in devtools
- [x] 5.3 Manually verify: after accepting once, changing points again and hitting a full-route failure re-shows the modal
- [x] 5.4 Manually verify: a simulated non-routing failure (e.g. temporarily invalid API key swapped back after auth flow, or offline network) still auto-falls-back to straight lines with the toast, without showing the new modal
- [x] 5.5 Run lint/build (`npm run lint`, `npm run build` in `frontend/`) to confirm no regressions
