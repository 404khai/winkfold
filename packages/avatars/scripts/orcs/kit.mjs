// The orc kit. An orc is a few flat shapes on a 100-unit canvas: one silhouette with a
// darker edge that drops to the lower right, plain ivory tusks and big eyes.
export const INK = "#18161B";
export const WHITE = "#FFFFFF";
export const IVORY = "#FFF3D6";
export const RED = "#F7334A";
export const YELLOW = "#FFD633";
export const ORANGE = "#FF8A0F";

const round = value => +value.toFixed(1);

export const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
export const line = (d, width, color = INK) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const dot = (x, y, r, fill) => `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" fill="${fill}"/>`;
export const oval = (x, y, rx, ry, fill) =>
  `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(rx)}" ry="${round(ry)}" fill="${fill}"/>`;
export const part = (name, ...art) => `<g data-part="${name}">${art.join("")}</g>`;

/** Draw the right side once and mirror it to the left. */
const both = art => `${art}<g transform="translate(100 0) scale(-1 1)">${art}</g>`;
/** Two mirrored ears that move on their own but stay part of the silhouette. */
export const ears = d => ({ d, wrap: art => both(part("ear", art)) });
/** A shape that moves on its own but stays part of the silhouette. */
export const limb = (name, d) => ({ d, wrap: art => part(name, art) });

/** Cut shapes from one card: their edges sit behind all their fills, so they read as one silhouette. */
export const cut = (fill, edge, ...shapes) => card(fill, edge, "translate(.6 1.6)", 4.6, shapes);
/** The head. Framed shapes drop its edge, so the skin runs all the way to the frame. */
export const head = (skin, edge, ...shapes) => cut(skin, edge, ...shapes).replace("<g ", '<g data-edge="head" ');
function card(fill, edge, drop, width, shapes) {
  const art = shapes.map(shape => typeof shape === "string" ? `<path d="${shape}"/>` : shape.wrap(`<path d="${shape.d}"/>`)).join("");
  return `<g transform="${drop}" fill="${edge}" stroke="${edge}" stroke-width="${width}" stroke-linejoin="round">${art}</g><g fill="${fill}">${art}</g>`;
}

/** Mirror the right half of a shape: start and end on the center line. */
export function mirror(y, ...segments) {
  const points = [[50, y], ...segments.flatMap(([a, b, c, d, e, f]) => [[a, b], [c, d], [e, f]])];
  const curve = list => list.map(point => point.join(" "))
    .reduce((out, point, i) => out + (i % 3 ? " " : "C") + point, "");
  const back = points.map(([x, py]) => [round(100 - x), py]).reverse();
  return `M50 ${y}${curve(points.slice(1))}${curve(back.slice(1))}Z`;
}

/** One fat tusk on the lip at (x, y). `side` is the side it bulges to: 1 right, -1 left. */
export function tusk(x, y, width, height, side = 1) {
  const p = (dx, up) => `${round(x + side * dx * width)} ${round(y - height * up)}`;
  return `M${p(-0.5, -0.12)}C${p(-0.5, 0.35)} ${p(-0.42, 0.7)} ${p(-0.14, 0.97)}Q${p(0, 1.04)} ${p(0.12, 0.95)}C${p(0.6, 0.72)} ${p(0.72, 0.3)} ${p(0.5, -0.12)}Z`;
}
export const tusks = (edge, ...list) => part("tusks", cut(IVORY, edge, ...list));

/** The underbite: tusks tucked behind a jaw of the same card as the head, with a firmer line along the lip. */
export const jaw = (skin, edge, d, ...list) => part("jaw", tusks(edge, ...list), card(skin, edge, "translate(.5 .9)", 6, [d]).replace("<g ", '<g data-edge="jaw" '));
/** Trim a strap to the head. Framed shapes let it run on to the frame. */
export const strap = (ref, d, art) => `<clipPath id="${ref}-head"><path d="${d}"/></clipPath><g clip-path="url(#${ref}-head)">${art}</g>`;
/** An open mouth with teeth rooted in it: the clip trims them, and a tongue, along its lip. */
export const gape = (ref, d, list, tongue = "") =>
  `${path(d, INK)}<clipPath id="${ref}-lip"><path d="${d}"/></clipPath><g clip-path="url(#${ref}-lip)">${tongue}${part("tusks", ...list.map(tooth => path(tooth, IVORY)))}</g>`;
