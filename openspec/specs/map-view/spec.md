## Purpose

The primary map display powered by MapLibre GL JS with OpenFreeMap tiles. Handles the lock/unlock interaction mode, the export crop-frame overlay, adding points via map click, and repositioning markers by drag.

## Requirements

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

### Requirement: Export crop-frame overlay
The system SHALL display a semi-transparent overlay on the map when an export ratio is selected. The overlay SHALL dim the area outside the export frame and show a bright border indicating exactly what will be exported.

#### Scenario: Overlay appears when ratio is selected
- **WHEN** the user selects an export ratio in the sidebar
- **THEN** a crop-frame overlay SHALL appear on the map centered on the current view

#### Scenario: Map navigates under the fixed frame
- **WHEN** the user pans or zooms the map with the overlay visible
- **THEN** the frame border SHALL remain fixed in position and the map SHALL move underneath it

#### Scenario: Overlay updates when ratio changes
- **WHEN** the user selects a different export ratio
- **THEN** the overlay SHALL update to reflect the new aspect ratio

### Requirement: Add point via map click
The system SHALL add a new point at the clicked map coordinate when the map is in unlocked mode.

#### Scenario: Click adds point in unlocked mode
- **WHEN** the map is unlocked and the user clicks a location on the map
- **THEN** a new point SHALL be created at that coordinate and appear in the points list

#### Scenario: Click does not add point in locked mode
- **WHEN** the map is locked and the user clicks a location on the map
- **THEN** no point SHALL be added

### Requirement: Marker drag to reposition
The system SHALL allow point markers to be repositioned by dragging when the map is unlocked.

#### Scenario: Drag repositions a marker
- **WHEN** the map is unlocked and the user drags a point marker to a new location
- **THEN** the point's coordinates SHALL update to the new location

#### Scenario: Drag is disabled when locked
- **WHEN** the map is locked
- **THEN** point markers SHALL NOT be draggable
