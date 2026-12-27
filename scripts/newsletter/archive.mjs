import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { generateIssue } from "./generate.mjs";

const site = "https://winkfold.dev";
const stable = /^\d+\.\d+\.\d+$/;
const read = path => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

export function campaignName(issue) {
  return `Winkfold Post / ${issue.version ? `avatars-v${issue.version}` : `site-${issue.slug}`}`;
}

export function buildArchive({ curated, releases, changelog }) {
  const issues = [...curated];
  for (const release of releases) {
    if (curated.some(issue => issue.version === release.version)) continue;
    const issue = generateIssue({ ...release, changelog });
    if (issue) issues.push(issue);
  }
  const slugs = new Set();
  const names = new Set();
  for (const issue of issues) {
    const name = campaignName(issue);
    if (names.has(name) || slugs.has(issue.slug)) throw new Error(`Duplicate issue: ${name}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(issue.slug) || (issue.version && !stable.test(issue.version)) ||
        !/^\/(?!\/)/.test(issue.href) || (issue.href.length > 1 && issue.href.endsWith("/")) ||
        new URL(issue.href, site).origin !== site ||
        new Date(issue.date).toISOString().slice(0, 10) !== issue.date) {
      throw new Error(`Invalid issue: ${name}`);
    }
    slugs.add(issue.slug);
    names.add(name);
  }
  return issues.sort((a, b) => b.date.localeCompare(a.date));
}

const runGit = (...args) => execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

// Reconstruct past issues from release snapshots. Include the current version even
// before tagging: deploy and npm publication can happen in either order.
export function readArchive(load = read, git = runGit) {
  const curated = JSON.parse(load("content/updates.json"));
  const changelog = load("CHANGELOG.md");
  const current = JSON.parse(load("packages/avatars/package.json")).version;
  const path = "packages/avatars/catalog.json";
  let versions = [];
  try {
    versions = git("tag", "--merged", "HEAD", "--sort=v:refname", "--list", "avatars-v*")
      .trim().split(/\r?\n/).map(tag => tag.slice("avatars-v".length)).filter(version => stable.test(version));
  } catch (error) {
    if (process.env.GITHUB_ACTIONS) throw error; // local source archives may have no .git
  }
  const releases = [];
  let previousCatalog;
  for (const version of versions) {
    if (version.localeCompare("2.7.0", "en", { numeric: true }) < 0) continue;
    const catalog = JSON.parse(git("show", `refs/tags/avatars-v${version}:${path}`));
    releases.push({ version, catalog, previousCatalog });
    previousCatalog = catalog;
  }
  if (stable.test(current) && !versions.includes(current)) {
    releases.push({ version: current, catalog: JSON.parse(load(path)), previousCatalog });
  }
  return buildArchive({ curated, releases, changelog });
}

export async function isReady(issue, request = fetch) {
  async function get(url) {
    const response = await request(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Readiness check failed for ${url}: ${response.status}`);
    return response;
  }
  if (issue.version) {
    const published = await get(`https://registry.npmjs.org/@winkfold%2Favatars/${issue.version}`);
    if (!published || (await published.json()).version !== issue.version) return false;
  }
  const destination = await get(new URL(issue.href, site).href);
  await destination?.body?.cancel();
  return Boolean(destination);
}
