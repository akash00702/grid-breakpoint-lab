'use strict';
const get = (id) => document.getElementById(id);
const form = get('controls');
const preview = get('preview');
const result = get('result');
const code = get('css');
function render() {
  const inputs = Object.fromEntries(['width','minimum','gap','cards'].map((key) => [key, get(key).valueAsNumber]));
  try {
    const grid = globalThis.gridLab.calculate(inputs);
    preview.style.width = inputs.width + 'px';
    preview.style.gap = inputs.gap + 'px';
    preview.style.gridTemplateColumns = 'repeat(auto-fit, minmax(min(100%, ' + inputs.minimum + 'px), 1fr))';
    const nodes = Array.from({length: inputs.cards}, (_, i) => {
      const div = document.createElement('div');
      div.className = 'card';
      div.textContent = 'Card ' + (i + 1);
      return div;
    });
    preview.replaceChildren(...nodes);
    code.value = grid.css;
    result.textContent = grid.columns + (grid.columns === 1 ? ' column × ' : ' columns × ') +
      grid.rows + (grid.rows === 1 ? ' row · ' : ' rows · ') +
      grid.trackWidth.toFixed(1) + ' px per track. ' +
      (grid.nextAt === null ? 'All cards fit in one row.' :
        'Next column fits at ' + grid.nextAt + ' px.' +
        (grid.nextAt > 2000 ? ' That is beyond this preview’s width limit.' : ''));
  } catch (error) {
    preview.replaceChildren();
    code.value = '';
    result.textContent = error.message;
  }
}
form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
get('select').addEventListener('click', () => { code.focus(); code.select(); });
render();
