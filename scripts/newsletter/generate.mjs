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
  const edition = issue.version ? `${label}, version ${issue.version}` : label;
  const inset = 'paddingLeft="28" paddingRight="28"';
  const lmx = [
    // White paper, Quicksand and an ink pill, like the site.
    `<Style backgroundColor="#ffffff" bodyColor="#ffffff" bodyXPadding="0" bodyYPadding="0" borderWidth="0"
  bodyFontFamily="Quicksand" bodyFontCategory="sans-serif"
  textBaseColor="#4a4644" textBaseFontSize="18" textBaseLineHeight="150"
  heading1Color="#252324" heading1FontSize="42" heading1LineHeight="106" heading1LetterSpacing="-1.6"
  buttonBodyColor="#252324" buttonTextColor="#ffffff" buttonTextFormat="1" buttonTextFontSize="17"
  buttonBodyXPadding="28" buttonBodyYPadding="16" buttonBorderRadius="999" />`,
    `<Paragraph fontSize="15" paddingTop="32" paddingBottom="10" ${inset}><Strong>The Winkfold Post</Strong></Paragraph>`,
    `<H1 paddingBottom="14" ${inset}><Strong>${xml(issue.title)}</Strong></H1>`,
    `<Paragraph paddingBottom="20" ${inset}>${xml(issue.summary)}</Paragraph>`,
    ...(issue.highlights.length ? [
      `<Section ${inset}>`, "  <UnorderedList>",
      ...issue.highlights.map(text => `    <ListItem paddingBottom="8">${xml(text)}</ListItem>`),
      "  </UnorderedList>", "</Section>",
    ] : []),
    `<Button href="${xml(url.href)}" align="left" paddingTop="16" paddingBottom="18" ${inset}>${xml(issue.cta)}</Button>`,
    `<Paragraph fontSize="14" paddingBottom="28" ${inset}>${xml(edition)}</Paragraph>`,
    // The faces close the email, like the garden at the foot of the Library.
    `<Image src="${xml(imageUrl)}" alt="" width="600" />`,
  ].join("\n");
  return { subject: issue.title, previewText: issue.summary, lmx };
}

export { renderBanner } from "./banner.mjs";
