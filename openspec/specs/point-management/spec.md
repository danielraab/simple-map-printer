## Purpose

Handles adding, displaying, reordering, removing, and styling points. Points can be added via map click or address/coordinate search. The sidebar shows an ordered list with drag-and-drop reordering. Each point supports per-point style overrides for visibility, color, and size.

## Requirements

### Requirement: Add point via address or coordinate search
The system SHALL provide an input field in the sidebar to search for a location by address or coordinate. Results SHALL be fetched from the Nominatim API. Selecting a result SHALL add a new point at that location and pan the map to it.

#### Scenario: Address search returns results
- **WHEN** the user types an address in the search field and submits
- **THEN** the system SHALL query Nominatim and display a list of matching results

#### Scenario: User selects a search result
- **WHEN** the user selects a result from the list
- **THEN** a new point SHALL be added at the result's coordinates and the map SHALL pan to show it

#### Scenario: Coordinate input
- **WHEN** the user enters coordinates in decimal degree format (e.g. "48.2082, 16.3738")
- **THEN** the system SHALL add a point at those coordinates without calling Nominatim

#### Scenario: No results found
- **WHEN** Nominatim returns no results for the query
- **THEN** the system SHALL display a "No results found" message

### Requirement: Display points list in sidebar
The system SHALL display all points of the current map in an ordered list in the sidebar. Each list item SHALL show the point name, a highlight action, and a remove button. The list SHALL reflect the order in which points are connected.

#### Scenario: Points list shows all current points
- **WHEN** the user views the sidebar
- **THEN** all points SHALL be listed in their current order

#### Scenario: Clicking a point highlights it on the map
- **WHEN** the user clicks on a point's name in the list
- **THEN** the map SHALL pan to that point and its marker SHALL be visually highlighted

### Requirement: Reorder points via drag-and-drop
The system SHALL allow reordering of points in the sidebar list via drag-and-drop. The route/line on the map SHALL update to reflect the new order immediately.

#### Scenario: Drag to reorder
- **WHEN** the user drags a point list item to a new position
- **THEN** the point order SHALL update and the map route/line SHALL redraw in the new order

### Requirement: Remove a point
The system SHALL allow removing a point from the map and list via a remove button on each list item.

#### Scenario: Remove point
- **WHEN** the user clicks the remove button on a point list item
- **THEN** the point SHALL be removed from the list and its marker SHALL be removed from the map

### Requirement: Per-point style overrides
Each point SHALL support optional overrides for visibility, color, and size that take precedence over the global display settings.

#### Scenario: Point with color override
- **WHEN** a point has a color override set
- **THEN** that point's marker SHALL render in the override color, not the global point color

#### Scenario: Point hidden via override
- **WHEN** a point's visibility override is set to hidden
- **THEN** that point's marker SHALL NOT be visible on the map, even if global "show points" is enabled

#### Scenario: Point with no overrides uses global settings
- **WHEN** a point has no per-point overrides set
- **THEN** it SHALL render using the global display settings

### Requirement: Edit point name
The system SHALL allow the user to edit a point's name inline in the sidebar list.

#### Scenario: Edit point name
- **WHEN** the user double-clicks a point name in the list
- **THEN** the name SHALL become editable and the change SHALL be saved on blur or Enter
