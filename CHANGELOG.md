# Changelog

## 2.0.2

### Added

- A package description, so npm search and AI assistants can tell what the package does.
- A doc comment with an example on `WithCustomCursor`, shown in editors and read by coding agents from the type definitions.
- `llms.txt`, a plain-text summary of the library for AI assistants, in the repo and the npm package.

## 2.0.1

### Fixed

- `require('with-custom-cursor/package.json')` works again. Some tools read a dependency's `package.json` this way, and the `exports` field added in 2.0.0 blocked it.

## 2.0.0

### Breaking changes

- The cursor's props now go in a `cursorProps` prop, and each component only receives its own props. Before, every prop went to both the wrapped component and the cursor.
- The cursor component no longer receives a `ref`. The library moves its own wrapper around your cursor instead.
- `position`, `pointer-events` and `z-index` on your cursor are no longer needed; the library handles them.
- The package is ESM only. `require('with-custom-cursor')` needs Node 20.19 or newer.

See [Upgrading from 1.x](README.md#upgrading-from-1x) for a before/after example.

### Added

- React 18 support (React 18 and 19).
- Cursor components can animate `transform` directly (CSS, framer-motion, GSAP…) without a wrapper div.
- The cursor is hidden from screen readers (`aria-hidden`).
- Wrapped components show up in React DevTools as `WithCustomCursor(YourComponent)`.

### Fixed

- The cursor now sits exactly under the pointer when the component is inside a flex or grid parent (it could be over 100px off).
- The cursor stays under the pointer while scrolling, and is no longer clipped by parents with `overflow: hidden`.
- The cursor no longer flashes in the corner when the page scrolls a component under a still mouse.
- On touch screens, tapping a component no longer leaves the cursor stuck on screen. The cursor only appears for a mouse.
- The wrapped component is no longer inside an extra `<div>`, so its own layout styles (`flex: 1`, grid placement) keep working.
- The library's styles always apply. In 1.x they lived in a CSS file that bundlers never loaded.
- React's JSX runtime is no longer bundled into the package (10 KB → under 1 KB).
- Importing the package in Node (server-side rendering, tests) no longer crashes with `document is not defined`.

### Removed

- The `react-dom` peer dependency (the library never used it).
- The UMD build and the `dist/index.css` file.
