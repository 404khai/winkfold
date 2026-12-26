<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/404khai/winkfold/main/packages/flutter/doc/banner-dark.gif">
    <img src="https://raw.githubusercontent.com/404khai/winkfold/main/packages/flutter/doc/banner-light.gif" width="1000" alt="Eight Winkfold avatars from eight packs cycling their animations">
  </picture>
</p>

<h1 align="center">winkfold</h1>

<p align="center"><b>An avatar library for Flutter and Dart.</b><br/>Any name in, the same animated hand-drawn character out — byte-identical to the TypeScript engine.</p>

---

## What's inside

- **183 handcrafted avatars** across 9 packs — Doodles, Blocks, Profiles, Bloom, Stamps, Pixels, Blots, Bauhaus and Planets — rendered from the same compiled art as `@winkfold/avatars` 2.7.0.
- **Deterministic selection.** The same `name` (or any string: an email, a user id) always resolves to the same avatar, palette, shape and stable `wf-` DOM id as the TypeScript release.
- **Byte-identical SVG.** The port emits the exact SVG string the TypeScript renderer produces: templates, clips, per-pack wrappers, stamp halftones and contours, bloom gradient recolouring, embedded CSS animations and the CSS-embedded default render.
- **Pure-Dart core.** `package:winkfold/winkfold.dart` has no Flutter dependency: hashing, selection, palettes, colour helpers, shape/viewBox resolution and the SVG and data-URI renderers.
- **Flutter widget.** `WinkfoldAvatar` from `package:winkfold/winkfold_flutter.dart` draws any avatar through `flutter_svg` (one dependency), with an optional native pop on hover and press when `interactive: true`.
- **9 palettes, 4 shapes, 3 reactions.** `sunny`, `vivid`, `pastel`, `editorial`, `ocean`, `candy`, `earth`, `mono` and `boring`, or your own colour list; `auto`, `circle`, `squircle` and `square`; `delight`, `curious` and `sleepy` profile reactions.
- **27 golden vectors + a 183-avatar catalog snapshot** pinned in the test suite.

> **Seasons are out of scope.** `season` is not exposed by this port and no season is ever emitted. With `season` unset the output is byte-identical to `@winkfold/avatars` 2.7.0; seasons remain a separate follow-up.

## Install

```sh
flutter pub add winkfold
```

or in `pubspec.yaml`:

```yaml
dependencies:
  winkfold: ^1.0.0
```

## Quick start

```dart
import 'package:winkfold/winkfold_flutter.dart';

// Any name resolves to a stable avatar, palette and shape.
const WinkfoldAvatar(
  AvatarOptions(name: 'Ada Lovelace', size: 48),
);

// Pick an avatar id directly (full id or bare slug), with a palette and shape.
const WinkfoldAvatar(
  AvatarOptions(
    avatar: 'blocks/bright-eyed',
    colors: 'vivid',
    shape: 'squircle',
    size: 64,
    interactive: true,
  ),
);

// Pure Dart: get the SVG string or a data URI without importing Flutter.
import 'package:winkfold/winkfold.dart';

final svg = renderAvatarSvg(
  AvatarOptions(name: 'Ada', variant: 'doodles', colors: 'sunny'),
);
final uri = renderAvatarDataUri(AvatarOptions(name: 'Ada')); // data:image/svg+xml;utf8,...
```

