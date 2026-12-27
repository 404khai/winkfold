import { readFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";

// Center x/y, size and tilt. The lead avatar sits in front of its neighbors.
const layouts = {
  1: [[600, 300, 450, 0]],
  2: [[384, 330, 388, -8], [816, 270, 388, 8]],
  3: [[600, 300, 426, 0], [218, 350, 302, -10], [982, 250, 302, 10]],
};

async function avatarImage(id, [cx, cy, size, tilt]) {
  if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(id)) throw new Error(`Invalid avatar ID: ${id}`);
  const [pack, slug] = id.split("/");
  const file = new URL(`../../packages/avatars/assets/${pack}/still/${slug}.svg`, import.meta.url);
  // Rasterize each source independently so its filters, clip paths and JPEGs stay local.
  const image = new Resvg(await readFile(file), {
    fitTo: { mode: "width", value: size }, font: { loadSystemFonts: false },
  }).render().asPng();
  return `<image x="${cx - size / 2}" y="${cy - size / 2}" width="${size}" height="${size}"
    transform="rotate(${tilt} ${cx} ${cy})" href="data:image/png;base64,${image.toString("base64")}"/>`;
}

export async function renderBanner(issue) {
  const ids = issue.avatars.slice(0, 3);
  if (!ids.length) throw new Error("A banner needs at least one avatar");
  const images = await Promise.all(ids.map((id, i) => avatarImage(id, layouts[ids.length][i])));
  const night = ids.every(id => id.startsWith("planets/"));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600" viewBox="0 0 1200 600">
    <defs>
      <radialGradient id="sky" r="68%">
        <stop stop-color="${night ? "#43306e" : "#fff5e1"}"/>
        <stop offset="1" stop-color="${night ? "#110e29" : "#e3deff"}"/>
      </radialGradient>
      <path id="star" d="M0 -22 Q2 -2 19 0 Q2 2 0 22 Q-2 2 -19 0 Q-2 -2 0 -22Z"/>
    </defs>
    <rect width="1200" height="600" fill="url(#sky)"/>
    <g fill="none" stroke="${night ? "#c0b1ff" : "#9984e6"}" opacity=".46" stroke-width="2" transform="rotate(-9 600 300)">
      <ellipse cx="600" cy="300" rx="672" ry="210"/>
      <ellipse cx="600" cy="300" rx="800" ry="253"/>
    </g>
    <g fill="${night ? "#ffdd9b" : "#775cd7"}">
      <use href="#star" x="146" y="100"/><use href="#star" x="1040" y="504"/>
      <use href="#star" transform="translate(324 140) scale(.55)"/>
      <use href="#star" transform="translate(876 460) scale(.55)"/>
      <circle cx="198" cy="71" r="5"/><circle cx="1094" cy="463" r="5"/>
    </g>
    ${images.reverse().join("\n")}
  </svg>`;
  return new Resvg(svg, { font: { loadSystemFonts: false } }).render().asPng();
}
