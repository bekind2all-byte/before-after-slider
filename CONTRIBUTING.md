# Contributing

Thanks for your interest in improving before-after-slider.

## Ground rules

- **No dependencies, no build step.** The component is one vanilla JS file
  (`before-after-slider.js`) and one CSS file (`before-after-slider.css`).
  Please keep it that way — pull requests that add a framework, bundler or
  runtime dependency will not be merged.
- **Accessibility is a feature, not an afterthought.** Any change must keep
  the handle keyboard-operable (arrows, `Home`/`End`, `PageUp`/`PageDown`),
  keep the ARIA slider attributes (`role`, `aria-valuenow`, `aria-valuetext`,
  `aria-orientation`) accurate, and keep the focus ring visible.
- **Both orientations** (horizontal and vertical) and both input modes
  (pointer drag and keyboard) must keep working.
- Match the existing code style: plain ES5/ES6 JavaScript that runs directly
  in the browser, comments where behaviour is not obvious.

## Making a change

1. Fork the repository and create a branch for your change.
2. Make the change. If you touch the pure helpers (`clamp`,
   `normalizePosition`, `percentFromPoint`, `nextPositionForKey`,
   `formatValueText`), add or update tests in `test/helpers.test.js`.
3. Verify before opening a pull request (requires Node.js 18+):

   ```sh
   npm run check   # syntax check
   npm test        # unit tests for the pure helpers
   ```

4. Open `index.html` in a browser and manually check the horizontal,
   vertical and custom-label examples with mouse, touch (or device
   emulation) and keyboard only.
5. Update `README.md` if you change options or behaviour, and add an entry
   under **Unreleased** in `CHANGELOG.md`.

## Reporting bugs

Please include: browser and version, orientation, how you initialized the
slider (data attributes or programmatic API, with the snippet), what you
expected, and what happened instead. A minimal reproduction (for example a
modified `index.html`) helps a lot.
