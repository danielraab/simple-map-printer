## Purpose

Controls for visually configuring map elements: point and line visibility toggles, line mode, line size, point size, and point color. All settings are persisted as part of the map document.

## Requirements

### Requirement: Show/hide points globally
The system SHALL provide a toggle to show or hide all point markers on the map. Individual points MAY override this setting.

#### Scenario: Hide all points
- **WHEN** the user disables "show points"
- **THEN** all markers SHALL be hidden unless a point has a per-point visibility override set to visible

#### Scenario: Show all points
- **WHEN** the user enables "show points"
- **THEN** all markers SHALL be visible unless a point has a per-point visibility override set to hidden

### Requirement: Show/hide lines
The system SHALL provide a toggle to show or hide the line/route drawn between points.

#### Scenario: Lines are hidden
- **WHEN** "show lines" is disabled
- **THEN** no line geometry SHALL be rendered on the map

### Requirement: Line mode selection
The system SHALL provide a two-option selector for line mode: "straight" (direct lines) or "route" (ORS road routing).

#### Scenario: Switch to straight mode
- **WHEN** the user selects "straight" line mode
- **THEN** lines SHALL be redrawn as direct GeoJSON LineStrings and no ORS call SHALL be made

#### Scenario: Switch to route mode
- **WHEN** the user selects "route" line mode
- **THEN** the system SHALL request a route from ORS and render the result

### Requirement: Line size control
The system SHALL provide a slider or numeric input to control the width of the line drawn between points. The range SHALL be 1–20 pixels.

#### Scenario: Line size updates map rendering
- **WHEN** the user changes the line size
- **THEN** the line on the map SHALL immediately update to the new width

### Requirement: Point size control
The system SHALL provide a slider or numeric input to control the size of point markers. The range SHALL be 4–40 pixels.

#### Scenario: Point size updates markers
- **WHEN** the user changes the point size
- **THEN** all markers without a per-point size override SHALL update to the new size

### Requirement: Point color control
The system SHALL provide a color picker to set the default color for all point markers.

#### Scenario: Point color updates markers
- **WHEN** the user changes the point color
- **THEN** all markers without a per-point color override SHALL update to the new color

### Requirement: Settings are persisted in the map document
All display settings SHALL be stored as part of the current map document and persisted to IndexedDB.

#### Scenario: Settings survive page reload
- **WHEN** the user reloads the page
- **THEN** all display settings SHALL be restored to their last saved values
