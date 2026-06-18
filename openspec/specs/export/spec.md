## Purpose

Allows the user to export the visible map area as a PNG or JPG image at a selected aspect ratio and resolution. The export is rendered offscreen at the target size, cropped to the frame overlay, and downloaded by the browser.

## Requirements

### Requirement: Select export ratio
The system SHALL provide a dropdown to select from 9 predefined aspect ratios. Selecting a ratio SHALL update the crop-frame overlay on the map.

The available ratios SHALL be:
- Square 1:1
- Photo 4:3
- Photo 3:2 (landscape)
- Wide 16:9
- Panoramic 2:1
- A4/A5 √2:1 (≈1.414)
- US Letter 11:8.5 (≈1.294)
- Portrait 3:4
- Portrait 2:3

#### Scenario: Ratio selection updates overlay
- **WHEN** the user selects a ratio
- **THEN** the crop-frame overlay on the map SHALL update to reflect the selected aspect ratio

### Requirement: Select export resolution
The system SHALL provide a dropdown to select the export width in pixels from a fixed list of 20 options. The height SHALL be derived from the selected ratio.

The width options SHALL be:
100, 200, 300, 400, 500, 600, 700, 800, 1000, 1200, 1500, 1800, 2000, 2500, 3000, 3500, 4000, 4500, 4750, 5000

The system SHALL display the derived height and an estimated DPI hint below the selector.

#### Scenario: Resolution selector shows dimensions and DPI
- **WHEN** the user selects a width and ratio
- **THEN** the UI SHALL display the computed height (e.g. "→ 2000px H") and an estimated DPI value

### Requirement: Export as PNG
The system SHALL export the map at the selected resolution and ratio as a PNG file.

#### Scenario: PNG export downloads file
- **WHEN** the user selects "PNG" from the export dropdown
- **THEN** the system SHALL render the map at the target resolution using an offscreen MapLibre instance and download a PNG file

#### Scenario: Export captures only the framed area
- **WHEN** exporting
- **THEN** the output image SHALL correspond exactly to the crop-frame overlay visible on the map, not the entire map canvas

### Requirement: Export as JPG
The system SHALL export the map as a JPG file with quality 0.92.

#### Scenario: JPG export downloads file
- **WHEN** the user selects "JPG" from the export dropdown
- **THEN** the system SHALL render the map at the target resolution and download a JPG file

### Requirement: Attribution footer on export
The system SHALL render a small attribution text on the exported image crediting OpenFreeMap and OpenStreetMap contributors.

#### Scenario: Attribution appears on exported image
- **WHEN** any export (PNG or JPG) is completed
- **THEN** the image SHALL include a small semi-transparent attribution footer at the bottom

### Requirement: Export loading state
The system SHALL show a loading indicator during export and disable the export controls until the operation completes.

#### Scenario: Export shows loading state
- **WHEN** an export is in progress
- **THEN** a spinner or progress indicator SHALL be visible and the export button SHALL be disabled

#### Scenario: Export completes and resets
- **WHEN** the export download is triggered
- **THEN** the loading state SHALL clear and the export controls SHALL be re-enabled
