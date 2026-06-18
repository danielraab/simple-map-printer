## Purpose

Renders lines between points in either straight or routed mode. In route mode, submits coordinates to OpenRouteService and renders the returned geometry. Falls back to red straight lines with a toast notification on ORS failure. Supports three travel modes.

## Requirements

### Requirement: Draw straight lines between points
When line mode is set to "straight", the system SHALL draw a direct GeoJSON LineString between all points in their current order.

#### Scenario: Straight lines connect all points
- **WHEN** line mode is "straight" and there are two or more points
- **THEN** a line SHALL be drawn connecting all points in order using their exact coordinates

#### Scenario: No line with fewer than two points
- **WHEN** there is only one point or no points
- **THEN** no line SHALL be drawn

### Requirement: Draw routed path via OpenRouteService
When line mode is set to "route", the system SHALL submit all point coordinates to the OpenRouteService Directions API and render the returned route geometry on the map.

#### Scenario: Successful route renders on map
- **WHEN** line mode is "route", there are two or more points, and ORS returns a valid route
- **THEN** the returned GeoJSON route geometry SHALL be rendered on the map in the configured line color and size

#### Scenario: Route updates after points change
- **WHEN** a point is added, removed, moved, or reordered while in route mode
- **THEN** the system SHALL request a new route from ORS after a 1-second debounce

### Requirement: Red straight-line fallback on routing failure
When ORS returns an error or is unreachable, the system SHALL fall back to straight lines drawn in red and SHALL notify the user.

#### Scenario: ORS failure triggers fallback
- **WHEN** the ORS API call fails for any reason (network error, rate limit, no route found)
- **THEN** straight red lines SHALL be drawn between all points in order

#### Scenario: User notified of fallback
- **WHEN** the fallback is triggered
- **THEN** a toast notification SHALL appear stating "Route unavailable — showing direct lines"

### Requirement: Travel mode selection
The system SHALL support three ORS travel modes: driving-car, foot-walking, and cycling-regular. The selected mode SHALL be stored as part of the map's display settings.

#### Scenario: Travel mode selector in sidebar
- **WHEN** the user views the display settings section
- **THEN** a travel mode selector (car / walk / cycle) SHALL be visible when line mode is "route"

#### Scenario: Changing travel mode re-routes
- **WHEN** the user selects a different travel mode
- **THEN** the system SHALL request a new route using the updated mode

### Requirement: Hide lines
When "show lines" is disabled in display settings, the system SHALL render no lines between points regardless of line mode.

#### Scenario: Lines hidden when disabled
- **WHEN** "show lines" is set to false
- **THEN** no line or route geometry SHALL be visible on the map
