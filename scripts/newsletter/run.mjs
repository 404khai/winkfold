import { appendFile, mkdir, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { campaignName, isReady, readArchive } from "./archive.mjs";
import { renderBanner, renderEmail } from "./generate.mjs";
import { prepareDraft } from "./loops.mjs";

async function savePreview(slug, png, email) {
  const dir = `previews/newsletter/${slug}`;
  await mkdir(dir, { recursive: true });
  await writeFile(`${dir}/banner.png`, png);
  await writeFile(`${dir}/message.lmx`, email.lmx);
  console.log(`${email.subject}\n${email.previewText}\nOffline preview: ${dir}`);
}

export async function run({
  issues, slug, live = false, env = process.env, now = new Date(),
  ready = isReady, draft = prepareDraft, save = savePreview, log = console.log,
}) {
  if (!live) {
    const issue = slug ? issues.find(entry => entry.slug === slug) : issues[0];
    if (!issue) throw new Error("Unknown issue slug");
    return save(issue.slug, await renderBanner(issue), renderEmail(issue, "banner.png"));
  }
  const { LOOPS_DRAFTS_FROM: start, NEXT_PUBLIC_LOOPS_LIST_ID: listId, LOOPS_API_KEY: apiKey } = env;
  if (!apiKey || !listId || !/^\d{4}-\d{2}-\d{2}$/.test(start) || !Number.isFinite(Date.parse(start)) ||
      new Date(start).toISOString().slice(0, 10) !== start) throw new Error("Incomplete Loops configuration");

  // Every trigger rechecks the same short window. A skipped deployment or a
  // delayed registry update can be reconciled without replaying the archive.
  const today = now.toISOString().slice(0, 10);
  const earliest = new Date(now.getTime() - 13 * 86400000).toISOString().slice(0, 10);
  const errors = [];
  for (const issue of issues) {
    if (issue.newsletter !== true || issue.date < start || issue.date < earliest || issue.date > today) continue;
    try {
      if (!await ready(issue)) {
        await log(`Waiting for production or npm: ${issue.slug}. Re-run after both are available.`);
        continue;
      }
      const result = await draft({
        name: campaignName(issue), apiKey, listId, previewEmail: env.LOOPS_PREVIEW_EMAIL,
        banner: await renderBanner(issue), makeEmail: url => renderEmail(issue, url),
      });
      const status = result.created ? "Draft prepared" : "Existing campaign — unchanged; check for partial edits";
      await log(`${status}: [Review ${issue.slug} in Loops](${result.url})`);
    } catch (error) {
      await log(`Failed to prepare ${issue.slug}. Check the workflow log before retrying.`);
      errors.push(error);
    }
  }
  if (errors.length) throw new AggregateError(errors, "Newsletter reconciliation incomplete");
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const live = process.argv[2] === "--draft";
  if (live && (process.env.GITHUB_ACTIONS !== "true" || process.env.GITHUB_REF !== "refs/heads/main")) {
    throw new Error("Draft generation is restricted to Actions on main");
  }
  await run({ issues: readArchive(), live, slug: process.argv[2], log: async message => {
    console.log(message);
    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${message}\n\n`);
  } });
}
