## Why

When OpenRouteService cannot compute a route across all points in one request (e.g. one leg is unroutable), the app silently gives up and draws a full straight-line fallback in red. This throws away any legs that *could* have been routed successfully, and gives the user no chance to try a more granular approach before falling back.

## What Changes

- On ORS routing failure for the full point set, show a confirmation modal asking whether to retry by requesting routes between each consecutive pair of points separately, warning that this may issue several additional ORS requests and that any pair that still fails will render as a straight line.
- If the user declines, switch `lineMode` to `"straight"` (instead of drawing a one-off red fallback) so the sidebar reflects the actual state and the user isn't asked again until they manually switch back to "route" mode.
- If the user accepts, request routes for each consecutive point pair sequentially (not in parallel, to avoid bursting ORS rate limits), splicing in a straight line for any pair that fails and the real ORS geometry for pairs that succeed, concatenated into one route.
- **BREAKING**: Remove the red "error" line color for routing failures — routes (whether fully-ORS, fully-straight, or a mix) now always render in the configured `lineColor`. The "Route unavailable — showing direct lines" red-fallback toast is replaced by the confirmation modal flow.
- While segmented routing is in effect (user accepted), a subsequent full-route failure (e.g. after points change) re-prompts the same modal rather than silently retrying or falling back.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `route-drawing`: Replaces the unconditional red straight-line fallback on ORS failure with a user-confirmed segmented-routing retry. Adds per-segment fallback behavior and removes the red error line color.

## Impact

- `frontend/lib/orsService.ts`: gains a segmented routing function and ORS error-code awareness (to distinguish "no route" failures worth retrying from auth/network failures).
- `frontend/lib/store/uiStore.ts`: gains a promise-based modal state for the "try separately?" confirmation, following the existing `showOrsKeyPrompt` pattern; `routeIsError` red-styling is retired.
- `frontend/components/MapView.tsx`: route-fetch effect changes to call the new fallback-confirmation flow instead of catching-and-fallback-to-red.
- `frontend/components/modals/`: new modal (or reuse of `ConfirmDialog` with a neutral/blue confirm button) for the "try separately?" prompt.
