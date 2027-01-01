'use strict';

/**
 * DOM-less unit tests for the pure helpers exported by
 * before-after-slider.js. Run with: npm test
 * (node --test test/helpers.test.js)
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const BeforeAfterSlider = require('../before-after-slider.js');
const {
  clamp,
  normalizePosition,
  percentFromPoint,
  nextPositionForKey,
  nextPositionForWheel,
  formatValueText
} = BeforeAfterSlider;

test('clamp bounds values and handles non-finite input', () => {
  assert.equal(clamp(50), 50);
  assert.equal(clamp(-5), 0);
  assert.equal(clamp(150), 100);
  assert.equal(clamp(5, 10, 20), 10);
  assert.equal(clamp(25, 10, 20), 20);
  assert.equal(clamp(NaN), 0);
  assert.equal(clamp('42'), 42);
});

test('normalizePosition falls back for missing/invalid input', () => {
  assert.equal(normalizePosition(65), 65);
  assert.equal(normalizePosition('30'), 30);
  assert.equal(normalizePosition(undefined), 50);
  assert.equal(normalizePosition(null), 50);
  assert.equal(normalizePosition(''), 50);
  assert.equal(normalizePosition('not-a-number'), 50);
  assert.equal(normalizePosition('not-a-number', 25), 25);
  assert.equal(normalizePosition(250), 100);
  assert.equal(normalizePosition(-10), 0);
});

test('percentFromPoint converts coordinates to percentages', () => {
  assert.equal(percentFromPoint(100, 0, 200), 50);
  assert.equal(percentFromPoint(150, 100, 200), 25);
  assert.equal(percentFromPoint(-50, 0, 200), 0);
  assert.equal(percentFromPoint(500, 0, 200), 100);
  assert.equal(percentFromPoint(100, 0, 0), 50);
  assert.equal(percentFromPoint(100, 0, -10), 50);
});

test('nextPositionForKey handles arrows, Home/End, PageUp/PageDown', () => {
  // Horizontal: Right/Up increase, Left/Down decrease.
  assert.equal(nextPositionForKey('ArrowRight', 50), 51);
  assert.equal(nextPositionForKey('ArrowLeft', 50), 49);
  assert.equal(nextPositionForKey('ArrowUp', 50), 51);
  assert.equal(nextPositionForKey('ArrowDown', 50), 49);

  // Vertical: handle moves in the direction pressed (from the top).
  assert.equal(nextPositionForKey('ArrowDown', 50, { orientation: 'vertical' }), 51);
  assert.equal(nextPositionForKey('ArrowUp', 50, { orientation: 'vertical' }), 49);
  assert.equal(nextPositionForKey('ArrowRight', 50, { orientation: 'vertical' }), 51);
  assert.equal(nextPositionForKey('ArrowLeft', 50, { orientation: 'vertical' }), 49);

  assert.equal(nextPositionForKey('Home', 50), 0);
  assert.equal(nextPositionForKey('End', 50), 100);
  assert.equal(nextPositionForKey('PageUp', 50), 60);
  assert.equal(nextPositionForKey('PageDown', 50), 40);
  assert.equal(nextPositionForKey('ArrowRight', 50, { step: 5 }), 55);
  assert.equal(nextPositionForKey('PageUp', 50, { largeStep: 25 }), 75);

  // Shift+Arrow moves by largeStep, in the pressed direction.
  assert.equal(nextPositionForKey('ArrowRight', 50, { shiftKey: true }), 60);
  assert.equal(nextPositionForKey('ArrowLeft', 50, { shiftKey: true }), 40);
  assert.equal(nextPositionForKey('ArrowDown', 50, { shiftKey: true, orientation: 'vertical' }), 60);
  assert.equal(nextPositionForKey('ArrowRight', 50, { shiftKey: true, largeStep: 25 }), 75);
  assert.equal(nextPositionForKey('ArrowRight', 95, { shiftKey: true }), 100);

  // Clamped at the ends; unhandled keys return null.
  assert.equal(nextPositionForKey('ArrowRight', 100), 100);
  assert.equal(nextPositionForKey('ArrowLeft', 0), 0);
  assert.equal(nextPositionForKey('Tab', 50), null);
  assert.equal(nextPositionForKey('a', 50), null);
});

test('nextPositionForWheel steps with scroll direction and clamps', () => {
  assert.equal(nextPositionForWheel(100, 0, 50), 51);   // scroll down
  assert.equal(nextPositionForWheel(-100, 0, 50), 49);  // scroll up
  assert.equal(nextPositionForWheel(0, 40, 50), 51);    // horizontal wheel
  assert.equal(nextPositionForWheel(0, 0, 50), null);   // no movement
  assert.equal(nextPositionForWheel('x', undefined, 50), null);
  assert.equal(nextPositionForWheel(100, 0, 100), 100); // clamped at end
  assert.equal(nextPositionForWheel(-100, 0, 0), 0);
  assert.equal(nextPositionForWheel(3, 0, 50, { deltaMode: 1 }), 51); // lines
  assert.equal(nextPositionForWheel(100, 0, 50, { step: 5 }), 55);
});

test('formatValueText describes the visible before percentage', () => {
  assert.equal(formatValueText(50), '50 percent of the before image visible');
  assert.equal(formatValueText(33.6), '34 percent of the before image visible');
  assert.equal(formatValueText(250), '100 percent of the before image visible');
});