/** A closed smile with tusks standing on it. The clip trims their roots along the lip. */
export const grin = (ref, d, ...art) =>
  `<clipPath id="${ref}-lip"><path d="${d}L120 -20H-20Z"/></clipPath><g clip-path="url(#${ref}-lip)">${part("tusks", ...art)}</g>${line(d, 4.8)}`;

/** How far a lid reaches past the white, so no pale rim shows around it. */
const LAP = 1.2;
const edgeAt = (points, x) => {
  const i = points.findIndex(point => point[0] >= x), [x1, y1] = points[i - 1], [x2, y2] = points[i];
  return y1 + (y2 - y1) * (x - x1) / (x2 - x1);
};

/**
 * Eyes as [x, y, rx, ry, pupil, dx, dy]. `lids` is the lower edge of a lid in the skin color,
 * as points from x = 0 to x = 100, so a slanted lid makes a scowl without another line.
 * The lid stops at the eyes' own box, which keeps a blink centered on them.
 */
export function eyes(ref, list, { lids, color, white = WHITE, name = "" } = {}) {
  const art = list.map(([x, y, rx, ry]) => oval(x, y, rx, ry, white)).join("")
    + part(`gaze${name}`, ...list.map(([x, y, , , pupil, dx = 0, dy = 0]) => dot(x + dx, y + dy, pupil, INK)));
  if (!lids) return part(`eyes${name}`, art);
  const id = `${ref}-lids${name}`;
  const left = Math.min(...list.map(([x, , rx]) => x - rx)) - LAP, right = Math.max(...list.map(([x, , rx]) => x + rx)) + LAP;
  const top = Math.min(...list.map(([, y, , ry]) => y - ry)) - LAP;
  const edge = [[left, edgeAt(lids, left)], ...lids.filter(([x]) => x > left && x < right), [right, edgeAt(lids, right)]];
  const lid = `M${round(left)} ${round(top)}H${round(right)}${edge.reverse().map(([x, y]) => `L${round(x)} ${round(y)}`).join("")}Z`;
  return part(`eyes${name}`, art, `<clipPath id="${id}">${list.map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx + LAP}" ry="${ry + LAP}"/>`).join("")}</clipPath>`,
    `<g clip-path="url(#${id})">${path(lid, color)}</g>`);
}

const ease = "cubic-bezier(.37,0,.22,1)";

/** Turn { part: "0%{...}" } into scoped rules. A part can set its own time and pivot. */
export function motionCss(slug, time, parts) {
  const scope = `[data-avatar="orcs-${slug}"]`;
  const rules = Object.entries(parts).map(([name, value]) => {
    const { frames, pivot = "center", speed = time } = typeof value === "string" ? { frames: value } : value;
    const id = `orcs-${slug}-${name}`;
    return `      ${scope} [data-part="${name}"] { transform-box:fill-box; transform-origin:${pivot}; animation:${id} ${speed}s ${ease} infinite }
      @keyframes ${id} { ${frames.replace(/\s+/g, " ").trim()} }`;
  });
  return `    @media (prefers-reduced-motion:no-preference) {\n${rules.join("\n")}\n    }`;
}

/** Hold still, then move: pose({ "20%,40%": "rotate(4deg)" }, 10, 60) rests until 10% and again from 60%. */
export const pose = (stops, from, to) =>
  `0%,${from}%,${to}%,100%{transform:none}${Object.entries(stops).map(([at, transform]) => `${at}{transform:${transform}}`).join("")}`;

/** Blink at each given percent of the loop. */
export const blink = (...stops) => {
  const open = [0, ...stops.flatMap(at => [at - 2, at + 2.5]), 100].map(at => `${at}%`).join(",");
  return `${open}{transform:none}${stops.map(at => `${at}%`).join(",")}{transform:scaleY(.08)}`;
};
