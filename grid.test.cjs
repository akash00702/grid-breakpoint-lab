const {test} = require('node:test');
const assert = require('node:assert/strict');
const {calculate} = require('./grid.js');
const opts = {width: 512, minimum: 160, gap: 16, cards: 7};
test('one pixel below breakpoint', () => assert.equal(calculate({...opts, width: 511}).columns, 2));
test('exact breakpoint and row count', () => {
  const r = calculate(opts);
  assert.equal(r.columns, 3); assert.equal(r.rows, 3);
  assert.equal(r.trackWidth, 160); assert.equal(r.nextAt, 688);
});
test('auto-fit collapses empty tracks', () => {
  const r = calculate({...opts, cards: 2});
  assert.equal(r.capacity, 3); assert.equal(r.columns, 2);
  assert.equal(r.trackWidth, 248); assert.equal(r.nextAt, null);
});
test('single track stays within narrow preview', () => {
  const r = calculate({...opts, width: 160, minimum: 600});
  assert.equal(r.columns, 1); assert.equal(r.trackWidth, 160);
});
test('zero gap and CSS are supported', () => {
  const r = calculate({...opts, width: 480, gap: 0});
  assert.equal(r.columns, 3);
  assert.match(r.css, /gap: 0px/); assert.match(r.css, /min\(100%, 160px\)/);
});
test('invalid number and ranges are rejected', () => {
  for (const patch of [{width: NaN}, {gap: -1}, {cards: 31}, {minimum: 83.5}]) {
    assert.throws(() => calculate({...opts, ...patch}), RangeError);
  }
});

test('form wiring updates metrics and selects generated CSS', () => {
  const {readFileSync} = require('node:fs');
  const {join} = require('node:path');
  const {runInNewContext} = require('node:vm');
  const ids = Object.fromEntries(['controls', 'preview', 'result', 'css', 'select',
    'width', 'minimum', 'gap', 'cards'].map((id) => [id, {
      style: {}, events: {},
      addEventListener(type, handler) { this.events[type] = handler; },
      replaceChildren(...nodes) { this.children = nodes; },
      focus() { this.focused = true; },
      select() { this.selected = true; }
    }]));
  for (const [key, value] of Object.entries({...opts, width: 511})) ids[key].valueAsNumber = value;
  runInNewContext(readFileSync(join(__dirname, 'app.js'), 'utf8'), {
    gridLab: {calculate},
    document: {getElementById: (id) => ids[id], createElement: () => ({})}
  });
  assert.match(ids.result.textContent, /^2 columns × 4 rows/);
  assert.equal(ids.preview.children.length, 7);
  assert.equal(ids.preview.style.width, '511px');
  let prevented = false;
  const submit = () => ids.controls.events.submit({preventDefault() { prevented = true; }});
  ids.width.valueAsNumber = 512;
  submit();
  assert.equal(prevented, true);
  assert.match(ids.result.textContent, /^3 columns × 3 rows/);
  ids.cards.valueAsNumber = 2;
  submit();
  assert.match(ids.result.textContent, /^2 columns × 1 row ·/);
  ids.select.events.click();
  assert.equal(ids.css.focused, true);
  assert.equal(ids.css.selected, true);
  ids.width.valueAsNumber = NaN;
  submit();
  assert.match(ids.result.textContent, /^Preview width must/);
  assert.equal(ids.css.value, '');
  assert.equal(ids.preview.children.length, 0);
});
