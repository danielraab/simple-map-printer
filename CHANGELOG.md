# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [1.0.0] - 2026-07-01

### Added

- App version (with link to the GitHub repository) shown at the bottom of the sidebar.

### Changed

- **Route fallback on ORS failure**: when OpenRouteService can't find a route using all points, the app now asks whether to retry by routing each consecutive pair of points separately, instead of silently falling back to straight lines. Declining switches the line mode to "Straight"; accepting keeps any successfully routed segments and only straightens the pairs that still fail.
- **BREAKING**: routes and their straight-line fallbacks no longer render in a distinct red "error" color — all lines (routed, straight, or a mix of both) use the configured line color.
