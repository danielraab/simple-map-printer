## Purpose

Manages the OpenRouteService API key lifecycle: prompting on first use, storing in localStorage, allowing re-entry, and detecting invalid key errors from the API.

## Requirements

### Requirement: Prompt for ORS API key on first routing use
The system SHALL prompt the user to enter their OpenRouteService API key the first time they trigger a routing action and no key is stored in localStorage.

#### Scenario: Prompt appears on first route request
- **WHEN** the user switches to "route" line mode and no ORS key is in localStorage
- **THEN** a modal dialog SHALL appear explaining that a free ORS key is required and providing a link to openrouteservice.org

#### Scenario: Key is saved after entry
- **WHEN** the user enters a non-empty key and confirms
- **THEN** the key SHALL be stored in localStorage under the key `ors_api_key` and the routing request SHALL proceed

#### Scenario: Empty key submission is rejected
- **WHEN** the user submits the prompt with an empty key
- **THEN** the dialog SHALL remain open and an error message SHALL be displayed

### Requirement: Store ORS key in localStorage
The ORS API key SHALL be stored in localStorage so it persists across sessions without re-prompting.

#### Scenario: Key persists across reloads
- **WHEN** the user has previously entered an ORS key
- **THEN** the application SHALL use it automatically on subsequent loads without prompting

### Requirement: Allow re-entry of ORS key
The system SHALL provide a way for the user to clear or update their stored ORS key.

#### Scenario: Re-enter key via settings
- **WHEN** the user triggers "Update ORS Key" in the sidebar or settings
- **THEN** the key entry prompt SHALL appear and the new key SHALL replace the stored value

### Requirement: Invalid key feedback
The system SHALL detect when the ORS API returns an authentication error and prompt the user to re-enter their key.

#### Scenario: Invalid key triggers re-prompt
- **WHEN** ORS returns a 403 or 401 response
- **THEN** the system SHALL clear the stored key, notify the user that the key is invalid, and show the key entry prompt
