# Changelog

## 3.0.0

### Fixed

- `type="single-field"` now calls `onComplete`. It never did before.
- A code filled in by a phone or browser now goes into all the boxes. Before, only its first digit did.
- Typing in a box that already has a digit now replaces it.
- `spacing` now changes the gap. It had no effect before.
- The styles no longer reset the look of other elements on the page.
- The arrow keys move between boxes.
- Empty boxes are no longer announced as invalid, and the group has a name for screen readers.

### Added

- Support for React 19.
- `autoFocus`, to stop the input taking focus when it appears, and `aria-label`.
- The package is marked `"use client"` for the Next.js App Router.

### Changed, and worth checking when you upgrade

- If your app relied on the Tailwind reset that came with this package, add your own.
- Boxes have a gap of `0.5rem` by default, a slightly darker border, and shrink on narrow screens.
- The separator uses the text colour around it, and no longer has a default class of `text-black`.
- Pasting part of a code puts it where the cursor is. A whole code still fills every box from the start.
- The ES module file is now `dist/index.mjs`. This only matters if you imported `dist/index.esm.js` directly.
