# before-after-slider

A dependency-free, accessible **before/after image comparison slider** in
vanilla JavaScript and CSS — one JS file, one CSS file, no build step.

Use it to compare two versions of an image: a raw photo against the retouched
final, a client's phone snapshot against the finished campaign shot, a design
before and after a redesign, and so on. Drag with mouse or touch, or drive it
entirely from the keyboard.

**Demo:** open [`index.html`](index.html) in a browser. The demo uses
CSS-generated placeholder panels, so it works offline with no external images.

![Before/after slider demo](docs/demo-before-after.png)

*Demo: drag the handle to compare the dull original (left) with the retouched final (right). Open `index.html` to try it live.*

## Features

- **Accessible** — the handle is a real ARIA `slider` control
  (`role="slider"`, `aria-valuenow`, `aria-valuetext`, `aria-orientation`),
  focusable, with a visible focus ring. Arrow keys move it, `Home`/`End` jump
  to the ends, `PageUp`/`PageDown` move in larger steps.
- **Mouse + touch drag** via Pointer Events, with pointer capture so fast
  drags don't lose the handle. Clicking/tapping anywhere on the slider moves
  the handle there.
- **Horizontal and vertical** orientations.
- **Before/after labels** with custom text, or no labels at all.
- **Initial position** option (percent of the "before" image visible).
- **Auto-init** from `data-*` attributes, plus a small **programmatic API**
  (`create`, `setPosition`, `getPosition`, `destroy`, change events).
- **Themeable** with CSS custom properties — no need to fork the stylesheet.
- **No dependencies**, no build step, works from a plain `<script>` tag
  (CDN-style: just host the two files anywhere and link them).

## Quick start

Copy `before-after-slider.css` and `before-after-slider.js` into your project
(or host them on any CDN/static host) and include them:

```html
<link rel="stylesheet" href="before-after-slider.css">

<div data-ba-slider data-position="50"
     data-before-label="Before" data-after-label="After">
  <div data-ba-before>
    <img src="before.jpg" alt="Product photo before retouching">
  </div>
  <div data-ba-after>
    <img src="after.jpg" alt="Product photo after retouching">
  </div>
</div>

<script src="before-after-slider.js"></script>
```

That's it — every element with `data-ba-slider` is initialized automatically
on `DOMContentLoaded`.

Notes:

- The **position** is the percentage of the *before* layer visible: `0` shows
  only "after", `100` shows only "before". In horizontal orientation "before"
  is revealed from the left; in vertical, from the top.
- Layers can be `<div>` wrappers (as above), bare `<img>` elements with
  `data-ba-before` / `data-ba-after`, or any other element. Images are sized
  with `object-fit: cover`. Use two images with the same aspect ratio for the
  cleanest comparison.
- The slider defaults to `width: 100%` and `aspect-ratio: 16 / 10`; override
  either in your own CSS.

## Options

Set options with data attributes (auto-init) or pass them to the
programmatic API. Programmatic options win over data attributes.

| Option | Data attribute | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `position` | `data-position` | number | `50` | Initial position, percent of "before" visible (0–100). |
| `orientation` | `data-orientation` | string | `"horizontal"` | `"horizontal"` or `"vertical"`. |
| `beforeLabel` | `data-before-label` | string | `"Before"` | Text of the before label. Empty string hides that label. |
| `afterLabel` | `data-after-label` | string | `"After"` | Text of the after label. Empty string hides that label. |
| `showLabels` | `data-show-labels` | boolean | `true` | Set to `false` to hide both labels. |
| `ariaLabel` | `data-aria-label` | string | `"Before and after comparison slider"` | Accessible name of the slider control. Make it specific, e.g. `"Phone photo compared with final campaign image"`. |
| `step` | `data-step` | number | `1` | Arrow-key step, in percent. |
| `largeStep` | `data-large-step` | number | `10` | `PageUp`/`PageDown` step, in percent. |
| `wheel` | `data-wheel` | boolean | `false` | Opt-in mouse-wheel control: scrolling over the slider moves the handle by `step`. Off by default so page scroll is never hijacked; even when on, scrolling at either end (0%/100%) passes through to the page. |
| `onChange` | — | function | `null` | Programmatic only: `function (position, instance)`, called when the position changes. |

