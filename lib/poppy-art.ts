import {
  STEM_LENGTH, createRandom, drawBlade, pick, sprite, stemCanvas, trace,
  type Clump, type FlowerArt, type FlowerSpecies, type Planting, type Point, type Random,
} from "./crayon";

const VARIETIES = [
  { name: "Beauty of Livermere", petals: ["#e8322b", "#ff6a4d", "#c41f22"], heart: "#1d0d10", stamen: "#24141c", ink: "#7d1016", weight: 4 },
  { name: "Wonderland Orange", petals: ["#ff8a1f", "#ffb04d", "#ef6a12"], heart: "#ffcf3a", stamen: "#ffe27a", ink: "#b8460c", weight: 3 },
  { name: "Champagne Bubbles", petals: ["#ff8fa6", "#ffc0cc", "#f06a8a"], heart: "#ffd86b", stamen: "#ffe9a0", ink: "#c2456a", weight: 2 },
  { name: "Pacino", petals: ["#ffd43b", "#ffe98a", "#f5b81c"], heart: "#f59a12", stamen: "#fff2b8", ink: "#b8770a", weight: 2 },
  { name: "Patty's Plum", petals: ["#9a4f86", "#c07aa9", "#7a3569"], heart: "#3a1530", stamen: "#2a1424", ink: "#55224a", weight: 1 },
] as const;
const WEIGHTED = VARIETIES.flatMap((variety, index) => Array.from({ length: variety.weight }, () => index));
const GREENS = [
  ["#6f9a6a", "#9dbf8a", "#4b7653"],
  ["#5f8f6a", "#8fb592", "#3e6b55"],
  ["#7aa476", "#a9c99a", "#557f5c"],
] as const;

const HEAD = 140;
/** Open face on, open and tipped back, then a nodding bud. */
const SQUASH = [1, 0.66] as const;
const BUD = SQUASH.length;

/** A broad poppy petal fanning up from the origin, with a crumpled rim and a coloured heart. */
function drawPetal(ctx: CanvasRenderingContext2D, random: Random, length: number, half: number, colors: readonly string[], ink: string, heart?: string) {
  const rim: Point[] = [[0, 0]];
  const phase = random() * 6.28;
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const angle = -half + 2 * half * t;
    const crumple = 1 + 0.05 * Math.sin(t * Math.PI * 5 + phase) + (random() - 0.5) * 0.04;
    const r = length * (0.35 + 0.65 * Math.pow(Math.sin(Math.PI * t), 0.35)) * crumple;
    rim.push([Math.sin(angle) * r, -Math.cos(angle) * r]);
  }
  const shape = trace(rim);
  ctx.save();
  ctx.fillStyle = colors[0];
  ctx.fill(shape);
  ctx.clip(shape);
  ctx.lineCap = "round";
  const stroke = (color: string, width: number, angle: number, from: number, to: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(Math.sin(angle) * from, -Math.cos(angle) * from);
    ctx.lineTo(Math.sin(angle) * to, -Math.cos(angle) * to);
    ctx.stroke();
  };
  for (let i = 0; i < 18; i++) {
    const from = random() * 0.55 * length;
    stroke(pick(random, colors), length * (0.04 + random() * 0.06), (random() - 0.5) * 2 * half, from, from + length * (0.25 + random() * 0.4));
  }
  if (heart) {
    for (let i = 0; i < 16; i++) {
      stroke(heart, length * (0.07 + random() * 0.05), (random() - 0.5) * 1.8 * half, 0, length * (0.26 + random() * 0.16));
    }
  }
  for (let i = 0; i < 4; i++) {
    const from = length * (0.2 + random() * 0.3);
    stroke(ink, length * 0.018, (random() - 0.5) * 1.6 * half, from, from + length * (0.2 + random() * 0.25));
  }
  ctx.restore();
}

/** Two rings of petals around a ring of stamens and the ribbed seed pod. */
function drawFace(ctx: CanvasRenderingContext2D, random: Random, varietyIndex: number, squash: number) {
  const { petals, heart, stamen, ink } = VARIETIES[varietyIndex];
  ctx.scale(1, squash);
  const spin = random() * Math.PI;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate(spin + (i * Math.PI) / 2 + (random() - 0.5) * 0.2);
    drawPetal(ctx, random, HEAD * (0.94 + random() * 0.1), 0.95, [petals[2], petals[0], petals[2]], ink, heart);
    ctx.restore();
  }
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate(spin + Math.PI / 4 + (i * Math.PI * 2) / 3 + (random() - 0.5) * 0.3);
    drawPetal(ctx, random, HEAD * (0.7 + random() * 0.1), 0.8, petals, ink, heart);
    ctx.restore();
  }
  ctx.lineCap = "round";
  ctx.strokeStyle = stamen;
  ctx.fillStyle = stamen;
  for (let i = 0; i < 54; i++) {
    const angle = (i / 54) * Math.PI * 2 + (random() - 0.5) * 0.08;
    const reach = HEAD * (0.23 + random() * 0.07);
    ctx.lineWidth = HEAD * 0.016;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * HEAD * 0.14, Math.sin(angle) * HEAD * 0.14);
    ctx.lineTo(Math.cos(angle) * reach, Math.sin(angle) * reach);
    ctx.stroke();
    ctx.fillRect(Math.cos(angle) * reach - HEAD * 0.018, Math.sin(angle) * reach - HEAD * 0.018, HEAD * 0.036, HEAD * 0.036);
  }
  const pod: Point[] = Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 40) * Math.PI * 2;
    const r = HEAD * (0.14 + (random() - 0.5) * 0.012);
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });
  ctx.fillStyle = "#a8c06e";
  ctx.fill(trace(pod));
  ctx.strokeStyle = "#3d2b3f";
  ctx.lineWidth = HEAD * 0.022;
  const rays = 7 + Math.floor(random() * 3);
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2 + spin;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * HEAD * 0.12, Math.sin(angle) * HEAD * 0.12);
    ctx.stroke();
  }
}

