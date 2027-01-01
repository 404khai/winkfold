// Regenerates test/fixtures/goldens.json from the real TypeScript engine
// (`packages/avatars/src`), so every Tier A field and Tier B SVG in the Dart
// test suite is pinned to actual upstream output.
//
// Usage (from packages/flutter, with bun installed):
//   bun tool/make-goldens.mjs
//
// The port is pinned to @winkfold/avatars 2.10.0; bump the version here when
// the upstream version and catalog change.
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const pkg = path.resolve(root, "../avatars");
const generated = await import(path.join(pkg, "src/generated/index.ts"));
const fruitsMod = await import(path.join(pkg, "src/generated/fruits.ts"));
const engine = await import(path.join(pkg, "src/engine.ts"));
const core = await import(path.join(pkg, "src/core.ts"));
const palettesMod = await import(path.join(pkg, "src/palettes.ts"));

const ALL = generated.ALL_AVATARS;
const FRUITS = fruitsMod.FRUITS_AVATARS;
const version = JSON.parse(
  await (await import("node:fs/promises")).readFile(path.join(pkg, "package.json"), "utf8"),
).version;

const FNV_OFFSET = 2166136261;
const FNV_PRIME = 16777619;

function hashPart(input, hash) {
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash >>> 0;
}

const hashSeed = (input) => hashPart(input, FNV_OFFSET);
const hashField = (hash, field) => hashPart(field, Math.imul(hash ^ 58, FNV_PRIME));

function frameHashOf(item, seed, shape, color) {
  const face = hashField(hashSeed(item.id), seed);
  return hashField(hashField(face, shape), color);
}

function idPrefixOf(item, seed, shape, color, idPrefix, size) {
  if (idPrefix) return idPrefix.replace(/[^a-zA-Z0-9_-]/g, "");
  const base = `wf-${frameHashOf(item, seed, shape, color).toString(36)}`;
  return base + (item.framePetals && Number(size) <= 64 ? "-s" : "");
}

const hex32 = (value) => `0x${value.toString(16).padStart(8, "0")}`;

const catalogEntry = (item, index) => ({
  index,
  id: item.id,
  pack: item.pack,
  slug: item.slug,
  name: item.name,
  viewBox: item.viewBox,
  defaultBg: item.defaultBg,
  defaultInk: item.defaultInk ?? null,
  inDefaultPool: ["doodles", "blocks", "profiles"].includes(item.pack),
});

function vector(key, note, input) {
  const pool = input.pool === "fruits" ? FRUITS : ALL;
  const catalog = input.pool === "fruits" ? fruitsCatalog : mainCatalog;
  const options = { ...input };
  delete options.pool;
  const resolved = engine.resolveFromPool(pool, options);
  const size = options.size ?? 64;
  const svg = engine.renderSvgFromPool(pool, {
    ...options,
    size,
    motion: "off",
    embedStyles: false,
  });
  const seedHash = hashSeed(resolved.seed);
  const frameHash = frameHashOf(resolved.item, resolved.seed, resolved.shape, resolved.color);
  return {
    key,
    note,
    pool: input.pool === "fruits" ? "fruits" : "main",
    input,
    expected: {
      seed: resolved.seed,
      seedHash,
      seedHashHex: hex32(seedHash),
      pack: resolved.pack,
      avatarId: resolved.id,
      slug: resolved.slug,
      name: resolved.name,
      catalogIndex: catalog.findIndex((entry) => entry.id === resolved.id),
      shape: resolved.shape,
      viewBox: resolved.viewBox,
      color: resolved.color,
      inkColor: resolved.inkColor ?? null,
      backdropColor: resolved.backdropColor ?? null,
      frameHash,
      frameHashHex: hex32(frameHash),
      idPrefix: idPrefixOf(
        resolved.item,
        resolved.seed,
        resolved.shape,
        resolved.color,
        options.idPrefix,
        size,
      ),
      assetPath: `packages/avatars/assets/${resolved.pack}/animated/${resolved.slug}.svg`,
      stillAssetPath: `packages/avatars/assets/${resolved.pack}/still/${resolved.slug}.svg`,
      renderOptions: {
        size,
        shape: resolved.shape,
        motion: "off",
        embedStyles: false,
      },
      svg,
    },
  };
}

const mainCatalog = ALL.map(catalogEntry);
const fruitsCatalog = FRUITS.map(catalogEntry);

const blank = {
  name: null,
  variant: null,
  avatar: null,
  colors: null,
  shape: null,
  square: null,
  background: null,
  size: null,
  title: null,
  idPrefix: null,
};
const opt = (overrides) => ({ ...blank, ...overrides });

