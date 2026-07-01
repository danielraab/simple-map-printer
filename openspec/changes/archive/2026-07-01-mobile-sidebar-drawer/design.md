## Context

`frontend/app/page.tsx` lays out the app as a single flex row: a flex-1 map area and a `w-[360px] flex-shrink-0` sidebar column, both always rendered. `LockButton.tsx` independently self-positions at `absolute right-3 top-3 z-10` over the map. `Section.tsx` provides per-section (Map/Points/Display/Export) collapse inside the sidebar, but the sidebar container itself has no visibility toggle. There are currently zero responsive (`sm:`/`md:`/`lg:`) classes anywhere in the codebase — this change introduces the app's first breakpoint.

Modal-type overlays (`MapsModal`, `OrsKeyModal`, `ConfirmDialog`) and `Toast` all use `z-50`. The map's own floating controls (`LockButton`, zoom buttons in `MapView.tsx`) use `z-10`. The map container's size is already observed reactively via a `ResizeObserver` in `CropFrameOverlay.tsx`, and PNG/JPG export (`exportService.ts`) renders into a fully detached, offscreen MapLibre instance driven by store state (`center`, `zoom`, `points`, `settings`) — it never reads the visible DOM, so sidebar visibility has no effect on export output.

## Goals / Non-Goals

**Goals:**
- Make the app usable on mobile-width viewports by turning the sidebar into an off-canvas overlay drawer below the `md` breakpoint, toggled by a new ☰ button.
- Leave desktop layout and behavior pixel-identical to today.
- Keep the lock button and menu button visually grouped, top-right, right-aligned.

**Non-Goals:**
- No changes to export rendering, persistence, or any non-layout capability.
- No tablet-specific intermediate layout — this is a binary desktop/mobile split at one breakpoint.
- Not making every sidebar interaction auto-close the drawer — only point selection does.

## Decisions

**Breakpoint: Tailwind `md` (768px).** Matches Tailwind's conventional phone/tablet split and is the only breakpoint the app needs for a binary "overlay drawer" vs. "fixed column" decision. No custom breakpoint required.

**Overlay via responsive utility classes, not a separate mobile component tree.** The existing sidebar wrapper `<div>` in `page.tsx` gets `fixed inset-y-0 right-0 z-30 w-[360px] transition-transform duration-300 ease-in-out md:static md:z-auto md:transition-none`, plus `translate-x-0`/`translate-x-full` driven by `mobileSidebarOpen`. `Sidebar.tsx` itself is unchanged. Alternative considered: a separate `MobileSidebar` wrapper component duplicating the drawer chrome — rejected, since it would duplicate the section list and double the maintenance surface for one layout-only difference.

**New `mobileSidebarOpen` boolean in `useUIStore`**, alongside `isLocked`/`openSections`, with `openMobileSidebar` / `closeMobileSidebar` / `toggleMobileSidebar` actions. Not persisted (ephemeral, like the rest of `uiStore`). A plain boolean is sufficient — no need for a tri-state or animation-phase tracking since Tailwind's `transition-transform` handles the slide purely in CSS.

**Backdrop as a sibling `<div>`, mobile-only, conditionally rendered.** `fixed inset-0 z-20 bg-black/40 md:hidden`, rendered only when `mobileSidebarOpen` is true, `onClick={closeMobileSidebar}`. Sits below the drawer (`z-30`) and above the map content, consistent with the existing `z-10` (map controls) → `z-50` (modals) stacking — `z-20`/`z-30` slots cleanly between them.

**Button group instead of two independently-positioned buttons.** `LockButton` currently self-positions with `absolute right-3 top-3 z-10`. That positioning moves up to a new wrapper `<div className="absolute right-3 top-3 z-40 flex items-center gap-2">` in `page.tsx` (rendered once, over the map area), containing `LockButton` (now unpositioned, just the pill button) and a new `MobileMenuButton` (`md:hidden`, plain hamburger icon button, `onClick={toggleMobileSidebar}`). This keeps both buttons trivially right-aligned and stacked in document order without manual offset math. Alternative considered: give `MobileMenuButton` its own `absolute` position to the left of `LockButton` — rejected as brittle (requires guessing `LockButton`'s rendered width, which itself changes between "Locked"/"Editing" label text).

The wrapper's z-index is `z-40`, not the map controls' usual `z-10` — it must render above the sidebar drawer (`z-30`) so the ☰/✕ toggle stays visible and clickable even while the drawer is open, rather than being covered by the drawer panel itself. Still below the `z-50` modals, which should cover everything including the toggle.

Within that wrapper, `LockButton` is hidden (`hidden md:block`) specifically while `mobileSidebarOpen` is true below `md`: with the map hidden behind the open drawer, there is nothing for the lock/unlock toggle to act on, and letting it float above the open drawer implied it was still operating on visible map content. Only the ☰/✕ toggle needs to stay reachable while the drawer is open.

**Auto-close wired at the call site, not via a generic "close on any store mutation" listener.** `PointsSection.tsx`'s point-row `onClick` handler (currently `setSelectedPoint(isSelected ? null : point.id)`) additionally calls `closeMobileSidebar()`. No new abstraction (e.g. a "closeOnAction" middleware) is introduced for what is currently a single call site — matches the project's stated preference against premature abstraction.

## Risks / Trade-offs

- **[Risk]** Forgetting `md:` prefixes on any of the new classes could make the drawer permanently overlay-styled even on desktop, silently breaking the "desktop unchanged" goal. → Mitigation: manually verify both breakpoints in-browser (resize + devtools device toolbar) before considering this done; no automated visual regression test exists in this project.
- **[Risk]** `transition-transform` combined with `fixed` positioning can interact oddly with `overflow-hidden` ancestors on some mobile browsers (clipping during animation). → Mitigation: keep the transform on the sidebar's own fixed element (not a transformed ancestor), consistent with standard Tailwind drawer patterns.
- **[Trade-off]** Auto-close is hardcoded to the one PointsSection click handler rather than a declarative "which actions close the drawer" list. Acceptable since only one action needs it today per the confirmed requirement; revisit if a second auto-close case emerges.

## Open Questions

None — breakpoint, overlay-vs-push, button placement, and auto-close scope were all resolved during discovery.
