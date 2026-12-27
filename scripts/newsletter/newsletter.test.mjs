import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Resvg } from "@resvg/resvg-js";
import * as newsletter from "./generate.mjs";

const root = new URL("../../", import.meta.url);
const catalog = JSON.parse(readFileSync(new URL("packages/avatars/catalog.json", root), "utf8"));
const changelog = readFileSync(new URL("CHANGELOG.md", root), "utf8");
const issues = JSON.parse(readFileSync(new URL("content/updates.json", root), "utf8"));
const planets = issues.find(issue => issue.version === "2.7.0");
const teams = issues.find(issue => issue.version === "2.6.0");

function checkIssue(issue) {
  assert.match(issue.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.match(issue.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(issue.href, /^\/(?!\/)/);
  assert.ok(["pack", "release", "roundup"].includes(issue.kind));
  assert.equal(typeof issue.newsletter, "boolean");
  if (issue.version !== undefined) assert.match(issue.version, /^\d+\.\d+\.\d+$/);
  assert.ok(Array.isArray(issue.highlights));
  for (const text of [issue.title, issue.summary, issue.cta, ...issue.highlights]) {
    assert.ok(text.trim());
  }
  assert.ok(Array.isArray(issue.avatars) && issue.avatars.length);
  for (const id of issue.avatars) assert.ok(catalog.some(entry => entry.id === id), id);
}

test("Planets is the first newsletter and team assignments stay a dated archive entry", () => {
  assert.equal(new Set(issues.map(issue => issue.slug)).size, issues.length);
  for (const issue of issues) checkIssue(issue);
  for (const [version, sent] of [["2.7.0", true], ["2.6.0", false]]) {
    const issue = issues.find(entry => entry.version === version);
    assert.ok(issue, version);
    assert.equal(issue.newsletter, sent);
    assert.ok(changelog.includes(`## [${version}] - ${issue.date}`));
  }
  assert.equal(planets.href, "/library/planets");
  assert.ok(planets.avatars.every(id => id.startsWith("planets/")));
});

const previousCatalog = catalog.filter(entry => entry.pack !== "planets");
function release(version, previous = catalog) {
  const notes = `## [2.10.0] - 2027-03-01
- Not this one.

## [${version}] - 2027-01-05
### Added
- New **clouds** for \`Avatar\`.
- Pick a [shape](/docs) for each face.
### Fixed
- Clearer edges.

${changelog}`;
  return { version, changelog: notes.replaceAll("\n", "\r\n"), catalog, previousCatalog: previous };
}

const { generateIssue } = newsletter;

test("pack, release and roundup emails end with the supplied banner and have one tracked internal CTA", () => {
  assert.equal(typeof newsletter.renderEmail, "function");
  const roundup = { ...teams, kind: "roundup", version: undefined, href: "/library?view=all#faces" };
  for (const issue of [planets, teams, roundup]) {
    const { subject, previewText, lmx } = newsletter.renderEmail(issue, "https://images.example/banner.png");
    assert.ok(subject.includes(issue.title));
    assert.equal(previewText, issue.summary);
    assert.match(lmx, /The Winkfold Post/);
    // Loops sets headings in a medium weight unless the text is strong.
    assert.match(lmx, /<H1 [^>]*><Strong>[^<]+<\/Strong><\/H1>/);
    assert.equal(lmx.match(/<Image /g).length, 1);
    assert.match(lmx, /<Image src="https:\/\/images.example\/banner.png" [^>]*width="600" \/>$/);
    assert.equal(lmx.match(/<ListItem /g).length, issue.highlights.length);
    assert.doesNotMatch(lmx, /blockColor/);
    assert.doesNotMatch(newsletter.renderEmail({ ...issue, highlights: [] }, "https://images.example/banner.png").lmx, /<Section|<UnorderedList/);
    assert.doesNotMatch(lmx, /align="center"/);
    assert.doesNotMatch(lmx, /unsubscribe|undefined|<html/i);
    const buttons = [...lmx.matchAll(/<Button href="([^"]+)"[^>]*>/g)];
    assert.equal(buttons.length, 1);
    const url = new URL(buttons[0][1].replaceAll("&amp;", "&"));
    const expected = new URL(issue.href, "https://winkfold.dev");
    assert.equal(url.origin, expected.origin);
    assert.equal(url.pathname, expected.pathname);
    assert.equal(url.hash, expected.hash);
    assert.equal(url.searchParams.get("view"), expected.searchParams.get("view"));
    assert.equal(url.searchParams.get("utm_medium"), "email");
    assert.ok(url.searchParams.get("utm_source"));
    assert.equal(url.searchParams.get("utm_campaign"), issue.slug);
  }
});

test("LMX escapes text and attributes without encoding the plain-text subject and preview", () => {
  assert.equal(typeof newsletter.renderEmail, "function");
  const issue = { ...planets, title: 'A & "B"', summary: "<Avatar> & friends", highlights: ["It's > 5"], cta: "See <all>" };
  const { subject, previewText, lmx } = newsletter.renderEmail(issue, 'https://images.example/x?a=1&b="2"');
  assert.ok(subject.includes(issue.title));
  assert.equal(previewText, issue.summary);
  assert.ok(lmx.includes("A &amp; &quot;B&quot;"));
  assert.ok(lmx.includes("&lt;Avatar&gt; &amp; friends"));
  assert.ok(lmx.includes("It&apos;s &gt; 5"));
  assert.ok(lmx.includes("See &lt;all&gt;"));
  assert.ok(lmx.includes("?a=1&amp;b=&quot;2&quot;"));
  assert.doesNotMatch(lmx, /&(?!amp;|quot;|lt;|gt;|apos;)/);
  assert.throws(() => newsletter.renderEmail({ ...issue, href: "//elsewhere.example" }, "https://images.example/x"));
});

test("every pack and a mixed release gather whole faces along the bottom of the banner", async () => {
  const packs = [...new Set(catalog.map(entry => entry.pack))];
  const casts = packs.map(pack => [catalog.find(entry => entry.pack === pack).id]);
  casts.push(["planets/opal", "bauhaus/cuppa", "stamps/wink"]);
  await Promise.all(casts.map(async avatars => {
    const png = await newsletter.renderBanner({ avatars });
    assert.ok(Buffer.isBuffer(png));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    const [width, height] = [png.readUInt32BE(16), png.readUInt32BE(20)];
    assert.deepEqual([width, height], [1200, 440]);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><image width="${width}" height="${height}" href="data:image/png;base64,${png.toString("base64")}"/></svg>`;
    const { pixels } = new Resvg(svg).render();
    const alpha = (x, y) => pixels[(y * width + x) * 4 + 3];
    // The ground is transparent and nothing is cut off at the image edge.
    for (let x = 0; x < width; x++) assert.ok(!alpha(x, 0) && !alpha(x, height - 1), `${avatars} is cropped`);
    for (let y = 0; y < height; y++) assert.ok(!alpha(0, y) && !alpha(width - 1, y), `${avatars} is cropped`);
    // The crowd spans the full width without a wide gap.
    for (let from = 0; from < width; from += 200) {
      let painted = 0;
      for (let x = from; x < from + 200; x += 4) for (let y = 240; y < height; y += 4) if (alpha(x, y)) painted++;
      assert.ok(painted > 500, `${avatars} leaves a gap at ${from}`);
    }
  }));
  await assert.rejects(newsletter.renderBanner({ avatars: [] }));
});

test("historical versions and prereleases are excluded even when a pack appeared", () => {
  for (const version of ["1.10.0", "2.6.0", "2.7.0", "2.8.0-beta.1", "3.0.0-rc.2"]) {
    assert.equal(generateIssue(release(version, previousCatalog)), null, version);
  }
});

test("a patch needs a new pack, not just new faces in an existing pack", () => {
  assert.equal(generateIssue(release("2.7.1", catalog.slice(0, -1))), null);
  const issue = generateIssue(release("2.7.1", previousCatalog));
  checkIssue(issue);
  assert.equal(issue.kind, "pack");
  assert.match(issue.title, /Planets/);
  assert.equal(issue.href, "/library/planets");
  assert.equal(issue.newsletter, true);
  assert.ok(issue.avatars.every(id => id.startsWith("planets/")));
  assert.match(issue.summary, /New clouds/);
});

test("one issue showcases both new packs when they ship together", () => {
  const before = catalog.filter(entry => !["planets", "bauhaus"].includes(entry.pack));
  const issue = generateIssue(release("2.8.0", before));
  assert.equal(issue.kind, "pack");
  assert.equal(issue.href, "/library");
  assert.deepEqual(new Set(issue.avatars.map(id => id.split("/")[0])), new Set(["planets", "bauhaus"]));
});

test("minor and major releases use only their own dated changelog section", () => {
  for (const version of ["2.8.0", "2.11.0", "3.0.0"]) {
    const issue = generateIssue(release(version));
    checkIssue(issue);
    assert.equal(issue.kind, "release");
    assert.equal(issue.version, version);
    assert.equal(issue.date, "2027-01-05");
    assert.equal(issue.newsletter, true);
    assert.equal(issue.summary, "New clouds for Avatar.");
    assert.deepEqual(issue.highlights, ["Pick a shape for each face.", "Clearer edges."]);
  }
  assert.equal(generateIssue({ ...release("2.8.0"), changelog: "## [2.7.0] - 2026-12-26\n- Earlier release." }), null);
  assert.equal(generateIssue({ ...release("2.8.0"), changelog: "## [2.8.0] - 2027-01-05\n### Added\n" }), null);
});
