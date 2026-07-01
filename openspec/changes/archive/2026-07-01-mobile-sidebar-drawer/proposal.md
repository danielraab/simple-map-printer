## Why

The sidebar is a fixed 360px column that is always rendered alongside the map, and the app has no responsive breakpoints anywhere. On mobile-width viewports this leaves little to no room for the map, making the app unusable on phones/small tablets.

## What Changes

- Add a hamburger menu button (☰), visible only below the `md` breakpoint, placed to the right of the existing lock button (🔓), both right-aligned in the map's top-right corner.
- On mobile, the sidebar becomes an off-canvas overlay drawer: hidden by default, slides in from the right over the map (with a dimmed backdrop) when the ☰ button is tapped.
- Tapping the backdrop or the ☰ button again closes the drawer.
- Selecting a point in the Points list (which triggers a map `flyTo`) auto-closes the drawer so the user can see the map respond. Other sidebar interactions (toggling display settings, opening the Maps modal, exporting, etc.) do not auto-close it.
- On desktop (`md` and above), behavior is unchanged: the sidebar remains a fixed, always-visible 360px column and the ☰ button is not rendered.
- New ephemeral UI state (`mobileSidebarOpen` or equivalent) added to `useUIStore`, not persisted.

## Capabilities

### New Capabilities
- `responsive-sidebar`: Mobile-only hamburger toggle and off-canvas overlay behavior for the sidebar, including auto-close on point selection.

### Modified Capabilities
- `map-view`: The layout description ("map fills the left portion, sidebar occupies the right") and the lock button's top-right positioning need to account for the mobile overlay drawer and the new adjacent menu button.

## Impact

- `frontend/app/page.tsx` — sidebar container gets responsive positioning classes (`fixed` overlay + backdrop on mobile, `static` on desktop) and toggle state wiring.
- `frontend/components/LockButton.tsx` — repositioned into a shared top-right button group.
- New `frontend/components/MobileMenuButton.tsx` (or similar) rendering the ☰ toggle, mobile-only.
- `frontend/lib/store/uiStore.ts` — new `mobileSidebarOpen` state + toggle/close actions.
- `frontend/components/sidebar/PointsSection.tsx` — point-row click also closes the mobile drawer.
- No backend, persistence, or export-logic changes (export renders offscreen and is unaffected by sidebar visibility).
