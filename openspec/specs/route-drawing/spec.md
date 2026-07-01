## Purpose

Renders lines between points in either straight or routed mode. In route mode, submits coordinates to OpenRouteService and renders the returned geometry. On a "no route found" failure, prompts the user to retry with segmented per-pair routing before falling back to straight lines; on other failures, falls back automatically to straight lines (no longer rendered in a distinct red error color) with a toast notification. Supports three travel modes.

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

### Requirement: Prompt before full straight-line fallback on a "no route" failure
When the OpenRouteService request for the full point set fails specifically because no route could be found between the points, the system SHALL ask the user, via a confirmation modal, whether to retry by routing each consecutive pair of points separately, before falling back to straight lines.

#### Scenario: Modal shown on no-route failure
- **WHEN** routing the full set of points fails with a "no route found" response from ORS
- **THEN** a confirmation modal SHALL appear asking whether to try routing between points separately, warning that this may issue several additional ORS requests and that any pair still unroutable will be shown as a straight line

#### Scenario: User declines segmented retry
- **WHEN** the user declines the modal
- **THEN** `lineMode` SHALL be set to "straight" and the map SHALL render straight lines between all points using the configured line color

#### Scenario: User accepts segmented retry
- **WHEN** the user accepts the modal
- **THEN** the system SHALL attempt segmented per-pair routing as described in "Segmented per-pair routing retry"

#### Scenario: Non-routing failures skip the modal
- **WHEN** the ORS request fails for a reason other than "no route found" (e.g. network error, rate limit, authentication)
- **THEN** the system SHALL fall back to straight lines for all points without showing the confirmation modal, as described in "Automatic straight-line fallback on non-routing failures"

### Requirement: Segmented per-pair routing retry
When the user accepts the segmented-retry prompt, the system SHALL request a route for each consecutive pair of points sequentially, one request at a time, rather than in parallel.

#### Scenario: All pairs route successfully
- **WHEN** every consecutive point pair receives a valid ORS route
- **THEN** the individual pair geometries SHALL be concatenated into a single route line and rendered in the configured line color

#### Scenario: Some pairs fail to route
- **WHEN** one or more consecutive point pairs fail to receive a valid ORS route
- **THEN** a straight line SHALL be substituted for each failing pair, real ORS geometry SHALL be kept for succeeding pairs, and the concatenated result SHALL be rendered in the configured line color

#### Scenario: Requests are sequential
- **WHEN** segmented retry is in progress
- **THEN** pair requests SHALL be issued one at a time, not concurrently

#### Scenario: Re-prompt on subsequent full-route failure
- **WHEN** points change again while line mode remains "route" and the full-route request fails again with a "no route found" error
- **THEN** the confirmation modal SHALL be shown again

### Requirement: Automatic straight-line fallback on non-routing failures
When the OpenRouteService request fails for a reason other than "no route found" (network error, rate limit, authentication, or any other non-routing failure), the system SHALL automatically fall back to straight lines between all points, rendered in the configured line color, and SHALL notify the user via a toast.

#### Scenario: Non-routing failure triggers automatic fallback
- **WHEN** the ORS API call fails for a reason other than "no route found"
- **THEN** straight lines SHALL be drawn between all points in the configured line color without prompting the user

#### Scenario: User notified of automatic fallback
- **WHEN** the automatic fallback is triggered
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
