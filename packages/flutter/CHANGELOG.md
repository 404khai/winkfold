# Changelog

## 1.0.0 — 2026-12-26

First pub.dev release of the independent Flutter/Dart port (`winkfold`), pinned to the
`@winkfold/avatars` 2.7.0 catalog and renderer.

- Full Tier A resolution (FNV-1a selection, 183 avatars in 9 packs, 9 palettes, colour/ink rules,
  shapes, viewBox, `frameHash`, stable `idPrefix`) and Tier B byte-identical SVG rendering.
- Pure-Dart engine in `package:winkfold/winkfold.dart` and a thin `WinkfoldAvatar` widget in
  `package:winkfold/winkfold_flutter.dart` built on `flutter_svg`.
- `renderAvatarSvg` / `renderSVG` and `renderAvatarDataUri` / `renderDataURI`, matching the
  TypeScript API and JS `encodeURIComponent`.
- 27 golden vectors plus the CSS-embedded default render pass byte-for-byte; the 183-entry catalog
  snapshot and all-shape smoke renders are tested.
- Animated light/dark README banners rendered from the real SVG output (`doc/`), with the
  generator in `tool/make-banner.mjs`.
- Seasons are not implemented; `season` is absent and never emitted.
