(function (root) {
  'use strict';
  function integer(value, low, high, name) {
    if (!Number.isSafeInteger(value) || value < low || value > high) {
      throw new RangeError(name + ' must be a whole number from ' + low + ' to ' + high + '.');
    }
    return value;
  }
  // A row with n tracks needs n minimum widths and n-1 gaps.
  function calculate({width, minimum, gap, cards}) {
    integer(width, 160, 2000, 'Preview width');
    integer(minimum, 80, 600, 'Minimum card width');
    integer(gap, 0, 64, 'Gap');
    integer(cards, 1, 30, 'Card count');
    const capacity = Math.max(1, Math.floor((width + gap) / (minimum + gap)));
    const columns = Math.min(cards, capacity);
    const rows = Math.ceil(cards / columns);
    const trackWidth = (width - (columns - 1) * gap) / columns;
    const nextAt = columns < cards ? (columns + 1) * minimum + columns * gap : null;
    const css = '.cards {\n  display: grid;\n  gap: ' + gap + 'px;\n' +
      '  grid-template-columns: repeat(auto-fit, minmax(min(100%, ' + minimum + 'px), 1fr));\n}';
    return {capacity, columns, rows, trackWidth, nextAt, css};
  }
  if (typeof module === 'object' && module.exports) module.exports = {calculate};
  else root.gridLab = {calculate};
})(globalThis);