const baseVectors = [
  ["empty-defaults", "No options: seed defaults to Winkfold, default pool = doodles+blocks+profiles (78), shape auto.", opt({})],
  ["name-ada-lovelace", "Plain ASCII name in the default pool.", opt({ name: "Ada Lovelace" })],
  ["name-trimmed", "Seed is trimmed before hashing and stored trimmed.", opt({ name: "  Grace Hopper  " })],
  ["name-unicode", "UTF-16 code units (surrogate pair) are hashed, not code points.", opt({ name: "Ada 🚀 Lovelace" })],
  ["name-latin1", "Non-ASCII BMP character (U+00EB) as a UTF-16 code unit.", opt({ name: "Zoë" })],
  ["variant-doodles", "Pack-scoped pool.", opt({ name: "Ada", variant: "doodles" })],
  ["variant-blocks", "Pack-scoped pool.", opt({ name: "Linus", variant: "blocks" })],
  ["variant-profiles", "Pack-scoped pool.", opt({ name: "Maria", variant: "profiles" })],
  ["variant-bloom", "Pack-scoped pool.", opt({ name: "Ada", variant: "bloom" })],
  ["variant-stamps", "Pack-scoped pool.", opt({ name: "Ada", variant: "stamps" })],
  ["variant-pixels", "Pack-scoped pool.", opt({ name: "Ada", variant: "pixels" })],
  ["variant-blots", "Pack-scoped pool.", opt({ name: "Ada", variant: "blots" })],
  ["variant-bauhaus", "Pack-scoped pool.", opt({ name: "Ada", variant: "bauhaus" })],
  ["variant-planets", "Pack-scoped pool.", opt({ name: "Ada", variant: "planets" })],
  ["variant-petals", "Pack-scoped pool (petals, 12).", opt({ name: "Ada", variant: "petals" })],
  ["variant-orcs", "Pack-scoped pool (orcs, 24).", opt({ name: "Ada", variant: "orcs" })],
  ["avatar-full-id", "Explicit full id wins over variant; name still drives palette colour.", opt({ name: "Ada", avatar: "blocks/bright-eyed" })],
  ["avatar-ambiguous-slug", "Bare slug resolves to first catalog match: bloom/wink (before stamps/wink).", opt({ avatar: "wink" })],
  ["avatar-trim-lowercase", "Explicit avatar is trimmed and lowercased.", opt({ name: "Ada", avatar: "  STAMPS/SIDE-EYE  " })],
  ["avatar-unknown-fallback", "Unknown avatar falls back to hashed selection inside variant.", opt({ name: "Ada", variant: "stamps", avatar: "not-a-real-id" })],
  ["avatar-orc-id", "Explicit orc id; orcs are seasonless and keep their own pigments without a palette.", opt({ name: "Ada", avatar: "orcs/krag" })],
  ["avatar-fruit-id", "Explicit fruit id resolves inside the Fruits pool.", opt({ name: "Ada", avatar: "fruits/kiwi", pool: "fruits" })],
  ["colors-palette-name", "Named palette from PALETTES; index = hashSeed(seed+'::wf-color') % palette.length.", opt({ name: "Ada", colors: "vivid" })],
  ["colors-custom-mixed", "Custom palette normalised (#abc -> #AABBCC); invalid CSS colour drops to default bg.", opt({ name: "Ada", colors: ["#abc", "red", "#12345678", "bogus!"] })],
  ["colors-custom-invalid", "Only an invalid colour: palette index picked, sanitize fails, fallback to defaultBg.", opt({ name: "Ada", colors: ["javascript:alert(1)"] })],
  ["shape-circle", "Circle shape; viewBox rules per pack.", opt({ name: "Ada", shape: "circle" })],
  ["shape-squircle-colored", "Profiles viewBox becomes 8 8 104 104 when shape != auto; framed silhouette ink.", opt({ name: "Ada", variant: "profiles", colors: "sunny", shape: "squircle" })],
  ["shape-square-legacy", "Legacy square flag => shape square.", opt({ name: "Ada", variant: "stamps", square: true })],
  ["background-blots", "Blots background overrides colour and drives contrast ink.", opt({ name: "Ada", variant: "blots", background: "#101010" })],
  ["id-prefix", "idPrefix sanitised to [A-Za-z0-9_-].", opt({ name: "Ada", idPrefix: "my prefix!" })],
  ["size-title-escape", "String size escaped into width/height; title=true uses escaped name.", opt({ name: "Ada <Lovelace> & Co", size: "3rem", title: true })],
  ["petals-small-size", "Small petal avatars get painted collars and a -s DOM id suffix.", opt({ name: "Ada", avatar: "petals/alstro", shape: "squircle", size: 64 })],
  ["petals-large-size", "Large petal avatars get drawn collars and the plain DOM id.", opt({ name: "Ada", avatar: "petals/alstro", shape: "squircle", size: 96 })],
  ["petals-palette", "A palette tints petal textures and prepends framedFill on every shape.", opt({ name: "Ada", avatar: "petals/lily", colors: "vivid" })],
  ["petals-backdrop-circle", "A background circle sits behind the loose flower on a framed shape.", opt({ name: "Ada", avatar: "petals/cosmos", shape: "circle", background: "#101010" })],
  ["petals-backdrop-auto", "In auto a plant backdrop wraps the artwork in a 0.88 scale group.", opt({ name: "Ada", avatar: "petals/cosmos", shape: "auto", background: "#101010" })],
  ["orcs-palette-squircle", "Palette recolours an orc silhouette; framed body clips the skin to the shape.", opt({ name: "Ada", avatar: "orcs/krag", shape: "squircle", colors: "vivid" })],
  ["orcs-backdrop-auto", "Orcs ignore season; background circles the loose head in auto.", opt({ name: "Ada", avatar: "orcs/stew", shape: "auto", background: "#101010" })],
  ["fruits-palette", "Palette tints the fruit skin and seeds the framed fill.", opt({ name: "Ada", avatar: "fruits/strawberry", colors: "vivid", pool: "fruits" })],
  ["fruits-square-shape", "Square fruit art fills the viewport without a clipPath.", opt({ name: "Ada", avatar: "fruits/kiwi", shape: "square", pool: "fruits" })],
  ["fruits-backdrop", "Backdrop circle behind a framed fruit slice.", opt({ name: "Ada", avatar: "fruits/orange", shape: "squircle", background: "#101010", pool: "fruits" })],
];

