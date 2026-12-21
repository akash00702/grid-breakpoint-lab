# Grid Breakpoint Lab

Explore responsive CSS Grid sizing with synthetic cards. Set the width, minimum card size, gap, and card count to see the layout, exact next breakpoint, and copyable CSS. The preview runs offline and needs no install: open `index.html` in a modern browser, change inputs, and choose **Update preview**.

## Try it

- Set minimum to 160 px, gap to 16 px, and count to 7.
- At 511 px the cards occupy two columns; at 512 px they use three.
- Reduce count to 2 to see the empty tracks collapse and the remaining tracks expand.

One row with `n` columns needs `n × minimum + (n − 1) × gap` pixels. The preview uses CSS Grid's auto-fit so empty tracks collapse. It models equal tracks and identical one-cell items, not explicit placements, per-card minimum widths, padding, or browser subpixel rounding. The displayed width is the grid's content width.

## Tests

```sh
node --test grid.test.cjs
```

Developed with AI assistance; the preview uses only synthetic cards and makes no network requests.
