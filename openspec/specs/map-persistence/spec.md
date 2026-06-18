## Purpose

Manages the lifecycle of the single active map document: auto-saving to IndexedDB, creating a new map, and importing/exporting the map as JSON. Defines the canonical map document schema.

## Requirements

### Requirement: Auto-save current map to IndexedDB
The system SHALL automatically save the current map document to IndexedDB after every change. The map is stored under a fixed key and represents the single active map.

#### Scenario: Changes are persisted automatically
- **WHEN** the user adds, removes, or modifies a point or changes any setting
- **THEN** the updated map document SHALL be written to IndexedDB within 500ms

#### Scenario: Map is restored on reload
- **WHEN** the user reloads the application
- **THEN** the last saved map document SHALL be loaded from IndexedDB and rendered

### Requirement: Create a new map
The system SHALL provide a "New" action that resets the current map document to an empty state.

#### Scenario: New map clears state
- **WHEN** the user triggers "New" and confirms the action
- **THEN** all points and settings SHALL be reset to defaults and the map SHALL return to the default center/zoom

#### Scenario: Confirmation required
- **WHEN** the user triggers "New" and there are existing points
- **THEN** a confirmation dialog SHALL appear before clearing the map

### Requirement: Export map as JSON
The system SHALL allow the user to export the current map document as a JSON file download.

#### Scenario: JSON export downloads file
- **WHEN** the user triggers "Export JSON"
- **THEN** a JSON file containing all points and settings SHALL be downloaded by the browser

### Requirement: Import map from JSON
The system SHALL allow the user to import a map document from a previously exported JSON file.

#### Scenario: Valid JSON import restores map
- **WHEN** the user selects a valid map JSON file
- **THEN** the map SHALL be replaced with the imported data and the view SHALL update

#### Scenario: Invalid JSON shows error
- **WHEN** the user selects a file that is not a valid map JSON
- **THEN** an error message SHALL be displayed and the current map SHALL remain unchanged

### Requirement: Map document schema
The map document stored in IndexedDB and exported as JSON SHALL conform to the following structure:

- `id`: string (UUID)
- `name`: string
- `createdAt`: ISO 8601 timestamp
- `updatedAt`: ISO 8601 timestamp
- `center`: [longitude, latitude]
- `zoom`: number
- `points`: array of Point objects
- `settings`: DisplaySettings object
- `exportSettings`: ExportSettings object

Each Point SHALL include: `id`, `name`, `coordinates` ([lng, lat]), `order`, and optional `visible`, `color`, `size`, `note`.

#### Scenario: Exported JSON matches schema
- **WHEN** the user exports the map as JSON
- **THEN** the file SHALL conform to the documented schema
