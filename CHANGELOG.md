# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Opt-in mouse-wheel control (`wheel: true` / `data-wheel="true"`, off by
  default so page scroll is never hijacked): scrolling over the slider
  moves the handle by one `step`, and scrolling at either end passes
  through to the page. New pure helper `nextPositionForWheel` with unit
  tests.
- `Shift` + arrow key moves the handle by `largeStep` (default 10%) in
  the pressed direction, for faster keyboard adjustment; covered by unit
  tests for `nextPositionForKey`.

## [1.0.0] - 2026-12-22

### Added

- Initial release: dependency-free before/after image comparison slider in
  vanilla JavaScript and CSS (`before-after-slider.js` +
  `before-after-slider.css`).
- Accessible handle with ARIA slider role, `aria-valuenow` /
  `aria-valuetext` / `aria-orientation`, visible focus ring, and keyboard
  support (arrow keys, `Home`/`End`, `PageUp`/`PageDown`).
- Mouse and touch dragging via Pointer Events with pointer capture;
  click/tap to jump to a position.
- Horizontal and vertical orientations.
- Before/after labels with custom text, or labels hidden.
- Initial position option; auto-init via `data-*` attributes and a
  programmatic API (`create`, `initAll`, `getInstance`, `setPosition`,
  `getPosition`, `destroy`) with a `ba-slider:change` event and `onChange`
  callback.
- Theming through CSS custom properties.
- Demo page (`index.html`) using CSS-generated placeholder panels — no
  external images — showing horizontal, vertical and custom-label examples.
- DOM-less unit tests for the pure helpers (`test/helpers.test.js`),
  runnable with `npm test`.

