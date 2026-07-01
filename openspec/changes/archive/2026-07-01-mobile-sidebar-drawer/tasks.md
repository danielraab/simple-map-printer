## 1. UI store state

- [x] 1.1 Add `mobileSidebarOpen: boolean` (default `false`) to `useUIStore`
- [x] 1.2 Add `openMobileSidebar`, `closeMobileSidebar`, `toggleMobileSidebar` actions to `useUIStore`

## 2. Menu button

- [x] 2.1 Create `frontend/components/MobileMenuButton.tsx`: `md:hidden` hamburger icon button, `onClick` calls `toggleMobileSidebar`, styled to match `LockButton`'s pill/icon-button sizing
- [x] 2.2 In `frontend/components/LockButton.tsx`, remove the `absolute right-3 top-3 z-10` positioning classes (positioning moves to the shared wrapper in task 3.1); keep the pill styling/behavior otherwise unchanged

## 3. Layout wiring in page.tsx

- [x] 3.1 In `frontend/app/page.tsx`, wrap `LockButton` and `MobileMenuButton` in a shared `absolute right-3 top-3 z-40 flex items-center gap-2` container over the map area, `LockButton` first then `MobileMenuButton` (z-40, above the drawer's z-30, so the toggle stays clickable while the drawer is open)
- [x] 3.2 Update the sidebar wrapper `<div>` classes to: `fixed inset-y-0 right-0 z-30 w-[360px] flex-shrink-0 border-l border-gray-200 bg-white transition-transform duration-300 ease-in-out overflow-hidden md:static md:z-auto md:transition-none md:translate-x-0`, plus `translate-x-0` / `translate-x-full` driven by `mobileSidebarOpen`
- [x] 3.3 Add a backdrop `<div>` (`fixed inset-0 z-20 bg-black/40 md:hidden`), rendered only when `mobileSidebarOpen` is true, `onClick` calls `closeMobileSidebar`
- [x] 3.4 Hide `LockButton` (`hidden md:block` wrapper) while `mobileSidebarOpen` is true, so only the ☰/✕ toggle remains visible over the open drawer

## 4. Auto-close on point selection

- [x] 4.1 In `frontend/components/sidebar/PointsSection.tsx`, call `closeMobileSidebar()` alongside the existing `setSelectedPoint(...)` call in the point-row `onClick` handler

## 5. Manual verification

- [x] 5.1 Verify desktop (`md` and above): sidebar fixed and always visible, no ☰ button rendered, `LockButton` position/behavior unchanged from before this change
- [x] 5.2 Verify mobile width (devtools device toolbar or window resize below 768px): sidebar hidden by default, map fills full width, ☰ button visible to the right of the lock button
- [x] 5.3 Verify opening/closing the drawer via the ☰ button and via backdrop tap, including the slide transition
- [x] 5.4 Verify tapping a point in the Points list closes the drawer and the map flies to that point
- [x] 5.5 Verify other sidebar interactions (toggling a display setting, opening the Maps modal, triggering an export) do NOT close the drawer
- [x] 5.6 Verify PNG/JPG export output is unaffected by drawer open/closed state