A runnable example lives in [`example/`](https://github.com/404khai/winkfold/tree/main/packages/flutter/example).

## API

| API | Description |
| --- | --- |
| `AvatarOptions` | Options bag: `name`, `variant`, `avatar`, `colors` (`String` palette name or `List<String>`), `shape` (`auto`/`circle`/`squircle`/`square`), `square`, `background`, `size` (`num` or CSS length `String`), `title` (`bool` or `String`), `idPrefix`, `motion` (`auto`/`hover`/`always`/`off`), `interactive`, `reaction` (`delight`/`curious`/`sleepy`), `embedStyles`, `nonce`. |
| `resolveAvatar(options)` | Tier A: returns a `ResolvedAvatar` (`id`, `slug`, `pack`, `name`, `seed`, `shape`, `viewBox`, `color`, `inkColor`, `backdropColor`, `frameHash`, `idPrefix`, `item`). |
| `renderAvatarSvg(options)` / `renderSVG(options)` | Tier B: returns the complete SVG string, byte-identical to the TypeScript renderer with `season` unset. |
| `renderAvatarDataUri(options)` / `renderDataURI(options)` | `data:image/svg+xml;utf8,` plus the percent-encoded SVG, matching JS `encodeURIComponent`. |
| `hashSeed(String)` | FNV-1a hash over UTF-16 code units. |
| `palettes` / `Palettes` | The nine named palettes as exact colour arrays. |
| `catalog` / `allAvatars` | The 183 `CompiledAvatar` entries in catalog order. |
| `compiledArt` | Compiled templates, `profilesBaseRules` and `profilesReactionCss`. |
| `buildAvatarSvg(pool, options, [profileReactionCss])` | Lower-level builder returning a `BuiltAvatarSvg` (resolved avatar, CSS, inner markup, data attributes, title text). |
| `serializeBuiltSvg(built, [size], [nonce])` / `toSvgDataUri(svg)` | Serialization helpers. |
| `normalizeColor`, `relativeLuminance`, `pickContrastInk`, `pickStampInk`, `tintColor`, `silhouetteInk`, `silhouetteRim`, `solveStampHalftone`, `resolvePalette` | Colour helpers matching the TypeScript palette rules. |
| `WinkfoldAvatar(options, {width, height, semanticsLabel})` | Flutter widget rendering the SVG with `flutter_svg`; `interactive: true` adds a native hover/press pop. |

## Parity with `@winkfold/avatars` 2.7.0

The Dart port snapshots the 2.7.0 catalog and renderer; avatar IDs, name assignments and original artwork are unchanged.

- Every one of the 27 conformance golden vectors passes **Tier A** (each resolved field, including catalog index, `frameHash`, colours and shape) and **Tier B** (byte-identical SVG for `motion: 'off'`, `embedStyles: false`), plus the `fullDefaultSvg` CSS-embedded default render.
- The 183-entry catalog is checked field by field, and every avatar is smoke-rendered in all four shapes.
- The compiled dataset ships at `assets/compiled-art.json` (674,143 bytes) and is embedded as a Dart string in `lib/src/compiled_art.g.dart` so the core loads synchronously without asset plumbing. Regenerate both from the TypeScript sources with:

  ```sh
  npm --workspace=@winkfold/avatars run build
  cd packages/flutter && bun tool/sync-compiled-art.mjs
  ```

## Motion and the Flutter widget

The renderer embeds the same CSS animations as the TypeScript package (`motion`), which any CSS-capable SVG viewer can run. `flutter_svg` renders the static artwork and does not execute embedded CSS animations, so `WinkfoldAvatar` adds a small native `AnimatedScale` pop on hover/press when `interactive: true`; the animation CSS is still present in the SVG string for callers that render it elsewhere (a browser, a WebView, `flutter_svg` plus your own animation layer).

## Seasons

`season` is out of scope for this port. It is not part of `AvatarOptions` and no season artwork is bundled. All other options render byte-identically to `@winkfold/avatars` 2.7.0 with the season unset.

## Develop

Requires Flutter 3.50.4 / Dart 3.14.4 (the toolchain the package was verified on; the constraints in `pubspec.yaml` are wider).

```sh
cd packages/flutter
flutter pub get
flutter analyze
flutter test
dart pub publish --dry-run
```

The README banner GIFs (`doc/banner-light.gif` and `doc/banner-dark.gif`) are generated from the real SVG output:

```sh
cd tool
npm install              # playwright-core
node make-banner.mjs     # needs Flutter, ffmpeg and Chromium (CHROMIUM_PATH)
```

## License

MIT — see [LICENSE](https://github.com/404khai/winkfold/blob/main/packages/flutter/LICENSE). The artwork and bundled data are covered by the same MIT licence; see [NOTICE](https://github.com/404khai/winkfold/blob/main/packages/flutter/NOTICE) for provenance. `Copyright (c) 2026 Aditya (adityakodez)`. This is the named Flutter/Dart port of [Winkfold](https://github.com/AdityaKodez/winkfold), published independently on pub.dev as `winkfold`.
