## Context

`frontend/lib/orsService.ts` exposes `fetchRoute(coordinates, mode)`, which POSTs all point coordinates to ORS in one request and throws a generic `Error` on any non-ok response or missing geometry — no distinction between "no route found," rate limiting, or auth failure. `frontend/components/MapView.tsx` calls this inside a 1-second-debounced effect keyed on `points`/`settings.lineMode`/`settings.showLines`/`settings.travelMode`; today any failure is caught and replaced with a full straight-line fallback rendered in red (`routeIsError` flag), plus an error toast.

`useUIStore` already has a promise-based "ask the user, then resume" pattern for the ORS API key (`showOrsKeyPrompt` / `resolveOrsModal`), called directly from `orsService.ts`. This change follows the same shape for a new "try separately?" confirmation.

## Goals / Non-Goals

**Goals:**
- Detect ORS "no route found" failures specifically (as opposed to network/auth failures) so the new prompt is only offered when segmenting could plausibly help.
- Ask the user, via a promise-based modal, whether to retry routing pair-by-pair instead of immediately falling back to straight lines.
- On accept, issue sequential (not parallel) per-pair ORS requests, splicing a straight line into any pair that still fails, and concatenate into one route LineString.
- On decline, set `settings.lineMode = "straight"` so the sidebar reflects reality and the user isn't re-prompted until they manually switch back to "route".
- Always render the resulting line in `settings.lineColor`, regardless of whether any segment fell back to straight — retire the red "error" line color and the "Route unavailable" toast for this path.
- Re-prompt on subsequent full-route failures while still in segmented/"route" mode (e.g. after points change again).

**Non-Goals:**
- No visual distinction (e.g. dashing) between ORS-routed and straight-fallback segments within the same line — out of scope for this change.
- No change to the existing ORS-key-missing/401/403 handling in `fetchRoute` (`orsKey.ts` flow stays as-is).
- No retry/backoff logic for rate-limited (429) segment requests beyond running them sequentially; if ORS still rejects a sequential request, that pair falls back to straight, same as any other per-segment failure.

## Decisions

**1. Distinguish "no route" failures via ORS response body, not just HTTP status.**
`fetchRoute` currently throws `Error("ORS error: ${status}")` without reading the body. ORS returns a JSON body with an `error.code` on failure. We'll parse the body when `!response.ok` and throw a typed error (e.g. `OrsRouteError` with a `code` field) so callers can check whether the failure is a routing failure (worth offering the segmented retry) versus something else (network error, unexpected non-JSON body, etc., which should fall straight through to the existing straight-line fallback without prompting).
- *Alternative considered*: keying off HTTP status alone (e.g. treat all non-2xx as "try segmenting"). Rejected because it would also prompt on transient/auth failures where segmenting can't help and would just burn additional requests and time.

**2. New `fetchRouteSegmented(points, mode)` in `orsService.ts`, sequential not parallel.**
Iterates consecutive point pairs, calling `fetchRoute([p1, p2], mode)` one at a time (awaited in a loop, not `Promise.all`), to avoid bursting ORS's per-minute rate limit on free-tier keys, which is already a concern given the app auto-prompts for a free key. Each pair's failure is caught individually — that pair's segment becomes a straight line between its two points; success keeps the real geometry. Segments are concatenated (sharing the junction coordinate) into a single `LineString`.
- *Alternative considered*: `Promise.all` for speed. Rejected — for a route with many points this could fire many simultaneous requests and risk 429s, which would defeat the purpose of the retry.

**3. Confirmation modal follows the existing promise-based store pattern.**
Add `showRouteFallbackModal` state + a resolver to `useUIStore`, mirroring `showOrsModal`/`orsModalResolve`. `fetchRoute`'s caller in `MapView.tsx` awaits this before deciding whether to call `fetchRouteSegmented`. This keeps the retry policy near the ORS integration rather than scattering decision logic through the component, consistent with how the key-prompt already works.
- *Alternative considered*: local component state in `MapView.tsx`. Rejected for consistency with the existing pattern and because `orsService.ts` is the only caller today, so there's no benefit to keeping the decision local.

**4. Reuse `ConfirmDialog` with a neutral (blue) confirm button rather than a new modal component.**
`ConfirmDialog` already supports `title`/`message`/`confirmLabel` props; only its confirm button styling is hardcoded to red (destructive). Add a `variant` prop (`"destructive" | "neutral"`, default `"destructive"` to preserve existing callers) rather than building a separate modal component.
- *Alternative considered*: a dedicated `RouteFallbackModal.tsx`. Rejected as unnecessary duplication for what's still a title/message/confirm/cancel shape.

**5. Decline path reuses the existing "straight" render path instead of a one-off fallback.**
Setting `settings.lineMode = "straight"` routes through the already-existing straight-line rendering effect (`MapView.tsx`, the `lineMode === "straight"` branch), which never used the red error color. This naturally satisfies "no re-prompt until user changes something" because the route-fetch effect's dependency array only re-runs the ORS path when `lineMode` is `"route"`.

**6. Retire `routeIsError`-driven red styling; always paint `settings.lineColor`.**
The paint-property effect that sets `line-color` based on `routeIsError` is simplified to always use `settings.lineColor`. `routeIsError` (or an equivalent) may still be tracked internally if useful for the segmented-partial-failure toast copy, but it no longer drives color.

## Risks / Trade-offs

- **[Risk]** Parsing ORS's error response body assumes a stable JSON error shape (`{ error: { code, message } }`). → **Mitigation**: guard with optional chaining and fall back to the generic "no route" prompt is only shown when the code is confidently identified as a routing failure; any parse failure or unrecognized shape falls through to the existing straight-line fallback without prompting, matching today's safe default.
- **[Risk]** Sequential per-pair requests are slower for point lists with many points (N-1 additional round-trips). → **Mitigation**: this is an explicit, user-confirmed opt-in (the modal warns about "several additional requests"), not an automatic background retry.
- **[Risk]** A user could decline, then later flip `lineMode` back to "route" via the sidebar dropdown while the underlying issue (e.g. an unroutable point) still exists, immediately re-triggering the same failure and modal. → **Mitigation**: acceptable — this mirrors manually re-enabling any feature that previously failed; no special-casing needed.

## Open Questions

None outstanding — all prior open questions (partial-segment behavior, re-prompt semantics, request concurrency, modal button color, line coloring) were resolved during exploration and are captured in Decisions above.