const newPacks = ["petals", "orcs", "fruits"];
const avatarVectors = [];
for (const pack of newPacks) {
  const pool = pack === "fruits" ? FRUITS : ALL;
  for (const item of pool.filter((a) => a.pack === pack)) {
    avatarVectors.push([
      `avatar-${item.pack}-${item.slug}`,
      `New ${item.pack} avatar golden: ${item.name}.`,
      opt({ avatar: item.id, size: 64, pool: pack === "fruits" ? "fruits" : null }),
    ]);
  }
}

const vectors = [...baseVectors, ...avatarVectors].map(([key, note, input]) => {
  const cleaned = Object.fromEntries(Object.entries(input).filter(([, v]) => v !== null));
  if (input.pool !== "fruits") delete cleaned.pool;
  return vector(key, note, cleaned);
});

const fullOptions = { name: "Ada", variant: "doodles", size: 64 };
const fullResolved = engine.resolveFromPool(ALL, fullOptions);

const goldens = {
  source: {
    repo: "AdityaKodez/winkfold",
    commit: process.env.GOLDENS_COMMIT ?? "see report",
    package: "@winkfold/avatars",
    version,
    entry: "packages/avatars/src/core.ts (renderAvatarSvg / resolveAvatar); packages/avatars/src/engine.ts; packages/avatars/src/fruits.tsx",
    generatedAt: new Date().toISOString(),
    runtime: "bun executing the package TypeScript sources directly",
  },
  algorithm: {
    fnvOffsetBasis: FNV_OFFSET,
    fnvPrime: FNV_PRIME,
    defaultSeed: "Winkfold",
    defaultPoolPacks: ["doodles", "blocks", "profiles"],
    paletteHashSuffix: "::wf-color",
    frameIdPrefix: "wf-<frameHash base36>",
    catalogCount: ALL.length,
    defaultPoolCount: ALL.filter((a) => ["doodles", "blocks", "profiles"].includes(a.pack)).length,
    fruitCount: FRUITS.length,
  },
  palettes: palettesMod.PALETTES,
  catalog: mainCatalog,
  fruitsCatalog,
  vectors,
  fullDefaultSvg: {
    input: fullOptions,
    avatarId: fullResolved.id,
    color: fullResolved.color,
    svg: core.renderAvatarSvg(fullOptions),
  },
};

await writeFile(
  path.join(root, "test/fixtures/goldens.json"),
  JSON.stringify(goldens, null, 2) + "\n",
  "utf8",
);
console.log(
  `wrote test/fixtures/goldens.json: ${vectors.length} vectors, ` +
    `${mainCatalog.length} catalog + ${fruitsCatalog.length} fruit avatars (@winkfold/avatars ${version})`,
);
