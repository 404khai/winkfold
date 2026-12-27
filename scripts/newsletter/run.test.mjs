import assert from "node:assert/strict";
import test from "node:test";
import { run } from "./run.mjs";
import { readArchive } from "./archive.mjs";

const [planets] = readArchive().filter(issue => issue.slug === "planets");
const issue = { ...planets, date: "2027-01-14", version: "2.8.0", slug: "new-release", newsletter: true };
const config = { LOOPS_DRAFTS_FROM: "2027-01-10", NEXT_PUBLIC_LOOPS_LIST_ID: "updates", LOOPS_API_KEY: "offline" };
const clock = new Date("2027-01-15T12:00Z");
const fail = () => assert.fail("Unexpected side effect");

test("manual dry run can render a historical issue but never checks production or calls Loops", async () => {
  let preview;
  await run({ issues: [planets], slug: "planets", env: config, ready: fail, draft: fail,
    save: (slug, png, email) => { preview = { slug, size: png.length, subject: email.subject }; } });
  assert.equal(preview.slug, "planets");
  assert.ok(preview.size > 1000);
  assert.equal(preview.subject, planets.title);
});

test("live run excludes archive-only, pre-activation, stale, future and unpublished issues", async () => {
  const issues = [planets, { ...issue, newsletter: false }, { ...issue, date: "2027-01-09" },
    { ...issue, date: "2027-01-16" }, issue];
  const seen = [];
  await run({ issues, live: true, env: config, now: clock, ready: i => { seen.push(i); return false; }, draft: fail });
  assert.deepEqual(seen, [issue]);
  await run({ issues: [issue], live: true, env: config, now: new Date("2027-03-01"), ready: fail, draft: fail });
});

test("a readiness error fails the run only after checking remaining issues", async () => {
  const seen = [];
  await assert.rejects(run({ issues: [issue, { ...issue, slug: "second" }], live: true, env: config, now: clock,
    ready: i => { seen.push(i.slug); if (i.slug === issue.slug) throw new Error("unavailable"); return false; },
    draft: fail, log: () => {} }));
  assert.deepEqual(seen, ["new-release", "second"]);
});

test("live mode fails closed without the opt-in date, list ID or key", async () => {
  for (const key of Object.keys(config)) {
    await assert.rejects(run({ issues: [issue], live: true, now: clock, env: { ...config, [key]: "" }, ready: fail, draft: fail }), /configuration/i);
  }
});

test("live run prepares only a list-targeted draft and returns a review link", async () => {
  const messages = [];
  await run({ issues: [issue], live: true, env: config, now: clock, ready: () => true,
    log: text => messages.push(text), draft: async input => {
      assert.equal(input.name, "Winkfold Post / avatars-v2.8.0");
      assert.equal(input.listId, "updates");
      assert.equal(input.previewEmail, undefined);
      assert.ok(input.makeEmail("https://images.example/a.png").lmx.includes("https://images.example/a.png"));
      return { created: true, url: "https://app.loops.so/campaigns/abc" };
    } });
  assert.match(messages.join(" "), /https:\/\/app.loops.so\/campaigns\/abc/);
});