## Programmatic API

```js
// Create one slider manually (element needs before/after layers):
const slider = BeforeAfterSlider.create(document.querySelector('#compare'), {
  position: 65,
  orientation: 'horizontal',
  beforeLabel: 'Phone photo',
  afterLabel: 'Final campaign',
  onChange: (position) => console.log(position)
});

slider.setPosition(25);        // move the handle (percent)
slider.getPosition();          // → current percent
slider.destroy();              // remove listeners, handle and labels

// Initialize all [data-ba-slider] elements under a root (default: document).
// Safe to call repeatedly; existing instances are reused.
BeforeAfterSlider.initAll();

// Get the instance attached to an element (or null):
const existing = BeforeAfterSlider.getInstance(document.querySelector('#compare'));
```

Every position change also fires a bubbling `ba-slider:change` event on the
slider element:

```js
document.querySelector('#compare').addEventListener('ba-slider:change', (event) => {
  console.log(event.detail.position, event.detail.orientation);
});
```

## Keyboard

Focus the handle (Tab), then:

| Key | Horizontal | Vertical |
| --- | --- | --- |
| `ArrowRight` / `ArrowDown` | Right increases, Down decreases | Both increase (handle moves down/right) |
| `ArrowLeft` / `ArrowUp` | Left decreases, Up increases | Both decrease (handle moves up/left) |
| `PageUp` / `PageDown` | ± `largeStep` (default 10%) | ± `largeStep` (default 10%) |
| `Shift` + arrow key | Same direction as the arrow, ± `largeStep` | Same direction as the arrow, ± `largeStep` |
| `Home` / `End` | 0% / 100% | 0% / 100% |

Arrow keys move the handle in the direction pressed; hold `Shift` with an
arrow key for a larger jump (`largeStep`, default 10%).

## Styling

Override the CSS custom properties on `.ba-slider` (or a specific instance):

```css
.ba-slider {
  --ba-accent: #b8860b;       /* divider line colour */
  --ba-line-width: 2px;       /* divider line thickness */
  --ba-handle-size: 44px;     /* round grip diameter */
  --ba-handle-bg: #ffffff;    /* grip background */
  --ba-handle-color: #1a1a1a; /* grip chevron colour */
  --ba-label-bg: rgba(0, 0, 0, 0.55);
  --ba-label-color: #ffffff;
  --ba-focus-ring: #4d90fe;   /* keyboard focus ring */
}
```

## Browser support

Modern evergreen browsers. The component relies on Pointer Events,
`clip-path: inset()`, CSS custom properties and `aspect-ratio`. There is no
transpilation or polyfill bundled.

## Development

No dependencies and no build step. With Node.js installed:

```sh
npm run check   # node --check on the source and tests (syntax only)
npm test        # DOM-less unit tests for the pure helpers (node --test)
```

The pure helpers (`clamp`, `normalizePosition`, `percentFromPoint`,
`nextPositionForKey`, `nextPositionForWheel`, `formatValueText`) are
exported for testability:
`require('before-after-slider')` in Node returns the `BeforeAfterSlider`
function with the helpers attached, and loading the file in a browser exposes
`window.BeforeAfterSlider` without breaking anything.

## About the author / Created by

Created by **Shakir Manzoor** — AI product photography & video, Karachi.
Shakir is a photographer/filmmaker; see his work at
[shakirmanzoor.com](https://shakirmanzoor.com). This component grew out of the
before/after comparisons used to show a client's original photo next to the
finished campaign image.

GitHub: [bekind2all-byte](https://github.com/bekind2all-byte)

## License

[MIT](LICENSE) © 2026 Shakir Manzoor.
