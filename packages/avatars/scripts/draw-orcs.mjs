// Draw the orcs and add them to the catalog. Run `npm run build` afterwards.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { motionCss } from "./orcs/kit.mjs";
import { CLAN } from "./orcs/clan.mjs";

const pkgDir = fileURLToPath(new URL("..", import.meta.url));
const catalogPath = path.join(pkgDir, "catalog.json");

/** An edge and its fill repeat one outline, so write each outline once. */
function shareOutlines(art, ref) {
  const uses = new Map();
  for (const [, d] of art.matchAll(/<path d="([^"]+)"/g)) uses.set(d, (uses.get(d) ?? 0) + 1);
  const ids = new Map([...uses].filter(([, count]) => count > 1).map(([d], i) => [d, `${ref}-${i + 1}`]));
  return {
    defs: Array.from(ids, ([d, id]) => `<path id="${id}" d="${d}"/>`).join(""),
    body: art.replace(/<path d="([^"]+)"/g, (tag, d) => ids.has(d) ? `<use href="#${ids.get(d)}"` : tag),
  };
}

function draw(orc, animated) {
  const { slug, name, skin, edge, time, motion, frame: [middle, scale] = [44, 1.144] } = orc;
  const layer = art => art?.(skin, edge, `wf-orcs-${slug}`) ?? "";
  const style = animated ? `\n  <style>\n${motionCss(slug, time, motion)}\n  </style>` : "";
  const art = [layer(orc.head), `<g data-part="face">${layer(orc.face)}</g>`, layer(orc.front)].join("\n      ");
  const { defs, body } = shareOutlines(art, `wf-orcs-${slug}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" data-avatar="orcs-${slug}" data-skin="${skin}" data-edge="${edge}" data-frame="translate(${+(50 - 50 * scale).toFixed(2)} ${+(50 - middle * scale).toFixed(2)}) scale(${scale})">
  <title>${name}</title>${style}
  <defs>${defs}</defs>
  <g transform="translate(6 6.5) scale(0.88)">
    <g data-part="body">
      ${body}
    </g>
  </g>
</svg>
`;
}

for (const kind of ["animated", "still"]) {
  const dir = path.join(pkgDir, "assets", "orcs", kind);
  await mkdir(dir, { recursive: true });
  await Promise.all(CLAN.map(orc => writeFile(path.join(dir, `${orc.slug}.svg`), draw(orc, kind === "animated"))));
}

const catalog = JSON.parse(await readFile(catalogPath, "utf8")).filter(({ pack }) => pack !== "orcs");
const taken = new Set(catalog.map(({ slug }) => slug));
for (const { slug, name, skin } of CLAN) {
  if (taken.has(slug)) throw new Error(`Another pack already uses the slug ${slug}`);
  taken.add(slug);
  catalog.push({
    id: `orcs/${slug}`, pack: "orcs", name,
    src: `/art/orcs/animated/${slug}.svg`, still: `/art/orcs/still/${slug}.svg`,
    slug, defaultBg: skin,
  });
}
await writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Drew ${CLAN.length} orcs`);
