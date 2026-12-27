import {
  STEM_LENGTH, createRandom, drawBlade, pick, sprite, stemCanvas,
  type Clump, type FlowerArt, type FlowerSpecies, type Planting, type Random,
} from "./crayon";

const VARIETIES = [
  { name: "Pink Impression", petals: ["#f77fa6", "#ffb3c8", "#e85a8a"], back: "#cf3f73", ink: "#a02656", weight: 4 },
  { name: "Apricot Beauty", petals: ["#ff9f7a", "#ffc9a3", "#f47c5b"], back: "#dd6044", ink: "#a83c2a", weight: 3 },
  { name: "Purple Prince", petals: ["#a565d6", "#cd9bf0", "#8544b8"], back: "#6b329b", ink: "#4d2175", weight: 2 },
  { name: "Apeldoorn", petals: ["#ee4436", "#ff7a5c", "#cf2a28"], back: "#a81d22", ink: "#741018", weight: 2 },
  { name: "Strong Gold", petals: ["#ffcb3d", "#ffe58a", "#f5ad1b"], back: "#dd8d10", ink: "#a5610a", weight: 1 },
] as const;
const WEIGHTED = VARIETIES.flatMap((variety, index) => Array.from({ length: variety.weight }, () => index));
const GREENS = [
  ["#4f9a6c", "#83bf8b", "#2f7552"],
  ["#3f8a68", "#6fb088", "#24674e"],
  ["#66a873", "#9acb92", "#3f8259"],
] as const;

const HEAD = 120;
/** How far the petals spread in each drawing, from a tight bud to an open cup. */
const SPREADS = [0.13, 0.2, 0.29] as const;

/** A cup seen from the side: dark petals behind, one on each side, then one in front. */
function drawCup(ctx: CanvasRenderingContext2D, random: Random, varietyIndex: number, spread: number) {
  const { petals, back, ink } = VARIETIES[varietyIndex];
  const layers = [
    { turn: -spread * 0.6, length: 1.72, width: 0.72, colors: [back, petals[2]] },
    { turn: spread * 0.6, length: 1.76, width: 0.72, colors: [back, petals[2]] },
    { turn: -spread * 1.5, length: 1.7, width: 0.8, colors: [petals[2], petals[0]] },
    { turn: spread * 1.5, length: 1.66, width: 0.8, colors: [petals[2], petals[0]] },
    { turn: 0, length: 1.52, width: 0.94, colors: petals },
  ];
  ctx.translate(0, HEAD * 0.84);
  for (const { turn, length, width, colors } of layers) {
    ctx.save();
    ctx.rotate(turn + (random() - 0.5) * 0.07);
    drawBlade(ctx, random, HEAD * length * (0.96 + random() * 0.08), HEAD * width, colors, ink);
    ctx.restore();
  }
}

/** A smooth stem with two long leaves that wrap its base. */
function drawStem(ctx: CanvasRenderingContext2D, random: Random, greens: readonly string[]) {
  ctx.lineCap = "round";
  // Long strokes keep the stem smooth once the bed squashes it to height.
  for (let i = 0; i < 9; i++) {
    const x = i ? (random() - 0.5) * 8 : 0;
    const from = i ? random() * 0.5 : 0;
    const to = i ? from + 0.3 + random() * 0.3 : 1;
    ctx.strokeStyle = i ? pick(random, greens) : greens[0];
    ctx.lineWidth = i ? 2 + random() * 2 : 11;
    ctx.beginPath();
    ctx.moveTo(x, -STEM_LENGTH * from);
    ctx.lineTo(x * 0.8, -STEM_LENGTH * Math.min(1, to));
    ctx.stroke();
  }
  for (const side of [1, -1]) {
    ctx.save();
    ctx.translate(0, -STEM_LENGTH * 0.03);
    ctx.rotate(side * (0.2 + random() * 0.12));
    drawBlade(ctx, random, 150 + random() * 50, 40, greens, greens[2]);
    ctx.restore();
  }
}

function createArt(): FlowerArt {
  const random = createRandom(20261228);
  return {
    heads: VARIETIES.map((_, index) =>
      SPREADS.map((spread) => sprite(HEAD * 2.3, HEAD, (ctx) => drawCup(ctx, random, index, spread)))
    ),
    stems: GREENS.map((greens) => stemCanvas((ctx) => drawStem(ctx, random, greens))),
    clumps: GREENS.map((greens) =>
      sprite(280, 130, (ctx) => {
        for (let i = 0; i < 7; i++) {
          ctx.save();
          ctx.rotate((((i * 3) % 7) - 3) * 0.24 + (random() - 0.5) * 0.14);
          drawBlade(ctx, random, 98 + random() * 36, 32 + random() * 10, greens, greens[2]);
          ctx.restore();
        }
      })
    ),
    petals: VARIETIES.map((variety) =>
      sprite(96, 40, (ctx) => {
        ctx.translate(0, 36);
        drawBlade(ctx, random, 70, 44, variety.petals, variety.ink);
      })
    ),
  };
}

/** Tulips are planted in drifts, so neighbours usually share a colour. */
function plant(width: number, height: number) {
  const random = createRandom(17);
  const flowers: Planting[] = [];
  const clumps: Clump[] = [];
  let variety = 0;
  for (let x = 2; x < width + 8; x += 10 + random() * 15) {
    if (random() < 0.3) variety = pick(random, WEIGHTED);
    const wave = 0.5 + 0.3 * Math.sin(x / 96 + 0.6) + 0.2 * Math.sin(x / 41);
    const radius = 13 + random() * 5 + wave * 4;
    const stem = Math.min(height - radius, height * (0.3 + 0.28 * wave + 0.3 * random()));
    flowers.push({
      x, y: height - stem, radius, variety, variant: Math.floor(random() * SPREADS.length),
      stem: Math.floor(random() * GREENS.length), rest: (random() - 0.5) * 0.16, tilt: (random() - 0.5) * 0.2,
    });
  }
  for (let x = 0; x < width + 20; x += 13 + random() * 9) {
    clumps.push({
      x, y: height + 4, size: 26 + random() * 16, kind: Math.floor(random() * GREENS.length), tilt: (random() - 0.5) * 0.3,
    });
  }
  return { flowers: flowers.sort((a, b) => a.y - b.y), clumps };
}

export const TULIPS: FlowerSpecies = { varieties: VARIETIES, stemScale: 1 / 62, reach: 0.66, createArt, plant };
