## Purpose

Governs how the sidebar and its associated map controls behave across viewport sizes: a fixed column on desktop, and an off-canvas overlay drawer on mobile (below the `md` breakpoint).

## Requirements

### Requirement: Mobile menu button visibility
The system SHALL render a menu toggle button (☰) in the map's top-right corner, positioned to the right of the lock button, only when the viewport is narrower than the `md` breakpoint. On viewports at or above the `md` breakpoint, the button SHALL NOT be rendered.

#### Scenario: Menu button shown on narrow viewport
- **WHEN** the viewport width is below the `md` breakpoint
- **THEN** the ☰ menu button SHALL be visible in the top-right corner, to the right of the lock button

#### Scenario: Menu button hidden on wide viewport
- **WHEN** the viewport width is at or above the `md` breakpoint
- **THEN** the ☰ menu button SHALL NOT be rendered

### Requirement: Lock button hidden while drawer is open on mobile
Below the `md` breakpoint, while the sidebar drawer is open, the lock/unlock toggle button SHALL NOT be shown, since it acts on a map that is covered by the drawer. Only the ☰/✕ menu toggle SHALL remain visible in the top-right corner while the drawer is open. At or above the `md` breakpoint, the lock button SHALL always be visible regardless of any drawer state.

#### Scenario: Lock button hidden when drawer opens on mobile
- **WHEN** the viewport width is below the `md` breakpoint and the user opens the sidebar drawer
- **THEN** the lock button SHALL no longer be visible, and the ☰/✕ menu toggle SHALL remain visible and clickable

#### Scenario: Lock button reappears when drawer closes on mobile
- **WHEN** the viewport width is below the `md` breakpoint and the user closes the sidebar drawer
- **THEN** the lock button SHALL become visible again in the top-right corner

#### Scenario: Lock button always visible on desktop
- **WHEN** the viewport width is at or above the `md` breakpoint
- **THEN** the lock button SHALL be visible regardless of the sidebar drawer's open/closed state

### Requirement: Sidebar overlay drawer on mobile
Below the `md` breakpoint, the sidebar SHALL be hidden by default and SHALL render as an off-canvas drawer that overlays the map from the right edge when opened, rather than occupying permanent screen space.

#### Scenario: Sidebar hidden by default on mobile
- **WHEN** the viewport width is below the `md` breakpoint and the drawer has not been opened
- **THEN** the sidebar SHALL NOT be visible and the map SHALL occupy the full viewport width

#### Scenario: Opening the drawer
- **WHEN** the user taps the ☰ menu button while the drawer is closed
- **THEN** the sidebar SHALL slide in from the right edge and overlay the map, with a dimmed backdrop covering the remaining viewport

#### Scenario: Closing the drawer via the menu button
- **WHEN** the user taps the ☰ menu button while the drawer is open
- **THEN** the sidebar SHALL slide out and the backdrop SHALL be removed

#### Scenario: Closing the drawer via the backdrop
- **WHEN** the drawer is open and the user taps the dimmed backdrop
- **THEN** the sidebar SHALL slide out and the backdrop SHALL be removed

### Requirement: Sidebar remains fixed on desktop
At or above the `md` breakpoint, the sidebar SHALL behave exactly as it does today: a fixed, always-visible column that does not overlay the map and has no open/closed state.

#### Scenario: Sidebar always visible on desktop
- **WHEN** the viewport width is at or above the `md` breakpoint
- **THEN** the sidebar SHALL be rendered as a fixed column and SHALL NOT be toggleable or hidden

### Requirement: Auto-close drawer on point selection
Selecting a point in the Points list SHALL close the mobile sidebar drawer if it is open, so the resulting map `flyTo` is visible to the user. Other sidebar interactions SHALL NOT auto-close the drawer.

#### Scenario: Selecting a point closes the drawer
- **WHEN** the mobile drawer is open and the user taps a point row in the Points list
- **THEN** the drawer SHALL close and the map SHALL fly to the selected point's location

#### Scenario: Other sidebar interactions do not close the drawer
- **WHEN** the mobile drawer is open and the user interacts with a control other than a point row (e.g. a display setting toggle, the Maps modal, or an export action)
- **THEN** the drawer SHALL remain open