/** A hairy bud hanging from a crooked neck, with a slit of colour where it is about to open. */
function drawBud(ctx: CanvasRenderingContext2D, random: Random, varietyIndex: number) {
  const { petals } = VARIETIES[varietyIndex];
  const greens = GREENS[1];
  ctx.lineCap = "round";
  ctx.strokeStyle = greens[0];
  ctx.lineWidth = HEAD * 0.13;
  ctx.beginPath();
  ctx.moveTo(0, HEAD * 0.2);
  ctx.quadraticCurveTo(0, -HEAD * 0.55, HEAD * 0.36, -HEAD * 0.42);
  ctx.stroke();
  ctx.save();
  ctx.translate(HEAD * 0.44, -HEAD * 0.42);
  ctx.rotate(Math.PI - 0.25);
  drawBlade(ctx, random, HEAD * 0.66, HEAD * 0.4, greens, greens[2]);
  ctx.strokeStyle = petals[0];
  ctx.lineWidth = HEAD * 0.05;
  ctx.beginPath();
  ctx.moveTo(HEAD * 0.02, -HEAD * 0.16);
  ctx.quadraticCurveTo(HEAD * 0.06, -HEAD * 0.4, HEAD * 0.01, -HEAD * 0.58);
  ctx.stroke();
  ctx.restore();
}

/** A thin, wiry stem. Poppies keep their leaves at the base. */
function drawStem(ctx: CanvasRenderingContext2D, random: Random, greens: readonly string[]) {
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const x = i ? (random() - 0.5) * 5 : 0;
    const from = i ? random() * 0.5 : 0;
    const to = i ? from + 0.3 + random() * 0.3 : 1;
    ctx.strokeStyle = i ? pick(random, greens) : greens[0];
    ctx.lineWidth = i ? 1.5 + random() * 1.5 : 8;
    ctx.beginPath();
    ctx.moveTo(x, -STEM_LENGTH * from);
    ctx.lineTo(x * 0.8, -STEM_LENGTH * Math.min(1, to));
    ctx.stroke();
  }
}

/** A grey-green leaf cut into lobes down both sides. */
function drawLeaf(ctx: CanvasRenderingContext2D, random: Random, length: number, greens: readonly string[]) {
  for (let j = 1; j <= 3; j++) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(0, -length * (0.12 + 0.2 * j));
      ctx.rotate(side * (0.85 + random() * 0.25));
      drawBlade(ctx, random, length * (0.34 - 0.06 * j), 15, greens, greens[2]);
      ctx.restore();
    }
  }
  drawBlade(ctx, random, length, 24, greens, greens[2]);
}

function createArt(): FlowerArt {
  const random = createRandom(20261230);
  return {
    heads: VARIETIES.map((_, index) => [
      ...SQUASH.map((squash) => sprite(HEAD * 2.2, HEAD, (ctx) => drawFace(ctx, random, index, squash))),
      sprite(HEAD * 2.2, HEAD, (ctx) => drawBud(ctx, random, index)),
    ]),
    stems: GREENS.map((greens) => stemCanvas((ctx) => drawStem(ctx, random, greens))),
    clumps: GREENS.map((greens) =>
      sprite(280, 130, (ctx) => {
        for (let i = 0; i < 7; i++) {
          ctx.save();
          ctx.rotate((((i * 3) % 7) - 3) * 0.3 + (random() - 0.5) * 0.14);
          drawLeaf(ctx, random, 92 + random() * 34, greens);
          ctx.restore();
        }
      })
    ),
    petals: VARIETIES.map((variety) =>
      sprite(96, 40, (ctx) => {
        ctx.translate(0, 30);
        drawPetal(ctx, random, 60, 0.8, variety.petals, variety.ink);
      })
    ),
  };
}

/** Poppies self-seed into loose mixed drifts, leaning every which way on long stems. */
function plant(width: number, height: number) {
  const random = createRandom(29);
  const flowers: Planting[] = [];
  for (let x = 3; x < width + 6; x += 9 + random() * 16) {
    const wave = 0.5 + 0.3 * Math.sin(x / 91 + 0.3) + 0.2 * Math.sin(x / 39);
    if (random() > 0.5 + wave * 0.6) continue;
    const bud = random() < 0.16;
    const radius = (bud ? 12 : 11 + random() * 7) + wave * 4;
    const stem = Math.min(height - radius, height * (0.3 + 0.3 * wave + 0.34 * random()));
    flowers.push({
      x, y: height - stem, radius, variety: pick(random, WEIGHTED),
      variant: bud ? BUD : Math.floor(random() * SQUASH.length),
      stem: Math.floor(random() * GREENS.length), rest: (random() - 0.5) * 0.26, tilt: (random() - 0.5) * 0.4,
    });
  }
  const clumps: Clump[] = [];
  for (let x = 0; x < width + 20; x += 14 + random() * 10) {
    clumps.push({ x, y: height + 4, size: 24 + random() * 14, kind: Math.floor(random() * GREENS.length), tilt: (random() - 0.5) * 0.4 });
  }
  return { flowers: flowers.sort((a, b) => a.y - b.y), clumps };
}

export const POPPIES: FlowerSpecies = { varieties: VARIETIES, stemScale: 1 / 60, reach: 1, createArt, plant };
