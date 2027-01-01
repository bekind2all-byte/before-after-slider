/*!
 * before-after-slider v1.0.0
 * Dependency-free, accessible before/after image comparison slider.
 * MIT License — Copyright (c) 2026 Shakir Manzoor (https://shakirmanzoor.com)
 */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Pure helpers (exported for testability; safe to use without a DOM)  *
   * ------------------------------------------------------------------ */

  /**
   * Clamp a number between min and max.
   * Non-finite input returns min.
   */
  function clamp(value, min, max) {
    var lo = min === undefined ? 0 : min;
    var hi = max === undefined ? 100 : max;
    var num = Number(value);
    if (!Number.isFinite(num)) return lo;
    return Math.min(hi, Math.max(lo, num));
  }

  /**
   * Normalize a slider position to a finite number in [0, 100].
   * Falls back to `fallback` (default 50) for missing/invalid input.
   */
  function normalizePosition(value, fallback) {
    var fb = fallback === undefined ? 50 : fallback;
    if (value === null || value === undefined || value === '') {
      return clamp(fb, 0, 100);
    }
    var num = Number(value);
    if (!Number.isFinite(num)) return clamp(fb, 0, 100);
    return clamp(num, 0, 100);
  }

  /**
   * Convert a pointer coordinate to a position percentage.
   * `point` and `start` are in the same coordinate space (e.g. clientX
   * and rect.left); `size` is the element width/height in pixels.
   */
  function percentFromPoint(point, start, size) {
    var s = Number(size);
    if (!Number.isFinite(s) || s <= 0) return 50;
    return clamp(((Number(point) - Number(start)) / s) * 100, 0, 100);
  }

  /**
   * Compute the next position for a keyboard key, or null if the key
   * is not handled by the slider.
   *
   * Arrow keys move the handle in the direction pressed:
   * horizontal — Right/Up increase, Left/Down decrease;
   * vertical   — Down/Right increase, Up/Left decrease
   * (position is measured from the top in vertical orientation).
   * Holding Shift with an arrow key moves by `largeStep` instead of
   * `step`, matching the PageUp/PageDown distance.
   */
  function nextPositionForKey(key, current, options) {
    var opts = options || {};
    var largeStep = Number.isFinite(Number(opts.largeStep)) && Number(opts.largeStep) > 0
      ? Number(opts.largeStep) : 10;
    var step = opts.shiftKey ? largeStep
      : (Number.isFinite(Number(opts.step)) && Number(opts.step) > 0
        ? Number(opts.step) : 1);
    var pos = normalizePosition(current);
    var vertical = opts.orientation === 'vertical';

    switch (key) {
      case 'ArrowRight':
        return clamp(pos + step, 0, 100);
      case 'ArrowLeft':
        return clamp(pos - step, 0, 100);
      case 'ArrowUp':
        return clamp(pos + (vertical ? -step : step), 0, 100);
      case 'ArrowDown':
        return clamp(pos + (vertical ? step : -step), 0, 100);
      case 'PageUp':
        return clamp(pos + largeStep, 0, 100);
      case 'PageDown':
        return clamp(pos - largeStep, 0, 100);
      case 'Home':
        return 0;
      case 'End':
        return 100;
      default:
        return null;
    }
  }

  /**
   * Compute the next position for a mouse-wheel event, or null when the
   * wheel delta carries no usable movement. Scrolling down/right moves
   * the handle forward by one step, up/left moves it back. `deltaMode`
   * follows the WheelEvent spec (0 = pixels, 1 = lines, 2 = pages);
   * line/page deltas are scaled up so one notch still moves a step.
   */
  function nextPositionForWheel(deltaY, deltaX, current, options) {
    var opts = options || {};
    var step = Number.isFinite(Number(opts.step)) && Number(opts.step) > 0
      ? Number(opts.step) : 1;
    var scale = opts.deltaMode === 1 ? 16 : (opts.deltaMode === 2 ? 100 : 1);
    var delta = (Number(deltaY) || 0) * scale;
    if (!delta) delta = (Number(deltaX) || 0) * scale;
    if (!Number.isFinite(delta) || delta === 0) return null;
    var pos = normalizePosition(current);
    return clamp(pos + (delta > 0 ? step : -step), 0, 100);
  }

  /** Human-readable value text for assistive technology. */
  function formatValueText(position) {
    return Math.round(normalizePosition(position)) +
      ' percent of the before image visible';
  }

  /* ------------------------------------------------------------------ *
   * Component                                                           *
   * ------------------------------------------------------------------ */

  var DEFAULTS = {
    position: 50,            // initial position, percent of "before" visible
    orientation: 'horizontal', // 'horizontal' | 'vertical'
    beforeLabel: 'Before',
    afterLabel: 'After',
    showLabels: true,
    ariaLabel: 'Before and after comparison slider',
    step: 1,                 // arrow-key step, in percent
    largeStep: 10,           // PageUp/PageDown step, in percent
    wheel: false,            // opt-in mouse-wheel control (off: page scroll wins)
    onChange: null           // function(position, instance) or null
  };

  function readDataOptions(element) {
    var d = element.dataset || {};
    var opts = {};
    if (d.position !== undefined) opts.position = d.position;
    if (d.orientation !== undefined) opts.orientation = d.orientation;
    if (d.beforeLabel !== undefined) opts.beforeLabel = d.beforeLabel;
    if (d.afterLabel !== undefined) opts.afterLabel = d.afterLabel;
    if (d.showLabels !== undefined) opts.showLabels = d.showLabels !== 'false';
    if (d.ariaLabel !== undefined) opts.ariaLabel = d.ariaLabel;
    if (d.step !== undefined) opts.step = Number(d.step);
    if (d.largeStep !== undefined) opts.largeStep = Number(d.largeStep);
    if (d.wheel !== undefined) opts.wheel = d.wheel === 'true';
    return opts;
  }

  /**
   * Create a before/after slider.
   *
   * The element must contain a "before" layer and an "after" layer,
   * marked with [data-ba-before] / [data-ba-after] (or the classes
   * .ba-slider__before / .ba-slider__after). If neither is marked,
   * the first two element children are used in order.
   *
   * @param {HTMLElement} element
   * @param {Object} [options] See DEFAULTS / README options table.
   */
  function BeforeAfterSlider(element, options) {
    if (!element || typeof element.querySelector !== 'function') {
      throw new Error('BeforeAfterSlider: a DOM element is required.');
    }
    if (element._baSlider) return element._baSlider;

    var opts = {};
    var key;
    for (key in DEFAULTS) opts[key] = DEFAULTS[key];
    var dataOpts = readDataOptions(element);
    for (key in dataOpts) opts[key] = dataOpts[key];
    if (options) for (key in options) opts[key] = options[key];

    this.element = element;
    this.options = opts;
    this.orientation = opts.orientation === 'vertical' ? 'vertical' : 'horizontal';
    this.position = normalizePosition(opts.position);
    this._dragging = false;

    var before = element.querySelector('[data-ba-before], .ba-slider__before');
    var after = element.querySelector('[data-ba-after], .ba-slider__after');
    if (!before || !after) {
      var children = [];
      for (var i = 0; i < element.children.length; i++) {
        children.push(element.children[i]);
      }
      if (!before) before = children[0];
      if (!after) after = children[1];
    }
    if (!before || !after || before === after) {
      throw new Error(
        'BeforeAfterSlider: element needs a before layer and an after layer.'
      );
    }
    this.beforeLayer = before;
    this.afterLayer = after;

    element.classList.add('ba-slider', 'ba-slider--' + this.orientation);
    before.classList.add('ba-slider__before');
    after.classList.add('ba-slider__after');

    // Labels (visual only; the slider control itself carries the ARIA).
    this._labelEls = [];
    if (opts.showLabels) {
      if (opts.beforeLabel) {
        this._labelEls.push(this._makeLabel(opts.beforeLabel, 'before'));
      }
      if (opts.afterLabel) {
        this._labelEls.push(this._makeLabel(opts.afterLabel, 'after'));
      }
    }

    // Handle: the focusable ARIA slider control.
    var handle = element.ownerDocument.createElement('div');
    handle.className = 'ba-slider__handle';
    handle.setAttribute('role', 'slider');
    handle.setAttribute('tabindex', '0');
    handle.setAttribute('aria-label', opts.ariaLabel);
    handle.setAttribute('aria-orientation', this.orientation);
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', '100');
    var grip = element.ownerDocument.createElement('span');
    grip.className = 'ba-slider__grip';
    grip.setAttribute('aria-hidden', 'true');
    handle.appendChild(grip);
    element.appendChild(handle);
    this.handle = handle;

    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onWheel = this._handleWheel.bind(this);

    element.addEventListener('pointerdown', this._onPointerDown);
    element.addEventListener('pointermove', this._onPointerMove);
    element.addEventListener('pointerup', this._onPointerUp);
    element.addEventListener('pointercancel', this._onPointerUp);
    handle.addEventListener('keydown', this._onKeyDown);
    if (opts.wheel) {
      // Non-passive so an enabled wheel control can stop page scroll,
      // but only while the handle can still move (see _handleWheel).
      element.addEventListener('wheel', this._onWheel, { passive: false });
    }

    element._baSlider = this;
    this.setPosition(this.position, { emit: false });
  }

  BeforeAfterSlider.prototype._makeLabel = function (text, which) {
    var label = this.element.ownerDocument.createElement('span');
    label.className = 'ba-slider__label ba-slider__label--' + which;
    label.textContent = text;
    label.setAttribute('aria-hidden', 'true');
    this.element.appendChild(label);
    return label;
  };

  BeforeAfterSlider.prototype._positionFromEvent = function (event) {
    var rect = this.element.getBoundingClientRect();
    if (this.orientation === 'vertical') {
      return percentFromPoint(event.clientY, rect.top, rect.height);
    }
    return percentFromPoint(event.clientX, rect.left, rect.width);
  };

  BeforeAfterSlider.prototype._handlePointerDown = function (event) {
    if (event.button !== undefined && event.button > 0) return;
    this._dragging = true;
    if (typeof this.element.setPointerCapture === 'function' &&
        event.pointerId !== undefined) {
      try { this.element.setPointerCapture(event.pointerId); } catch (e) { /* noop */ }
    }
    this.handle.focus({ preventScroll: true });
    this.setPosition(this._positionFromEvent(event));
    event.preventDefault();
  };

  BeforeAfterSlider.prototype._handlePointerMove = function (event) {
    if (!this._dragging) return;
    this.setPosition(this._positionFromEvent(event));
  };

  BeforeAfterSlider.prototype._handlePointerUp = function () {
    this._dragging = false;
  };

  BeforeAfterSlider.prototype._handleKeyDown = function (event) {
    var next = nextPositionForKey(event.key, this.position, {
      orientation: this.orientation,
      step: this.options.step,
      largeStep: this.options.largeStep,
      shiftKey: event.shiftKey
    });
    if (next === null) return;
    event.preventDefault();
    this.setPosition(next);
  };

  BeforeAfterSlider.prototype._handleWheel = function (event) {
    var next = nextPositionForWheel(event.deltaY, event.deltaX, this.position, {
      step: this.options.step,
      deltaMode: event.deltaMode
    });
    // At either end (or with no usable delta) let the page scroll as usual.
    if (next === null || next === this.position) return;
    event.preventDefault();
    this.setPosition(next);
  };

  /**
   * Set the position (percent of the "before" layer visible, 0–100).
   * Pass { emit: false } to suppress the change event/callback.
   */
  BeforeAfterSlider.prototype.setPosition = function (value, opts) {
    var next = normalizePosition(value, this.position);
    var changed = next !== this.position;
    this.position = next;
    this.element.style.setProperty('--ba-position', next + '%');
    this.handle.setAttribute('aria-valuenow', String(Math.round(next)));
    this.handle.setAttribute('aria-valuetext', formatValueText(next));

    var emit = !opts || opts.emit !== false;
    if (changed && emit) {
      if (typeof this.options.onChange === 'function') {
        this.options.onChange(next, this);
      }
      var view = this.element.ownerDocument.defaultView;
      if (view && typeof view.CustomEvent === 'function') {
        this.element.dispatchEvent(new view.CustomEvent('ba-slider:change', {
          bubbles: true,
          detail: { position: next, orientation: this.orientation }
        }));
      }
    }
    return next;
  };

  /** Current position, in percent (0–100). */
  BeforeAfterSlider.prototype.getPosition = function () {
    return this.position;
  };

  /** Remove listeners, handle and labels added by the component. */
  BeforeAfterSlider.prototype.destroy = function () {
    var element = this.element;
    element.removeEventListener('pointerdown', this._onPointerDown);
    element.removeEventListener('pointermove', this._onPointerMove);
    element.removeEventListener('pointerup', this._onPointerUp);
    element.removeEventListener('pointercancel', this._onPointerUp);
    this.handle.removeEventListener('keydown', this._onKeyDown);
    element.removeEventListener('wheel', this._onWheel);
    if (this.handle.parentNode) this.handle.parentNode.removeChild(this.handle);
    this._labelEls.forEach(function (label) {
      if (label.parentNode) label.parentNode.removeChild(label);
    });
    element.classList.remove(
      'ba-slider', 'ba-slider--horizontal', 'ba-slider--vertical'
    );
    this.beforeLayer.classList.remove('ba-slider__before');
    this.afterLayer.classList.remove('ba-slider__after');
    element.style.removeProperty('--ba-position');
    if (element._baSlider === this) delete element._baSlider;
  };

  /* ------------------------------------------------------------------ *
   * Static API                                                          *
   * ------------------------------------------------------------------ */

  /** Programmatic creation: BeforeAfterSlider.create(el, options). */
  BeforeAfterSlider.create = function (element, options) {
    return new BeforeAfterSlider(element, options);
  };

  /** Return the instance attached to an element, or null. */
  BeforeAfterSlider.getInstance = function (element) {
    return (element && element._baSlider) || null;
  };

  /**
   * Initialize every [data-ba-slider] element under `root`
   * (defaults to the whole document). Returns the instances.
   * Safe to call repeatedly; already-initialized elements are reused.
   */
  BeforeAfterSlider.initAll = function (root) {
    if (typeof document === 'undefined') return [];
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-ba-slider]');
    var instances = [];
    for (var i = 0; i < nodes.length; i++) {
      instances.push(new BeforeAfterSlider(nodes[i]));
    }
    return instances;
  };

  BeforeAfterSlider.defaults = DEFAULTS;
  BeforeAfterSlider.clamp = clamp;
  BeforeAfterSlider.normalizePosition = normalizePosition;
  BeforeAfterSlider.percentFromPoint = percentFromPoint;
  BeforeAfterSlider.nextPositionForKey = nextPositionForKey;
  BeforeAfterSlider.nextPositionForWheel = nextPositionForWheel;
  BeforeAfterSlider.formatValueText = formatValueText;
  BeforeAfterSlider.version = '1.0.0';

  /* ------------------------------------------------------------------ *
   * Exports + auto-init                                                 *
   * ------------------------------------------------------------------ */

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BeforeAfterSlider;
  }
  if (global) {
    global.BeforeAfterSlider = BeforeAfterSlider;
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        BeforeAfterSlider.initAll();
      });
    } else {
      BeforeAfterSlider.initAll();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
