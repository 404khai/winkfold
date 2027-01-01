# Changelog

## 1.1.0 — 2027-01-01

Brings the port up to `@winkfold/avatars` 2.10.0: 56 new avatars in 3 new packs, now
**239 avatars across 12 packs**.

- New packs: **Petals** (12 flowers grown petal by petal — `petals/*`), **Orcs** (24 flat
  vector cutouts with tusks — `orcs/*`) and **Fruits** (20 painted slices — `fruits/*`).
- Petals and Orcs join the shared catalog and palette/ID rules: `variant: 'petals'`,
  `variant: 'orcs'`, or an explicit `avatar: 'petals/cosmos'` / `'orcs/krag'`. Petals and
  Fruits are plant packs that ignore season, take pointer/tap motion (`wf-petals-open`) and
  grow painted or drawn collar petals on framed shapes; small petal avatars (`size <= 64`)
  carry the `-s` DOM id suffix.
- Fruits ships as a separate pool so its large paintings do not load with every other pack:
  `fruitsAvatars`, `resolveFruitsAvatar`, `renderFruitsSvg` and `renderFruitsDataUri`. The
  shared `catalog`/`renderAvatarSvg` exclude Fruits, matching `@winkfold/avatars`.
- Orcs take face-tilt motion plus a tusk-flash click beat (`wf-orcs-roar`); their framed skin
  follows the shape edge, and `background` recolors the skin-edged lines or circles the loose
  head in `auto`.
- Renderer parity with 2.10.0: per-shape skin art (`shapes`), petal collars (`collars`,
  `framePetals`), seasonless ink/palette tinting, and the updated body-template order.
- Golden suite grown from 27 to **97 vectors** (every one of the 56 new avatars has a
  byte-exact golden) plus the 219-entry catalog, the 20-entry Fruits catalog and all-shape
  smoke renders.
- README banner GIFs regenerated with the new packs.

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
