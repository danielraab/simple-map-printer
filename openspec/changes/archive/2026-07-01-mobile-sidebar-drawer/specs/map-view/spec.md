## MODIFIED Requirements

### Requirement: Map renders with OpenFreeMap vector tiles
The system SHALL render a full-screen interactive map using MapLibre GL JS with OpenFreeMap "bright" style tiles. At or above the `md` breakpoint, the map SHALL fill the left portion of the single-page layout, with the sidebar occupying the right as a fixed column. Below the `md` breakpoint, the map SHALL fill the full viewport width, with the sidebar hidden by default and available as an overlay drawer (see the `responsive-sidebar` capability).

#### Scenario: Map loads on app start
- **WHEN** the user opens the application
- **THEN** the map SHALL render with OpenFreeMap tiles at a default center and zoom level

#### Scenario: Map is responsive to viewport
- **WHEN** the browser window is resized
- **THEN** the map SHALL fill the available space excluding the sidebar at or above the `md` breakpoint, or the full viewport width below it

### Requirement: Lock/unlock interaction mode
The system SHALL provide a lock toggle button in the top-right corner of the map, grouped with the mobile menu button when the latter is visible. When locked (default), map clicks do not add points and markers are not draggable. When unlocked, clicking the map adds a point and markers can be repositioned by drag.

#### Scenario: Map starts in locked mode
- **WHEN** the application first loads
- **THEN** the lock button SHALL display a locked icon and map clicks SHALL NOT add points

#### Scenario: User unlocks the map
- **WHEN** the user clicks the lock button while locked
- **THEN** the button SHALL display an unlocked icon and subsequent map clicks SHALL add points

#### Scenario: User locks the map
- **WHEN** the user clicks the lock button while unlocked
- **THEN** the button SHALL display a locked icon and map clicks SHALL no longer add points

#### Scenario: Locked map allows normal pan and zoom
- **WHEN** the map is locked
- **THEN** the user SHALL still be able to pan and zoom the map normally
