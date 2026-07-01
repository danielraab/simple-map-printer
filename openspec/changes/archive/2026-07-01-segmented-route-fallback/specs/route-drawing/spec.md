## REMOVED Requirements

### Requirement: Red straight-line fallback on routing failure
**Reason**: Replaced by a user-confirmed segmented-routing retry flow. Straight-line fallbacks no longer use a distinct "error" red color — all rendered lines (routed, straight, or a mix) use the configured `lineColor`.
**Migration**: See the new "Prompt before full straight-line fallback on a 'no route' failure", "Segmented per-pair routing retry", and "Automatic straight-line fallback on non-routing failures" requirements below.

## ADDED Requirements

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
