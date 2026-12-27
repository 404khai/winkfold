function releaseNotes(changelog, version) {
  const section = changelog.split(/^## /m).find(text => text.startsWith(`[${version}] - `));
  if (!section) return null;
  const [heading, ...lines] = section.split(/\r?\n/);
  const date = heading.match(/ - (\d{4}-\d{2}-\d{2})\s*$/)?.[1];
  const notes = lines
    .filter(line => /^[-*] /.test(line))
    .map(line => line.slice(2).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/`|\*\*/g, "").trim())
    .filter(Boolean);
  if (!date || !notes.length) return null;
  return { date, summary: notes[0], highlights: notes.slice(1, 4) };
}

export function generateIssue({ version, changelog, catalog, previousCatalog }) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) return null;
  const [major, minor, patch] = version.split(".").map(Number);
  if (major < 2 || (major === 2 && (minor < 7 || (minor === 7 && patch === 0)))) return null;

  // A missing baseline isn't evidence of a new pack.
  const oldPacks = new Set((previousCatalog ?? catalog).map(entry => entry.pack));
  const added = catalog.filter(entry => !oldPacks.has(entry.pack));
  if (!catalog.length || (patch && !added.length)) return null;
  const notes = releaseNotes(changelog, version);
  if (!notes) return null;

  const packs = [...new Set(added.map(entry => entry.pack))];
  const names = packs.map(pack => pack.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" "));
  const singlePack = packs.length === 1;
  const samples = added.length ? added : catalog;
  // Show one face per pack before filling any remaining slots.
  const groups = [...Map.groupBy(samples, entry => entry.pack).values()];
  const faces = [...groups.map(group => group[0]), ...groups.flatMap(group => group.slice(1))];
  return {
    slug: `winkfold-${version.replaceAll(".", "-")}`,
    version,
    ...notes,
    kind: added.length ? "pack" : "release",
    title: added.length ? `Meet ${names.join(" & ")}` : `What’s new in Winkfold ${version}`,
    avatars: faces.slice(0, 3).map(entry => entry.id),
    href: singlePack ? `/library/${packs[0]}` : "/library",
    cta: singlePack ? `Explore ${names[0]}` : "Browse the library",
    newsletter: true,
  };
}

function xml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

export function renderEmail(issue, imageUrl) {
  const site = "https://winkfold.dev";
  const url = new URL(issue.href, site);
  if (!issue.href.startsWith("/") || issue.href.startsWith("//") || url.origin !== site) {
    throw new Error("Expected an internal Winkfold path");
  }
  url.searchParams.set("utm_source", "winkfold-post");
  url.searchParams.set("utm_medium", "email");
  url.searchParams.set("utm_campaign", issue.slug);

  const label = { pack: "New pack", release: "Release", roundup: "Roundup" }[issue.kind];
  const edition = issue.version ? `${label} · ${issue.version}` : label;
  const lmx = [
    '<Style backgroundColor="#ffffff" textBaseColor="#111111" />',
    `<Paragraph><Strong>The Winkfold Post</Strong> · ${xml(edition)}</Paragraph>`,
    `<H1>${xml(issue.title)}</H1>`,
    `<Paragraph>${xml(issue.summary)}</Paragraph>`,
    `<Image src="${xml(imageUrl)}" alt="${xml(issue.title)}" width="560" />`,
    ...issue.highlights.map(text => `<Paragraph>${xml(text)}</Paragraph>`),
    `<Button href="${xml(url.href)}">${xml(issue.cta)}</Button>`,
  ].join("\n");
  return { subject: issue.title, previewText: issue.summary, lmx };
}

export { renderBanner } from "./banner.mjs";
